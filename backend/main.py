import json
import os
import sqlite3
import time
from typing import Dict, Optional
from urllib.parse import urlencode
from urllib.request import urlopen

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from services.disease_doctor import diagnose_crop_image
from services.vision_grader import analyze_crop_image

app = FastAPI(title="FasalPool API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "krishisetu.db")

DEFAULT_GLOBAL_PRICE = {"A": 42.0, "B": 32.0, "C": 20.0}

CROP_PRICES: Dict[str, Dict[str, float]] = {
    "tomato": {"A": 48.0, "B": 35.0, "C": 20.0},
    "potato": {"A": 32.0, "B": 24.0, "C": 15.0},
    "onion": {"A": 46.0, "B": 34.0, "C": 22.0},
    "brinjal": {"A": 38.0, "B": 28.0, "C": 16.0},
    "pointed_gourd": {"A": 65.0, "B": 48.0, "C": 30.0},
    "coconut": {"A": 40.0, "B": 30.0, "C": 18.0},
    "paddy": {"A": 28.0, "B": 23.0, "C": 18.0},
    "turmeric": {"A": 140.0, "B": 110.0, "C": 75.0},
    "ginger": {"A": 115.0, "B": 85.0, "C": 55.0},
    "mango": {"A": 85.0, "B": 60.0, "C": 35.0},
    "banana": {"A": 36.0, "B": 26.0, "C": 16.0},
    "groundnut": {"A": 95.0, "B": 75.0, "C": 50.0},
    "ragi": {"A": 42.0, "B": 34.0, "C": 25.0},
}

ODISHA_DISTRICT_ZONES: Dict[str, str] = {
    "khordha": "coastal",
    "bhubaneswar": "coastal",
    "puri": "coastal",
    "cuttack": "coastal",
    "jajpur": "coastal",
    "kendrapara": "coastal",
    "jagatsinghpur": "coastal",
    "balasore": "coastal",
    "bhadrak": "coastal",
    "ganjam": "southern",
    "gajapati": "southern",
    "koraput": "southern",
    "malkangiri": "southern",
    "nabarangpur": "southern",
    "rayagada": "southern",
    "kandhamal": "southern",
    "sambalpur": "western",
    "bargarh": "western",
    "balangir": "western",
    "subarnapur": "western",
    "jharsuguda": "western",
    "sundargarh": "western",
    "angul": "central",
    "dhenkanal": "central",
    "nayagarh": "central",
    "boudh": "central",
    "kalahandi": "western",
    "nuapada": "western",
    "mayurbhanj": "central",
    "kendujhar": "central",
    "deogarh": "western",
}

ZONE_FORECASTS: Dict[str, list] = {
    "coastal": [
        {
            "crop": "Tomato",
            "current_price": 35.0,
            "predicted_price_14d": 48.0,
            "change_pct": 37.1,
            "demand_level": "Very High",
            "advice": "Strong urban retail demand in {loc}. Separate Grade A for supermarkets.",
            "daily_prices": [35, 36, 36, 37, 38, 39, 40, 41, 42, 43, 44, 46, 47, 48],
        },
        {
            "crop": "Pointed Gourd (Potola)",
            "current_price": 45.0,
            "predicted_price_14d": 62.0,
            "change_pct": 37.8,
            "demand_level": "High",
            "advice": "High coastal mandi demand around {loc}. Pool crates for morning wholesale dispatch.",
            "daily_prices": [45, 46, 47, 48, 49, 50, 52, 53, 55, 56, 58, 59, 61, 62],
        },
        {
            "crop": "Coconut",
            "current_price": 30.0,
            "predicted_price_14d": 38.0,
            "change_pct": 26.7,
            "demand_level": "High",
            "advice": "Steady temple and wholesale demand near {loc}. Pooling full loads cuts per-nut transport cost.",
            "daily_prices": [30, 30, 31, 31, 32, 33, 33, 34, 35, 35, 36, 37, 37, 38],
        },
    ],
    "southern": [
        {
            "crop": "Turmeric",
            "current_price": 110.0,
            "predicted_price_14d": 138.0,
            "change_pct": 25.5,
            "demand_level": "Very High",
            "advice": "High spice trader interest in {loc}. Dry and grade rhizomes before pooling.",
            "daily_prices": [110, 112, 114, 116, 118, 120, 122, 125, 127, 130, 132, 134, 136, 138],
        },
        {
            "crop": "Ginger",
            "current_price": 85.0,
            "predicted_price_14d": 106.0,
            "change_pct": 24.7,
            "demand_level": "High",
            "advice": "Strong bulk buyer demand near {loc}. Combine bags with neighboring growers.",
            "daily_prices": [85, 86, 88, 89, 91, 93, 94, 96, 98, 100, 101, 103, 105, 106],
        },
        {
            "crop": "Ragi (Mandia)",
            "current_price": 34.0,
            "predicted_price_14d": 41.0,
            "change_pct": 20.6,
            "demand_level": "High",
            "advice": "Millet procurement and institutional buyers in {loc} favor clean, uniform grain.",
            "daily_prices": [34, 34, 35, 35, 36, 36, 37, 38, 38, 39, 39, 40, 40, 41],
        },
    ],
    "western": [
        {
            "crop": "Groundnut",
            "current_price": 75.0,
            "predicted_price_14d": 92.0,
            "change_pct": 22.7,
            "demand_level": "High",
            "advice": "Oil mill and wholesale buyers around {loc} are active. Pool sacks for better rates.",
            "daily_prices": [75, 76, 77, 78, 80, 81, 82, 84, 85, 87, 88, 89, 91, 92],
        },
        {
            "crop": "Brinjal",
            "current_price": 28.0,
            "predicted_price_14d": 36.0,
            "change_pct": 28.6,
            "demand_level": "High",
            "advice": "Daily mandi demand in {loc} rewards fresh, unbruised Grade A lots.",
            "daily_prices": [28, 28, 29, 30, 30, 31, 32, 32, 33, 34, 34, 35, 35, 36],
        },
        {
            "crop": "Paddy",
            "current_price": 23.0,
            "predicted_price_14d": 28.0,
            "change_pct": 21.7,
            "demand_level": "Very High",
            "advice": "High milling volume in {loc}. Pool lots to negotiate stronger per-quintal terms.",
            "daily_prices": [23, 23, 24, 24, 25, 25, 25, 26, 26, 26, 27, 27, 27, 28],
        },
    ],
    "central": [
        {
            "crop": "Mango",
            "current_price": 60.0,
            "predicted_price_14d": 76.0,
            "change_pct": 26.7,
            "demand_level": "Very High",
            "advice": "Strong regional demand in {loc}. Pack Grade A separately to avoid bruising.",
            "daily_prices": [60, 61, 62, 63, 65, 66, 67, 69, 70, 71, 73, 74, 75, 76],
        },
        {
            "crop": "Banana",
            "current_price": 26.0,
            "predicted_price_14d": 33.0,
            "change_pct": 26.9,
            "demand_level": "High",
            "advice": "Consistent wholesale demand near {loc}. Shared transport lowers bunch handling cost.",
            "daily_prices": [26, 26, 27, 27, 28, 28, 29, 30, 30, 31, 31, 32, 32, 33],
        },
        {
            "crop": "Onion",
            "current_price": 34.0,
            "predicted_price_14d": 43.0,
            "change_pct": 26.5,
            "demand_level": "High",
            "advice": "Tight supply in {loc} pushes wholesale prices up over the next two weeks.",
            "daily_prices": [34, 35, 35, 36, 37, 37, 38, 39, 39, 40, 41, 41, 42, 43],
        },
    ],
}

_AGMARKNET_CACHE: Dict[str, tuple] = {}
CACHE_TTL_SECONDS = 3 * 60 * 60


def init_db():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        """
        CREATE TABLE IF NOT EXISTS pooled_farmers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            village TEXT NOT NULL,
            crop TEXT NOT NULL,
            weight_kg REAL NOT NULL,
            distance_km REAL NOT NULL,
            phone TEXT DEFAULT ''
        )
        """
    )
    conn.commit()
    conn.close()


