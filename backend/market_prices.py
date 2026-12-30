import os
import time
import httpx
from fastapi import APIRouter, Query

router = APIRouter()

AGMARKNET_RESOURCE_ID = "9ef84268-d588-465a-a308-a864a43d0070"
DATA_GOV_API_KEY = os.getenv("579b464db66ec23bdd000001f7d946721cfd4b0678d6e91f02935ca6", "")

# Maps your KrishiSetu produce IDs -> common AGMARKNET commodity names
COMMODITY_MAP = {
    "tomato": ["tomato"],
    "brinjal": ["brinjal"],
    "okra": ["bhindi(ladies finger)", "bhindi", "okra"],
    "onion": ["onion"],
    "banana": ["banana"],
    "mango": ["mango"],
    "papaya": ["papaya"],
    "paddy": ["paddy(dhan)(common)", "paddy(dhan)", "paddy"],
    "maize": ["maize"],
    "turmeric": ["turmeric"],
}

# In-memory cache: { "key": (timestamp, payload) }
_PRICE_CACHE: dict[str, tuple[float, dict]] = {}
CACHE_TTL_SECONDS = 30 * 60  # refresh every 30 minutes


@router.get("/market-prices")
async def get_market_prices(district: str = Query("khordha")):
    cache_key = district.lower().strip()
    now = time.time()

    if cache_key in _PRICE_CACHE:
        ts, cached = _PRICE_CACHE[cache_key]
        if now - ts < CACHE_TTL_SECONDS:
            return cached

    if not DATA_GOV_API_KEY:
        return {
            "source": "fallback",
            "district": district,
            "updatedAt": time.strftime("%H:%M"),
            "prices": {},
            "note": "Set DATA_GOV_API_KEY in backend/.env to enable live AGMARKNET sync.",
        }

    url = f"https://api.data.gov.in/resource/{AGMARKNET_RESOURCE_ID}"
    params = {
        "api-key": DATA_GOV_API_KEY,
        "format": "json",
        "limit": 500,
        "filters[state]": "Odisha",
    }

    prices: dict[str, dict] = {}
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.get(url, params=params)
            resp.raise_for_status()
            records = resp.json().get("records", [])

        # Prefer matching district first, then fall back to any Odisha mandi
        def match_records(target_records):
            for rec in target_records:
                raw_name = str(rec.get("commodity", "")).strip().lower()
                modal_raw = rec.get("modal_price")
                if not modal_raw:
                    continue
                try:
                    modal_qtl = int(round(float(modal_raw)))
                except ValueError:
                    continue
                if modal_qtl <= 0:
                    continue

                for item_id, aliases in COMMODITY_MAP.items():
                    if item_id in prices:
                        continue
                    if any(alias in raw_name for alias in aliases):
                        prices[item_id] = {
                            "ratePerQtl": modal_qtl,
                            "ratePerKg": round(modal_qtl / 100, 2),
                            "market": rec.get("market", ""),
                            "district": rec.get("district", ""),
                            "arrivalDate": rec.get("arrival_date", ""),
                        }

        district_rows = [
            r for r in records
            if cache_key in str(r.get("district", "")).lower()
        ]
        match_records(district_rows)
        match_records(records)  # fill any remaining items from Odisha state-wide data

    except Exception as exc:
        return {
            "source": "error",
            "district": district,
            "updatedAt": time.strftime("%H:%M"),
            "prices": {},
            "note": str(exc),
        }

    payload = {
        "source": "agmarknet_data_gov_in",
        "district": district,
        "updatedAt": time.strftime("%H:%M"),
        "prices": prices,
    }
    _PRICE_CACHE[cache_key] = (now, payload)
    return payload