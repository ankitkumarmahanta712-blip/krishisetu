import io
import json
import os
import re
import sqlite3
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from google import genai
from google.genai import types
from PIL import Image, ImageStat
from pydantic import BaseModel

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "krishisetu.db"

app = FastAPI(title="KrishiSetu / FasalPool API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

try:
    from market_prices import router as market_prices_router

    app.include_router(market_prices_router)
except ImportError:
    pass


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_db() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS pool_farmers (
                id TEXT PRIMARY KEY,
                district TEXT NOT NULL,
                crop TEXT NOT NULL,
                name TEXT NOT NULL,
                cluster TEXT NOT NULL,
                distance_km REAL NOT NULL,
                phone TEXT NOT NULL,
                weight_kg INTEGER NOT NULL
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) FROM pool_farmers").fetchone()[0]
        if count == 0:
            seeds = [
                ("m1", "khordha", "Tomato Hybrid", "Debashis Jena", "Pipili Cluster", 4.2, "94370-28415", 2400),
                ("m2", "khordha", "Tomato Hybrid", "Mamata Rout", "Jatni Cluster", 6.8, "98612-53904", 2200),
                ("m3", "khordha", "Tomato Hybrid", "Santosh Tripathy", "Balianta Cluster", 5.1, "99374-71628", 2200),
            ]
            conn.executemany(
                """
                INSERT INTO pool_farmers
                (id, district, crop, name, cluster, distance_km, phone, weight_kg)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                seeds,
            )


init_db()


class PoolFarmerCreate(BaseModel):
    district: str = "khordha"
    crop: str = "Mixed Produce"
    name: str
    cluster: str
    distance_km: float = 4.5
    phone: str = "94370-00000"
    weight_kg: int = 500


class AiAssistantRequest(BaseModel):
    message: str
    district: str = "khordha"
    crop: str = ""
    lang: str = "en"


DISTRICT_DEALERS: dict[str, list[dict[str, Any]]] = {
    "khordha": [
        {"id": "d-kh-1", "name": "Reliance Fresh / FPO Hub (Bhubaneswar)", "hub": "Bhubaneswar Hub", "phone": "0674-2540011", "distance_km": 12.4},
    ],
    "cuttack": [
        {"id": "d-cu-1", "name": "Mother Dairy Safal Hub (Cuttack)", "hub": "Chhatra Bazar", "phone": "0671-2410022", "distance_km": 18.2},
    ],
    "puri": [
        {"id": "d-pu-1", "name": "Odisha State Civil Supplies (Puri)", "hub": "Pipili Hub", "phone": "06752-220033", "distance_km": 24.5},
    ],
    "keonjhar": [
        {"id": "d-ke-1", "name": "Baitarani Highland Horti Hub (Keonjhar)", "hub": "Keonjhar Hub", "phone": "06766-250044", "distance_km": 24.2},
    ],
}


def _extract_json_object(raw_text: str) -> dict[str, Any]:
    text = (raw_text or "").strip()
    fenced = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
    if fenced:
        text = fenced.group(1)
    else:
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            text = text[start : end + 1]
    parsed = json.loads(text)
    if not isinstance(parsed, dict):
        raise ValueError("Model JSON root is not an object")
    return parsed


def _normalize_diagnosis(payload: dict[str, Any], fallback_crop: str) -> dict[str, Any]:
    is_plant_raw = payload.get("is_plant", True)
    is_plant = bool(is_plant_raw) if not isinstance(is_plant_raw, str) else is_plant_raw.strip().lower() not in {"false", "0", "no"}

    subject = str(
        payload.get("subject")
        or payload.get("picture_of")
        or payload.get("crop")
        or (f"Uploaded {fallback_crop} sample" if fallback_crop else "Uploaded plant/crop photo")
    ).strip()

    disease = str(
        payload.get("disease")
        or payload.get("label")
        or payload.get("prediction")
        or ("Not a Plant or Crop Image" if not is_plant else "Leaf Spot / Stress Pattern")
    ).strip()

    conf_raw = payload.get("confidence", "85%")
    if isinstance(conf_raw, (int, float)):
        confidence = f"{round(conf_raw * 100)}%" if 0 <= conf_raw <= 1 else f"{conf_raw}%"
    else:
        confidence = str(conf_raw).strip() or "N/A"

    severity = str(payload.get("severity") or ("N/A" if not is_plant else "Moderate")).strip()

    causes = str(
        payload.get("causes")
        or payload.get("how_it_causes")
        or payload.get("spread")
        or payload.get("cause")
        or ("N/A" if not is_plant else "Fungal, bacterial, pest, or environmental stress visible on foliage.")
    ).strip()

    prevention = str(
        payload.get("prevention")
        or payload.get("how_to_prevent")
        or payload.get("preventions")
        or (
            "Upload a clear photo of a plant leaf, stem, fruit, or crop."
            if not is_plant
            else "Remove heavily infected leaves, avoid overhead watering, improve airflow, and sanitize tools."
        )
    ).strip()

    medicines = str(
        payload.get("medicines")
        or payload.get("remedy")
        or payload.get("treatment")
        or ("None" if not is_plant else "Consult local KVK/agronomist; protectant options include mancozeb, copper oxychloride, or bio-controls.")
    ).strip()

    return {
        "is_plant": is_plant,
        "subject": subject,
        "disease": disease,
        "confidence": confidence,
        "severity": severity,
        "causes": causes,
        "prevention": prevention,
        "medicines": medicines,
    }


def _analyze_image_locally(image_bytes: bytes, crop_hint: str) -> dict[str, Any]:
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        return _normalize_diagnosis(
            {
                "is_plant": False,
                "subject": "Unreadable or corrupted image file.",
                "disease": "Not a Plant or Crop Image",
                "confidence": "0%",
                "severity": "N/A",
                "causes": "N/A",
                "prevention": "Upload a valid JPG, PNG, or WEBP photo of a leaf or crop.",
                "medicines": "None",
            },
            crop_hint,
        )

    small = img.resize((160, 160))
    pixels = list(small.getdata())
    total = max(1, len(pixels))

    green_px = 0
    brown_px = 0
    yellow_px = 0
    bright_neutral_px = 0

    for r, g, b in pixels:
        max_c = max(r, g, b)
        min_c = min(r, g, b)
        sat = (max_c - min_c) / max(1, max_c)

        if g > r + 12 and g > b + 8:
            green_px += 1
        elif r > 90 and g > 85 and b < 90 and abs(r - g) < 45:
            yellow_px += 1
        elif 55 <= r <= 175 and 30 <= g <= 125 and b < 85 and r >= g:
            brown_px += 1
        elif sat < 0.14 and max_c > 175:
            bright_neutral_px += 1

    green_ratio = green_px / total
    brown_ratio = brown_px / total
    yellow_ratio = yellow_px / total
    paper_ratio = bright_neutral_px / total

    if paper_ratio > 0.62 and green_ratio < 0.12:
        return _normalize_diagnosis(
            {
                "is_plant": False,
                "subject": "Mostly bright paper/background with very little plant foliage detected (offline heuristic).",
                "disease": "Not a Plant or Crop Image",
                "confidence": "0%",
                "severity": "N/A",
                "causes": "No plant tissue detected in offline pixel check.",
                "prevention": "Upload a close-up photo of the affected leaf, stem, or fruit.",
                "medicines": "None (connect GEMINI_API_KEY for full AI vision identification)",
            },
            crop_hint,
        )

    crop_label = crop_hint.strip() or "Unidentified Crop (Offline Mode)"
    stat = ImageStat.Stat(small)
    avg_luma = sum(stat.mean) / 3.0

    if brown_ratio > 0.14 or (yellow_ratio > 0.16 and brown_ratio > 0.05):
        disease = f"Leaf Spot / Blight Pattern ({crop_label})"
        severity = "Moderate" if brown_ratio < 0.28 else "High"
        causes = (
            "Offline color screening detected dark necrotic/brown lesions and chlorosis, "
            "commonly linked to fungal leaf spots, blights, or moisture stress."
        )
        prevention = (
            "Prune heavily spotted leaves, avoid overhead irrigation, improve airflow, "
            "and sanitize tools between plants."
        )
        medicines = (
            "Verify exact crop label with local KVK/agronomist; protectant options include "
            "mancozeb, copper oxychloride, or Trichoderma bio-control."
        )
    elif yellow_ratio > 0.18 and green_ratio < 0.35:
        disease = f"Chlorosis / Nutrient or Sap-Sucker Stress ({crop_label})"
        severity = "Moderate"
        causes = (
            "Offline color screening detected elevated yellowing relative to green tissue, "
            "which can indicate nutrient deficiency, root stress, or sucking pests."
        )
        prevention = (
            "Check soil moisture and drainage, inspect leaf undersides for aphids/whiteflies, "
            "and run a soil test before heavy fertilizing."
        )
        medicines = "Balanced foliar/soil nutrition or neem oil (after verifying pest presence)."
    else:
        disease = f"Healthy / Low-Lesion Foliage ({crop_label})"
        severity = "Low"
        causes = (
            f"Predominantly green canopy (avg brightness {avg_luma:.0f}) with no large "
            "brown blight patches detected in offline screening."
        )
        prevention = "Maintain balanced watering, clean crates, and routine scouting."
        medicines = "None needed (add GEMINI_API_KEY for species-specific AI diagnosis)."

    return _normalize_diagnosis(
        {
            "is_plant": True,
            "subject": (
                f"{crop_label} — offline pixel estimate "
                f"(green {green_ratio * 100:.0f}%, yellow {yellow_ratio * 100:.0f}%, brown {brown_ratio * 100:.0f}%)."
            ),
            "disease": disease,
            "confidence": "Heuristic (No API Key)",
            "severity": severity,
            "causes": causes,
            "prevention": prevention,
            "medicines": medicines,
        },
        crop_hint,
    )


@app.get("/health")
async def health():
    return {"status": "ok", "service": "krishisetu-api"}


@app.get("/dealers")
async def get_dealers(district: str = Query("khordha")):
    key = district.lower().strip()
    dealers = DISTRICT_DEALERS.get(
        key,
        [
            {
                "id": f"d-{key}-1",
                "name": f"Odisha FPO Direct Hub ({district.title()})",
                "hub": f"{district.title()} Hub",
                "phone": "94370-00000",
                "distance_km": 15.0,
            }
        ],
    )
    return {"district": key, "dealers": dealers}


@app.get("/pool/farmers")
async def list_pool_farmers(district: str = Query("khordha")):
    key = district.lower().strip()
    with get_db() as conn:
        rows = conn.execute(
            """
            SELECT id, district, crop, name, cluster, distance_km, phone, weight_kg
            FROM pool_farmers
            WHERE district = ?
            ORDER BY rowid DESC
            """,
            (key,),
        ).fetchall()
        if not rows:
            rows = conn.execute(
                """
                SELECT id, district, crop, name, cluster, distance_km, phone, weight_kg
                FROM pool_farmers
                ORDER BY rowid DESC
                LIMIT 5
                """
            ).fetchall()
    return {"farmers": [dict(r) for r in rows]}


@app.post("/pool/farmers")
async def add_pool_farmer(payload: PoolFarmerCreate):
    farmer_id = f"m-{os.urandom(4).hex()}"
    key = payload.district.lower().strip()
    with get_db() as conn:
        conn.execute(
            """
            INSERT INTO pool_farmers
            (id, district, crop, name, cluster, distance_km, phone, weight_kg)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                farmer_id,
                key,
                payload.crop,
                payload.name.strip(),
                payload.cluster.strip(),
                float(payload.distance_km),
                payload.phone.strip() or "94370-00000",
                int(payload.weight_kg),
            ),
        )
    return {"id": farmer_id, "status": "added"}