init_db()


class FarmerCreate(BaseModel):
    name: str
    village: str
    crop: str
    weight_kg: float
    distance_km: float
    phone: Optional[str] = ""


class PoolOptimizeRequest(BaseModel):
    farmer_name: str = "You"
    crop_type: str = "tomato"
    grade_weights: Dict[str, float]
    max_radius_km: float = 15.0


class AiAssistantRequest(BaseModel):
    query: str
    lang: str = "en"
    crop_type: Optional[str] = "tomato"
    district: Optional[str] = "Bhubaneswar"
    pooled_weight_kg: Optional[float] = 6800.0


def fetch_agmarknet_records(state: str = "Odisha", district: Optional[str] = None) -> list:
    api_key = os.getenv("DATA_GOV_IN_API_KEY", "").strip()
    resource_id = os.getenv("AGMARKNET_RESOURCE_ID", "9ef84268-d588-465a-a308-a864a43d0070").strip()
    if not api_key:
        return []

    cache_key = f"{state.lower()}|{(district or '').lower()}"
    now = time.time()
    cached = _AGMARKNET_CACHE.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    params = {
        "api-key": api_key,
        "format": "json",
        "limit": "100",
        "filters[state]": state,
    }
    if district:
        params["filters[district]"] = district

    url = f"https://api.data.gov.in/resource/{resource_id}?{urlencode(params)}"
    try:
        with urlopen(url, timeout=5) as resp:
            payload = json.loads(resp.read().decode("utf-8"))
            records = payload.get("records") or []
            _AGMARKNET_CACHE[cache_key] = (now, records)
            return records
    except Exception:
        return cached[1] if cached else []


