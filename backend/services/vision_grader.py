import io
from typing import Dict, Tuple
from PIL import Image, ImageStat


def analyze_crop_image(image_bytes: bytes) -> Tuple[Dict[str, float], str, float]:
    """
    Analyzes an uploaded crop image and returns:
    - grade_ratios: {"A": float, "B": float, "C": float} summing to 1.0
    - quality_summary: short description of visual quality
    - confidence: estimated confidence score (0.0 - 1.0)
    """
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    except Exception:
        return {"A": 0.35, "B": 0.45, "C": 0.20}, "Standard visual profile (fallback)", 0.65

    small = img.resize((160, 160))
    stat = ImageStat.Stat(small)
    r_mean, g_mean, b_mean = stat.mean
    r_std, g_std, b_std = stat.stddev

    avg_brightness = (r_mean + g_mean + b_mean) / 3.0
    avg_variation = (r_std + g_std + b_std) / 3.0
    color_richness = max(r_mean, g_mean, b_mean) - min(r_mean, g_mean, b_mean)

    brightness_score = 1.0 - min(abs(avg_brightness - 135.0) / 135.0, 1.0)
    richness_score = min(color_richness / 70.0, 1.0)
    uniformity_penalty = max(0.0, (avg_variation - 55.0) / 80.0)

    quality_score = max(
        0.15,
        min(0.85, 0.45 * brightness_score + 0.35 * richness_score + 0.20 - 0.35 * uniformity_penalty),
    )

    grade_a = round(max(0.10, min(0.65, quality_score * 0.72)), 3)
    grade_c = round(max(0.08, min(0.55, (1.0 - quality_score) * 0.45)), 3)
    grade_b = round(max(0.05, 1.0 - grade_a - grade_c), 3)

    total = grade_a + grade_b + grade_c
    ratios = {
        "A": round(grade_a / total, 4),
        "B": round(grade_b / total, 4),
        "C": round(grade_c / total, 4),
    }

    if quality_score >= 0.58:
        summary = "Vibrant color & balanced lighting — high Grade A share"
    elif quality_score >= 0.40:
        summary = "Moderate surface variation — balanced Grade A/B/C split"
    else:
        summary = "Lower lighting/uniformity — higher Grade B/C share"

    confidence = round(min(0.94, max(0.70, 0.72 + (color_richness / 250.0))), 2)
    return ratios, summary, confidence