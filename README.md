# KrishiSetu (କୃଷି ସେତୁ) — AI Crop Grading, Farmer Pooling & Odisha Mandi Forecaster

**KrishiSetu** is a full-stack agricultural platform built to help farmers across **Odisha** maximize harvest value through AI-assisted crop quality grading, village-level transport pooling, and 14-day regional mandi price forecasting—accessible in **English**, **Odia (ଓଡ଼ିଆ)**, and **Hindi (हिन्दी)**.

---

## Core Features

- **AI Crop Quality Grading (`POST /grade-crop`)**
  - Evaluates uploaded harvest photos using computer vision (`Pillow`) into **Grade A** (Export / Supermarket), **Grade B** (Standard Mandi), and **Grade C** (Local / Processing) lots.
  - Calculates real-time gross revenue across 13+ Odisha crops (Tomato, Pointed Gourd/Potola, Coconut, Paddy, Turmeric, Ginger, Ragi/Mandia, Brinjal, Groundnut, Mango, Banana, Potato, and Onion).
- **Nearby Farmer Pooling & Logistics Optimizer (`POST /optimize-and-pool`)**
  - Connects smallholders within a configurable radius (`km`) using a persistent SQLite directory (`/pool/farmers`) to combine produce into bulk truckloads.
  - Compares traditional middleman net returns against direct KrishiSetu bulk buyer allocation, highlighting transport savings and extra farmer profit, with 1-click **WhatsApp** pool coordination.
- **14-Day Odisha Mandi Demand Forecaster (`GET /demand-forecast`)**
  - Maps all **30 Odisha districts** across **Coastal, Southern, Western, and Central** agro-zones.
  - Integrates live **AGMARKNET** (`data.gov.in`) modal prices (with automatic Odisha reference market fallback) and projects 14-day price trends.
- **Voice-First & Multilingual Accessibility**
  - Full UI translation in **English, Odia, and Hindi** with Web Speech API voice input and text-to-speech profit/forecast readouts.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js, React, TypeScript, Tailwind CSS, Lucide Icons, Web Speech API |
| **Backend** | Python 3, FastAPI, Uvicorn, Pydantic, Pillow |
| **Database & Data** | SQLite (`krishisetu.db`), AGMARKNET Open Government Data API |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## Local Development Setup

### 1. Start the FastAPI Backend
```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