def find_live_crop_prices(crop_key: str, records: list) -> Optional[Dict[str, object]]:
    if not records:
        return None
    target = crop_key.lower().replace("_", " ").split("(")[0].strip()
    for rec in records:
        comm = str(rec.get("commodity") or "").lower()
        if target and (target in comm or comm in target):
            try:
                modal_qtl = float(rec.get("modal_price") or 0)
                if modal_qtl > 0:
                    base_kg = round(modal_qtl / 100.0, 2)
                    return {
                        "A": round(base_kg * 1.25, 2),
                        "B": round(base_kg, 2),
                        "C": round(base_kg * 0.65, 2),
                        "market": rec.get("market") or rec.get("district") or "AGMARKNET",
                    }
            except (TypeError, ValueError):
                continue
    return None


@app.get("/")
@app.get("/healthz")
def health_check():
    return {"status": "ok", "service": "FasalPool API"}


@app.post("/grade-crop")
async def grade_crop(
    file: Optional[UploadFile] = File(None),
    weight_kg: float = Form(100.0),
    demo_mode: bool = Form(True),
    crop_type: str = Form("tomato"),
):
    crop_clean = (crop_type or "tomato").strip().lower().replace(" ", "_")
    weight = max(1.0, float(weight_kg or 100.0))

    vision_note = "Demo preset split (35% A / 45% B / 20% C)"
    confidence = 0.85

    if not demo_mode and file is not None:
        img_bytes = await file.read()
        if img_bytes:
            split_ratios, vision_note, confidence = analyze_crop_image(img_bytes)
        else:
            split_ratios = {"A": 0.35, "B": 0.45, "C": 0.20}
    else:
        if file is not None:
            _ = await file.read()
        split_ratios = {"A": 0.35, "B": 0.45, "C": 0.20}

    live_records = fetch_agmarknet_records(state="Odisha")
    live_match = find_live_crop_prices(crop_clean, live_records)

    if live_match:
        prices = {"A": live_match["A"], "B": live_match["B"], "C": live_match["C"]}
        price_source = f"Live AGMARKNET ({live_match['market']}, Odisha)"
    else:
        prices = CROP_PRICES.get(crop_clean, DEFAULT_GLOBAL_PRICE)
        price_source = "Reference Market Data (Odisha)"

    labels = {
        "A": "Grade A (Export / Premium)",
        "B": "Grade B (Standard Mandi)",
        "C": "Grade C (Processing / Local)",
    }

    grades = []
    total_gross = 0.0
    for grade_code in ["A", "B", "C"]:
        g_weight = round(weight * split_ratios[grade_code], 2)
        g_price = float(prices[grade_code])
        g_value = round(g_weight * g_price, 2)
        total_gross += g_value
        grades.append(
            {
                "grade": grade_code,
                "label_en": labels[grade_code],
                "weight_kg": g_weight,
                "price_per_kg": g_price,
                "gross_value": g_value,
            }
        )

    return {
        "crop_type": crop_clean,
        "total_weight_kg": weight,
        "demo_mode": demo_mode,
        "price_source": price_source,
        "vision_analysis": vision_note,
        "confidence": confidence,
        "estimated_gross_revenue": round(total_gross, 2),
        "grades": grades,
    }