@app.delete("/pool/farmers/{farmer_id}")
async def delete_pool_farmer(farmer_id: str):
    with get_db() as conn:
        cur = conn.execute("DELETE FROM pool_farmers WHERE id = ?", (farmer_id,))
    if cur.rowcount == 0:
        raise HTTPException(status_code=404, detail="Farmer lot not found")
    return {"status": "deleted", "id": farmer_id}


@app.post("/detect-disease")
async def detect_disease(
    file: UploadFile = File(...),
    crop: str = Form(""),
    district: str = Form("khordha"),
    lang: str = Form("en"),
):
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty")

    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return _analyze_image_locally(image_bytes, crop)

    mime_type = file.content_type or "image/jpeg"
    lang_map = {"en": "English", "or": "Odia", "hi": "Hindi"}
    target_language = lang_map.get(lang, "English")
    crop_hint = crop.strip() or "none"

    prompt = f"""
You are an agronomist inspecting a photo for KrishiSetu / FasalPool in Odisha (district: {district}).
Optional user-provided crop hint: "{crop_hint}".
Write all text fields in {target_language}.

Step 1: Determine whether the photo actually depicts a plant, leaf, crop, fruit, vegetable, tree, or agricultural produce.
- If it is NOT a plant/crop (e.g., handwritten notes, document, screen, selfie, vehicle, tool), return:
  "is_plant": false,
  "subject": "brief explanation of what the image actually shows",
  "disease": "Not a Plant or Crop Image",
  "confidence": "0%",
  "severity": "N/A",
  "causes": "N/A",
  "prevention": "Upload a clear photo of a plant leaf, stem, fruit, or crop.",
  "medicines": "None"
- If it IS a plant/crop, identify the actual plant species if visible (never default to tomato unless visual evidence supports it) and diagnose the most likely disease, pest damage, nutrient deficiency, or healthy condition.

Return ONLY valid JSON with these exact keys:
{{
  "is_plant": true,
  "subject": "actual plant/crop and visual symptoms in the photo",
  "disease": "exact disease/condition name or Healthy",
  "confidence": "e.g. 89%",
  "severity": "Low | Moderate | High | N/A",
  "causes": "causal organism, pest, deficiency, or environment and how it spreads",
  "prevention": "sanitation, spacing, irrigation, and cultural controls",
  "medicines": "appropriate fungicides, insecticides, bio-controls, or 'None needed'"
}}
""".strip()

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                prompt,
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                temperature=0.2,
            ),
        )
        parsed = _extract_json_object(response.text or "{}")
        return _normalize_diagnosis(parsed, crop)
    except Exception:
        # Fallback to local image screening if Gemini quota/auth/model errors occur
        return _analyze_image_locally(image_bytes, crop)


@app.post("/ai-assistant")
async def ai_assistant(req: AiAssistantRequest):
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")

    lang_map = {"en": "English", "or": "Odia", "hi": "Hindi"}
    target_language = lang_map.get(req.lang, "English")

    prompt = (
        f"You are KrishiSetu AI Farm Companion helping a farmer in Odisha "
        f"(district: {req.district}, active crop: {req.crop or 'general'}). "
        f"Respond concisely and warmly in {target_language}. "
        f"Farmer question: {req.message}"
    )

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt,
        config=types.GenerateContentConfig(temperature=0.4),
    )
    return {"reply": (response.text or "").strip()}