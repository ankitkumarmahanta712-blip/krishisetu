import json
from pathlib import Path
from typing import Dict, Optional
from fastapi import FastAPI, File, Form, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services.vision_grader import CropVisionGrader
from services.pooling_engine import optimize_and_pool

app = FastAPI(title="KrishiSetu Core API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_PATH = Path(__file__).parent / "data" / "odisha_market_data.json"
with open(DATA_PATH, "r", encoding="utf-8") as f:
    MARKET_DATA = json.load(f)

grader = CropVisionGrader()


class PoolRequest(BaseModel):
    farmer_name: str = "Suresh Nayak"
    grade_weights: Dict[str, float]
    max_radius_km: float = 10.0


@app.get("/health")
def health():
    return {"status": "ok", "app": "KrishiSetu v1"}


@app.post("/grade-crop")
async def grade_crop(
    file: Optional[UploadFile] = File(None),
    total_weight_kg: float = Form(100.0),
    demo_mode: bool = Form(False),
):
    crop_rates = MARKET_DATA["crops"]["tomato"]["grade_rates"]

    if demo_mode or file is None:
        kg_a = round(total_weight_kg * 0.35, 1)
        kg_b = round(total_weight_kg * 0.45, 1)
        kg_c = round(total_weight_kg - kg_a - kg_b, 1)
        grades = [
            {
                "grade": "A",
                "label": crop_rates["A"]["label_en"],
                "percentage": 35,
                "weight_kg": kg_a,
                "price_per_kg": 50,
                "gross_value": round(kg_a * 50, 2),
                "buyer_segment": crop_rates["A"]["buyer_segment"],
                "quality_note": "Bright, firm, blemish-free",
            },
            {
                "grade": "B",
                "label": crop_rates["B"]["label_en"],
                "percentage": 45,
                "weight_kg": kg_b,
                "price_per_kg": 25,
                "gross_value": round(kg_b * 25, 2),
                "buyer_segment": crop_rates["B"]["buyer_segment"],
                "quality_note": "Slightly irregular / medium ripe",
            },
            {
                "grade": "C",
                "label": crop_rates["C"]["label_en"],
                "percentage": 20,
                "weight_kg": kg_c,
                "price_per_kg": 10,
                "gross_value": round(kg_c * 10, 2),
                "buyer_segment": crop_rates["C"]["buyer_segment"],
                "quality_note": "Overripe / bruised, safe for processing",
            },
        ]
        return {
            "engine": "YOLOv8n-DemoPreset",
            "confidence": 0.96,
            "total_weight_kg": total_weight_kg,
            "grades": grades,
            "estimated_gross_revenue": sum(g["gross_value"] for g in grades),
        }

    image_bytes = await file.read()
    return grader.grade_image(image_bytes, total_weight_kg, crop_rates)


@app.post("/optimize-and-pool")
def run_optimize_and_pool(req: PoolRequest):
    return optimize_and_pool(
        farmer_name=req.farmer_name,
        grade_weights=req.grade_weights,
        market_data=MARKET_DATA,
        max_radius_km=req.max_radius_km,
    )


@app.get("/demand-forecast")
def get_demand_forecast():
    return {
        "region": "Bhubaneswar - Cuttack - Puri Belt, Odisha",
        "horizon_days": 14,
        "forecasts": MARKET_DATA["demand_forecast_14_days"],
    }