@app.get("/pool/farmers")
def list_pooled_farmers(crop: Optional[str] = None):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    if crop:
        cur.execute(
            "SELECT * FROM pooled_farmers WHERE lower(crop) = lower(?) ORDER BY id DESC",
            (crop.strip(),),
        )
    else:
        cur.execute("SELECT * FROM pooled_farmers ORDER BY id DESC")
    rows = [dict(r) for r in cur.fetchall()]
    conn.close()
    return {"farmers": rows}


@app.post("/pool/farmers")
def add_pooled_farmer(farmer: FarmerCreate):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO pooled_farmers (name, village, crop, weight_kg, distance_km, phone)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            farmer.name.strip(),
            farmer.village.strip(),
            farmer.crop.strip().lower(),
            float(farmer.weight_kg),
            float(farmer.distance_km),
            (farmer.phone or "").strip(),
        ),
    )
    conn.commit()
    new_id = cur.lastrowid
    conn.close()
    return {"id": new_id, "status": "added"}


@app.delete("/pool/farmers/{farmer_id}")
def delete_pooled_farmer(farmer_id: int):
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute("DELETE FROM pooled_farmers WHERE id = ?", (farmer_id,))
    conn.commit()
    deleted = cur.rowcount
    conn.close()
    if deleted == 0:
        raise HTTPException(status_code=404, detail="Farmer not found")
    return {"status": "deleted", "id": farmer_id}


@app.post("/optimize-and-pool")
def optimize_and_pool(req: PoolOptimizeRequest):
    crop_clean = (req.crop_type or "tomato").strip().lower()
    user_weight = sum(float(v or 0) for v in (req.grade_weights or {}).values())

    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    cur = conn.cursor()
    cur.execute(
        "SELECT * FROM pooled_farmers WHERE lower(crop) = lower(?) AND distance_km <= ? ORDER BY id DESC",
        (crop_clean, float(req.max_radius_km or 15.0)),
    )
    nearby_farmers = [dict(r) for r in cur.fetchall()]
    conn.close()

    others_weight = sum(float(f["weight_kg"] or 0) for f in nearby_farmers)
    total_pooled_weight = round(user_weight + others_weight, 2)

    prices = CROP_PRICES.get(crop_clean, DEFAULT_GLOBAL_PRICE)
    w_a = float((req.grade_weights or {}).get("A", total_pooled_weight * 0.35))
    w_b = float((req.grade_weights or {}).get("B", total_pooled_weight * 0.45))
    w_c = float((req.grade_weights or {}).get("C", total_pooled_weight * 0.20))

    rev_a = w_a * prices["A"]
    rev_b = w_b * prices["B"]
    rev_c = w_c * prices["C"]
    pool_gross = rev_a + rev_b + rev_c + (others_weight * prices["B"])

    solo_transport = 450.0
    pooled_transport = round(max(150.0, 450.0 - (len(nearby_farmers) * 65.0)), 2)
    transport_savings = round(max(0.0, solo_transport - pooled_transport), 2)

    krishisetu_net = round(max(0.0, pool_gross - pooled_transport), 2)
    middleman_net = round(pool_gross * 0.80 - solo_transport, 2)
    extra_profit = round(max(0.0, krishisetu_net - middleman_net), 2)
    extra_pct = round((extra_profit / middleman_net * 100.0), 1) if middleman_net > 0 else 0.0

    best_buyer = {
        "name": "Bhubaneswar / Khordha Direct Agri Hub",
        "type": "Bulk Wholesale & Institutional Buyer",
        "distance_km": 12.0,
    }

    allocations = [
        {"grade": "A", "buyer_name": "Direct Retail & Supermarket Buyer", "weight_kg": round(w_a, 2), "net_revenue": round(rev_a, 2)},
        {"grade": "B", "buyer_name": best_buyer["name"], "weight_kg": round(w_b, 2), "net_revenue": round(rev_b, 2)},
        {"grade": "C", "buyer_name": "Local Processing & Aggregator", "weight_kg": round(w_c, 2), "net_revenue": round(rev_c, 2)},
    ]

    comparison = {
        "middleman_net_profit": middleman_net,
        "krishisetu_net_profit": krishisetu_net,
        "extra_farmer_profit": extra_profit,
        "extra_profit_pct": extra_pct,
        "transport_savings": transport_savings,
    }

    return {
        "crop_type": crop_clean,
        "total_pooled_weight_kg": total_pooled_weight,
        "pooled_farmers": nearby_farmers,
        "best_buyer": best_buyer,
        "allocations": allocations,
        "comparison": comparison,
        "profit_comparison": comparison,
    }


@app.get("/demand-forecast")
def get_demand_forecast(location: str = "Odisha", crop: Optional[str] = None):
    loc_clean = location.strip() or "Odisha"
    loc_lower = loc_clean.lower()

    zone = "coastal"
    matched_district = None
    for district_key, zone_name in ODISHA_DISTRICT_ZONES.items():
        if district_key in loc_lower:
            zone = zone_name
            matched_district = district_key.title()
            break

    live_records = []
    if matched_district:
        live_records = fetch_agmarknet_records(state="Odisha", district=matched_district)
    if not live_records:
        live_records = fetch_agmarknet_records(state="Odisha")

    extra_staples = [
        {
            "crop": "Potato",
            "current_price": 24.0,
            "predicted_price_14d": 31.0,
            "change_pct": 29.2,
            "demand_level": "High",
            "advice": "Steady retail and hostel demand in {loc}. Grade out damaged tubers for higher rates.",
            "daily_prices": [24, 24, 25, 25, 26, 26, 27, 28, 28, 29, 29, 30, 30, 31],
        },
        {
            "crop": "Onion",
            "current_price": 34.0,
            "predicted_price_14d": 44.0,
            "change_pct": 29.4,
            "demand_level": "Very High",
            "advice": "Tight wholesale supply near {loc}. Pool crates with nearby farmers to cut transport cost.",
            "daily_prices": [34, 35, 35, 36, 37, 38, 39, 39, 40, 41, 42, 42, 43, 44],
        },
        {
            "crop": "Paddy",
            "current_price": 23.0,
            "predicted_price_14d": 28.0,
            "change_pct": 21.7,
            "demand_level": "High",
            "advice": "Millers around {loc} are paying a premium for clean, low-moisture Grade A paddy.",
            "daily_prices": [23, 23, 24, 24, 25, 25, 26, 26, 26, 27, 27, 27, 28, 28],
        },
    ]

    base_items = list(ZONE_FORECASTS[zone])
    existing_names = {i["crop"].lower().split("(")[0].strip() for i in base_items}
    for s in extra_staples:
        if s["crop"].lower() not in existing_names:
            base_items.append(s)

    if crop and crop.strip():
        c_key = crop.strip().lower().replace(" ", "_")
        c_label = crop.strip().title()
        c_prices = CROP_PRICES.get(c_key, DEFAULT_GLOBAL_PRICE)
        curr_p = float(c_prices["B"])
        pred_p = round(curr_p * 1.22, 1)
        step = (pred_p - curr_p) / 13.0
        custom_entry = {
            "crop": c_label,
            "current_price": curr_p,
            "predicted_price_14d": pred_p,
            "change_pct": 22.0,
            "demand_level": "High",
            "advice": f"14-day mandi projection for {c_label} in {{loc}}. Separate Grade A for direct bulk buyers.",
            "daily_prices": [round(curr_p + step * i, 1) for i in range(14)],
        }
        base_items = [custom_entry] + [
            i for i in base_items if c_key not in i["crop"].lower().replace(" ", "_")
        ]

    live_updated_count = 0
    forecasts = []
    for item in base_items:
        entry = {**item, "advice": item["advice"].format(loc=loc_clean)}
        live_match = find_live_crop_prices(item["crop"], live_records)
        if live_match:
            live_updated_count += 1
            curr = round(float(live_match["B"]), 1)
            growth_factor = 1 + (float(item["change_pct"]) / 100.0)
            pred = round(curr * growth_factor, 1)
            step = (pred - curr) / 13.0
            entry["current_price"] = curr
            entry["predicted_price_14d"] = pred
            entry["daily_prices"] = [round(curr + step * i, 1) for i in range(14)]
            entry["price_source"] = f"Live AGMARKNET ({live_match['market']})"
        else:
            entry["price_source"] = "Reference Market Data"
        forecasts.append(entry)

    return {
        "region": loc_clean,
        "zone": zone.title() + " Odisha",
        "horizon_days": 14,
        "live_mandi_synced": live_updated_count > 0,
        "forecasts": forecasts,
    }


@app.post("/ai-assistant")
def fasalpool_ai_assistant(req: AiAssistantRequest):
    q = (req.query or "").strip()
    q_lower = q.lower()
    lang = (req.lang or "en").strip().lower()
    crop_key = (req.crop_type or "tomato").strip().lower().replace(" ", "_")
    district = (req.district or "Bhubaneswar").strip()

    crop_aliases = {
        "tamatar": "tomato", "bilati": "tomato", "tomato": "tomato",
        "aloo": "potato", "alu": "potato", "potato": "potato",
        "pyaj": "onion", "piaja": "onion", "onion": "onion",
        "baingan": "brinjal", "baigana": "brinjal", "brinjal": "brinjal",
        "potola": "pointed_gourd", "parwal": "pointed_gourd", "pointed gourd": "pointed_gourd",
        "nadia": "coconut", "nariyal": "coconut", "coconut": "coconut",
        "dhana": "paddy", "dhan": "paddy", "paddy": "paddy", "rice": "paddy",
        "haladi": "turmeric", "haldi": "turmeric", "turmeric": "turmeric",
        "ada": "ginger", "adrak": "ginger", "ginger": "ginger",
        "amba": "mango", "aam": "mango", "mango": "mango",
        "kadali": "banana", "kela": "banana", "banana": "banana",
        "groundnut": "groundnut", "chinabadam": "groundnut",
        "mandia": "ragi", "ragi": "ragi",
    }
    for alias, mapped in crop_aliases.items():
        if alias in q_lower:
            crop_key = mapped
            break

    for dist_key in ODISHA_DISTRICT_ZONES:
        if dist_key in q_lower:
            district = dist_key.title()
            break

    prices = CROP_PRICES.get(crop_key, DEFAULT_GLOBAL_PRICE)
    grade_a_qtl = int(prices["A"] * 100)
    grade_b_qtl = int(prices["B"] * 100)
    apmc_net_qtl = int(grade_b_qtl * 0.895 - 125)
    fasalpool_net_qtl = int(grade_b_qtl * 0.99 - 55)
    uplift_qtl = max(120, fasalpool_net_qtl - apmc_net_qtl)
    crop_label = crop_key.replace("_", " ").title()

    if any(w in q_lower for w in ["freight", "truck", "50 qtl", "transport", "bhada", "ପରିବହନ"]):
        if lang == "or":
            reply = (
                "୫୦ କ୍ୱିଣ୍ଟାଲ (୫,୦୦୦ କିଲୋ) FasalPool କ୍ଲଷ୍ଟର ଟ୍ରକ୍ ପୂରଣ କଲେ ପରିବହନ ଖର୍ଚ୍ଚ ₹125/କ୍ୱିଣ୍ଟାଲ ରୁ କମି ₹55/କ୍ୱିଣ୍ଟାଲ ହୋଇଯାଏ — "
                "ଅର୍ଥାତ୍ ୫୦ କ୍ୱିଣ୍ଟାଲ ରେ ସିଧାସଳଖ ₹3,500 ପରିବହନ ସଞ୍ଚୟ ଏବଂ ୬% APMC କମିଶନ ଛାଡ଼ ମିଳେ।"
            )
        elif lang == "hi":
            reply = (
                "50 क्विंटल (5,000 किग्रा) FasalPool क्लस्टर ट्रक भरने पर भाड़ा ₹125/क्विंटल से घटकर ₹55/क्विंटल हो जाता है — "
                "यानी 50 क्विंटल पर सीधे ₹3,500 भाड़े की बचत और 6% मंडी कमीशन माफ़ होता है।"
            )
        else:
            reply = (
                "Pooling 50 Qtl (5,000 kg) into a shared FasalPool truck drops freight from ₹125/qtl (solo) to ₹55/qtl—"
                "saving ₹70/qtl (₹3,500 on a 50 Qtl load) on top of waiving the 6% APMC commission and 2% mandi cess."
            )
    elif any(w in q_lower for w in ["district", "where", "best place", "mandi", "ଜିଲ୍ଲା", "कहाँ"]):
        if lang == "or":
            reply = (
                f"{crop_label} ବିକ୍ରି ପାଇଁ ଖୋର୍ଦ୍ଧା (ଭୁବନେଶ୍ୱର), କଟକ ଏବଂ ପୁରୀ ରିଟେଲ ହବ୍ ରେ ସର୍ବାଧିକ ₹{fasalpool_net_qtl}/କ୍ୱିଣ୍ଟାଲ ନେଟ୍ ଦର ମିଳୁଛି।"
            )
        elif lang == "hi":
            reply = (
                f"{crop_label} बेचने के लिए खुर्दा (भुवनेश्वर), कटक और पुरी के थोक हब में सबसे ज़्यादा ₹{fasalpool_net_qtl}/क्विंटल शुद्ध भाव मिल रहा है।"
            )
        else:
            reply = (
                f"For {crop_label}, Khordha (Bhubaneswar), Cuttack, and Puri institutional hubs currently offer the highest Net Realized Price at "
                f"₹{fasalpool_net_qtl}/qtl (+₹{uplift_qtl}/qtl above local APMC mandis)."
            )
    else:
        if lang == "or":
            reply = (
                f"{district} ମଣ୍ଡି ତଥ୍ୟ ଅନୁଯାୟୀ {crop_label} (Grade A: ₹{grade_a_qtl}/କ୍ୱିଣ୍ଟାଲ, Grade B: ₹{grade_b_qtl}/କ୍ୱିଣ୍ଟାଲ) ଦର ଚାଲିଛି। "
                f"FasalPool କ୍ଲଷ୍ଟର ପୁଲିଂ ମାଧ୍ୟମରେ ₹{fasalpool_net_qtl}/କ୍ୱିଣ୍ଟାଲ ନେଟ୍ ମିଳିବ (+₹{uplift_qtl}/କ୍ୱିଣ୍ଟାଲ ଅଧିକ ଲାଭ)।"
            )
        elif lang == "hi":
            reply = (
                f"{district} मंडी भाव के अनुसार {crop_label} (Grade A: ₹{grade_a_qtl}/क्विंटल, Grade B: ₹{grade_b_qtl}/क्विंटल) चल रहा है। "
                f"FasalPool क्लस्टर पूलिंग से ₹{fasalpool_net_qtl}/क्विंटल शुद्ध (Net) मिलेगा (+₹{uplift_qtl}/क्विंटल ज़्यादा मुनाफ़ा)।"
            )
        else:
            reply = (
                f"In {district}, {crop_label} trades at ₹{grade_a_qtl}/qtl (Grade A) and ₹{grade_b_qtl}/qtl (Grade B). "
                f"Pooling through FasalPool delivers ₹{fasalpool_net_qtl}/qtl true Net Realized Price—an uplift of "
                f"+₹{uplift_qtl}/qtl over traditional APMC mandis (0% agent cut, 0% mandi cess, ₹55/qtl pooled freight)."
            )

    return {
        "reply": reply,
        "crop": crop_label,
        "district": district,
        "nrp_per_qtl": fasalpool_net_qtl,
        "uplift_per_qtl": uplift_qtl,
    }


@app.post("/detect-disease")
async def detect_plant_disease(
    file: UploadFile = File(...),
    crop_type: str = Form("auto"),
    lang: str = Form("en"),
):
    img_bytes = await file.read()
    if not img_bytes:
        raise HTTPException(status_code=400, detail="Empty image uploaded")
    return diagnose_crop_image(
        img_bytes=img_bytes,
        crop_type=crop_type,
        lang=lang,
        mime_type=file.content_type or "image/jpeg",
    )