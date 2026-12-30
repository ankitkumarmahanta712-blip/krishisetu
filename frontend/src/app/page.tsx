"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import WeatherSkyAnimation, {
  TimePeriod,
  WeatherCondition,
} from "@/components/WeatherSkyAnimation";

export type LangCode = "en" | "or" | "hi";
export type ActiveTab = "pooling" | "search" | "disease";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const DEALERS_POLL_MS = 5 * 60 * 1000;
const PRICES_POLL_MS = 10 * 60 * 1000;

const formatPerKg = (ratePerQtl: number): string =>
  (ratePerQtl / 100).toFixed(2);

export interface OdishaDistrictItem {
  id: string;
  nameEn: string;
  nameOr: string;
  nameHi: string;
  hub: string;
  buyer: string;
  lat: number;
  lon: number;
  distanceKm: number;
  soloFreightPerQtl: number;
  pooledFreightPerQtl: number;
}

export const ODISHA_DISTRICTS: OdishaDistrictItem[] = [
  { id: "khordha", nameEn: "Bhubaneswar • Khordha", nameOr: "ଭୁବନେଶ୍ୱର • ଖୋର୍ଦ୍ଧା", nameHi: "भुवनेश्वर • खोरधा", hub: "Bhubaneswar Hub", buyer: "Reliance Fresh / FPO Hub (Bhubaneswar)", lat: 20.2961, lon: 85.8245, distanceKm: 12.4, soloFreightPerQtl: 125, pooledFreightPerQtl: 55 },
  { id: "cuttack", nameEn: "Cuttack • Chhatra Bazar", nameOr: "କଟକ • ଛତ୍ର ବଜାର", nameHi: "कटक • छत्र बाजार", hub: "Chhatra Bazar", buyer: "Mother Dairy Safal Hub (Cuttack)", lat: 20.4625, lon: 85.883, distanceKm: 18.2, soloFreightPerQtl: 135, pooledFreightPerQtl: 58 },
  { id: "puri", nameEn: "Puri • Pipili Hub", nameOr: "ପୁରୀ • ପିପିଲି ହବ୍", nameHi: "पुरी • पिपिली हब", hub: "Pipili Hub", buyer: "Odisha State Civil Supplies (Puri)", lat: 19.8135, lon: 85.8312, distanceKm: 24.5, soloFreightPerQtl: 145, pooledFreightPerQtl: 62 },
  { id: "sambalpur", nameEn: "Sambalpur • Krishi Bazar", nameOr: "ସମ୍ବଲପୁର • କୃଷି ବଜାର", nameHi: "संबलपुर • कृषि बाजार", hub: "Krishi Bazar", buyer: "Western Odisha FPO Aggregator (Sambalpur)", lat: 21.4669, lon: 83.9812, distanceKm: 16.0, soloFreightPerQtl: 140, pooledFreightPerQtl: 60 },
  { id: "ganjam", nameEn: "Berhampur • Ganjam", nameOr: "ବ୍ରହ୍ମପୁର • ଗଞ୍ଜାମ", nameHi: "बरहामपुर • गंजाम", hub: "Berhampur Hub", buyer: "South Odisha Cold Chain Hub (Berhampur)", lat: 19.315, lon: 84.7941, distanceKm: 19.5, soloFreightPerQtl: 138, pooledFreightPerQtl: 59 },
  { id: "angul", nameEn: "Angul • Angul Mandi", nameOr: "ଅନୁଗୋଳ • ଅନୁଗୋଳ ମଣ୍ଡି", nameHi: "अनुगुल • अनुगुल मंडी", hub: "Angul Mandi", buyer: "Angul Industrial Township FPO Hub", lat: 20.8444, lon: 85.1511, distanceKm: 14.8, soloFreightPerQtl: 130, pooledFreightPerQtl: 57 },
  { id: "balangir", nameEn: "Balangir • Balangir Hub", nameOr: "ବଲାଙ୍ଗୀର • ବଲାଙ୍ଗୀର ହବ୍", nameHi: "बलांगीर • बलांगीर हब", hub: "Balangir Hub", buyer: "Koshal Agri-Horti Collective (Balangir)", lat: 20.7074, lon: 83.4903, distanceKm: 21.3, soloFreightPerQtl: 148, pooledFreightPerQtl: 64 },
  { id: "balasore", nameEn: "Balasore • Balasore Hub", nameOr: "ବାଲେଶ୍ବର • ବାଲେଶ୍ବର ହବ୍", nameHi: "बालेश्वर • बालेश्वर हब", hub: "Balasore Hub", buyer: "North Coastal Produce Hub (Balasore)", lat: 21.4934, lon: 86.9135, distanceKm: 15.6, soloFreightPerQtl: 132, pooledFreightPerQtl: 56 },
  { id: "bargarh", nameEn: "Bargarh • Bargarh Mandi", nameOr: "ବରଗଡ଼ • ବରଗଡ଼ ମଣ୍ଡି", nameHi: "बरगढ़ • बरगढ़ मंडी", hub: "Bargarh Mandi", buyer: "Hirakud Command FPO Cluster (Bargarh)", lat: 21.3413, lon: 83.6295, distanceKm: 13.5, soloFreightPerQtl: 128, pooledFreightPerQtl: 54 },
  { id: "bhadrak", nameEn: "Bhadrak • Bhadrak Hub", nameOr: "ଭଦ୍ରକ • ଭଦ୍ରକ ହବ୍", nameHi: "भद्रक • भद्रक हब", hub: "Bhadrak Hub", buyer: "Salandi Valley FPO Hub (Bhadrak)", lat: 21.0574, lon: 86.4963, distanceKm: 17.4, soloFreightPerQtl: 134, pooledFreightPerQtl: 58 },
  { id: "boudh", nameEn: "Boudh • Boudh Hub", nameOr: "ବୌଦ୍ଧ • ବୌଦ୍ଧ ହବ୍", nameHi: "बौद्ध • बौद्ध हब", hub: "Boudh Hub", buyer: "Mahanadi Central FPO Hub (Boudh)", lat: 20.8359, lon: 84.3249, distanceKm: 22.0, soloFreightPerQtl: 150, pooledFreightPerQtl: 65 },
  { id: "deogarh", nameEn: "Deogarh • Deogarh Hub", nameOr: "ଦେବଗଡ଼ • ଦେବଗଡ଼ ହବ୍", nameHi: "देवगढ़ • देवगढ़ हब", hub: "Deogarh Hub", buyer: "Pradhanpat Agri Cluster (Deogarh)", lat: 21.5378, lon: 84.7339, distanceKm: 25.1, soloFreightPerQtl: 155, pooledFreightPerQtl: 68 },
  { id: "dhenkanal", nameEn: "Dhenkanal • Dhenkanal Hub", nameOr: "ଢେଙ୍କାନାଳ • ଢେଙ୍କାନାଳ ହବ୍", nameHi: "ढेंकानाल • ढेंकानाल हब", hub: "Dhenkanal Hub", buyer: "Kapilash Farmer Producer Hub (Dhenkanal)", lat: 20.6505, lon: 85.5981, distanceKm: 16.9, soloFreightPerQtl: 132, pooledFreightPerQtl: 56 },
  { id: "gajapati", nameEn: "Paralakhemundi • Gajapati", nameOr: "ପାରଳାଖେମୁଣ୍ଡି • ଗଜପତି", nameHi: "पारलाखेमुंडी • गजपति", hub: "Paralakhemundi Hub", buyer: "Mahendragiri Spice & Horti Hub (Gajapati)", lat: 18.7847, lon: 84.0933, distanceKm: 27.4, soloFreightPerQtl: 160, pooledFreightPerQtl: 70 },
  { id: "jagatsinghpur", nameEn: "Jagatsinghpur • Jagatsinghpur Hub", nameOr: "ଜଗତସିଂହପୁର • ଜଗତସିଂହପୁର ହବ୍", nameHi: "जगतसिंहपुर • जगतसिंहपुर हब", hub: "Jagatsinghpur Hub", buyer: "Paradip Port Supply FPO (Jagatsinghpur)", lat: 20.2549, lon: 86.1706, distanceKm: 14.2, soloFreightPerQtl: 126, pooledFreightPerQtl: 55 },
  { id: "jajpur", nameEn: "Jajpur • Jajpur Hub", nameOr: "ଯାଜପୁର • ଯାଜପୁର ହବ୍", nameHi: "जाजपुर • जाजपुर हब", hub: "Jajpur Hub", buyer: "Kalinganagar Institutional Hub (Jajpur)", lat: 20.8378, lon: 86.3377, distanceKm: 15.9, soloFreightPerQtl: 130, pooledFreightPerQtl: 56 },
  { id: "jharsuguda", nameEn: "Jharsuguda • Jharsuguda Hub", nameOr: "ଝାରସୁଗୁଡ଼ା • ଝାରସୁଗୁଡ଼ା ହବ୍", nameHi: "झारसुगुड़ा • झारसुगुड़ा हब", hub: "Jharsuguda Hub", buyer: "Ib Valley Agri Logistics Hub (Jharsuguda)", lat: 21.8554, lon: 84.0062, distanceKm: 13.8, soloFreightPerQtl: 129, pooledFreightPerQtl: 55 },
  { id: "kalahandi", nameEn: "Bhawanipatna • Kalahandi", nameOr: "ଭବାନୀପାଟଣା • କଳାହାଣ୍ଡି", nameHi: "भवानीपटना • कालाहांडी", hub: "Bhawanipatna Hub", buyer: "Indravati Mega FPO Cluster (Kalahandi)", lat: 19.9073, lon: 83.1649, distanceKm: 23.6, soloFreightPerQtl: 152, pooledFreightPerQtl: 65 },
  { id: "kandhamal", nameEn: "Phulbani • Kandhamal", nameOr: "ଫୁଲବାଣୀ • କନ୍ଧମାଳ", nameHi: "फुलबनी • कंधमाल", hub: "Phulbani Hub", buyer: "KASAM Organic & Turmeric Hub (Kandhamal)", lat: 20.4781, lon: 84.2336, distanceKm: 29.0, soloFreightPerQtl: 165, pooledFreightPerQtl: 72 },
  { id: "kendrapara", nameEn: "Kendrapara • Kendrapara Hub", nameOr: "କେନ୍ଦ୍ରାପଡ଼ା • କେନ୍ଦ୍ରାପଡ଼ା ହବ୍", nameHi: "केंद्रापाड़ा • केंद्रापाड़ा हब", hub: "Kendrapara Hub", buyer: "Bhitarkanika Delta FPO Hub (Kendrapara)", lat: 20.5015, lon: 86.4225, distanceKm: 18.7, soloFreightPerQtl: 136, pooledFreightPerQtl: 59 },
  { id: "keonjhar", nameEn: "Keonjhar • Keonjhar Hub", nameOr: "କେନ୍ଦୁଝର • କେନ୍ଦୁଝର ହବ୍", nameHi: "केंदुझर • केंदुझर हब", hub: "Keonjhar Hub", buyer: "Baitarani Highland Horti Hub (Keonjhar)", lat: 21.6289, lon: 85.5817, distanceKm: 24.2, soloFreightPerQtl: 149, pooledFreightPerQtl: 64 },
  { id: "koraput", nameEn: "Jeypore • Koraput", nameOr: "ଜୟପୁର • କୋରାପୁଟ", nameHi: "जयपुर • कोरापुट", hub: "Jeypore Hub", buyer: "Koraput Valley Vegetable & Coffee Hub", lat: 18.8563, lon: 82.5716, distanceKm: 26.5, soloFreightPerQtl: 158, pooledFreightPerQtl: 68 },
  { id: "malkangiri", nameEn: "Malkangiri • Malkangiri Hub", nameOr: "ମାଲକାନଗିରି • ମାଲକାନଗିରି ହବ୍", nameHi: "मालकानगिरी • मालकानगिरी हब", hub: "Malkangiri Hub", buyer: "Sabari Basin Tribal FPO Hub (Malkangiri)", lat: 18.3436, lon: 81.8825, distanceKm: 31.2, soloFreightPerQtl: 170, pooledFreightPerQtl: 74 },
  { id: "mayurbhanj", nameEn: "Baripada • Mayurbhanj", nameOr: "ବାରିପଦା • ମୟୂରଭଞ୍ଜ", nameHi: "बारीपदा • मयूरभंज", hub: "Baripada Hub", buyer: "Similipal Foothills FPO Hub (Mayurbhanj)", lat: 21.9319, lon: 86.7466, distanceKm: 20.4, soloFreightPerQtl: 142, pooledFreightPerQtl: 61 },
  { id: "nabarangpur", nameEn: "Nabarangpur • Nabarangpur Hub", nameOr: "ନବରଙ୍ଗପୁର • ନବରଙ୍ଗପୁର ହବ୍", nameHi: "नबरंगपुर • नबरंगपुर हब", hub: "Nabarangpur Hub", buyer: "Umerkote Maize & Horti Hub (Nabarangpur)", lat: 19.2311, lon: 82.5483, distanceKm: 25.8, soloFreightPerQtl: 156, pooledFreightPerQtl: 67 },
  { id: "nayagarh", nameEn: "Nayagarh • Nayagarh Hub", nameOr: "ନୟାଗଡ଼ • ନୟାଗଡ଼ ହବ୍", nameHi: "नयागढ़ • नयागढ़ हब", hub: "Nayagarh Hub", buyer: "Odagaon Pulses & Veg Hub (Nayagarh)", lat: 20.1232, lon: 85.1037, distanceKm: 17.1, soloFreightPerQtl: 135, pooledFreightPerQtl: 58 },
  { id: "nuapada", nameEn: "Nuapada • Nuapada Hub", nameOr: "ନୂଆପଡ଼ା • ନୂଆପଡ଼ା ହବ୍", nameHi: "नुआपाड़ा • नुआपाड़ा हब", hub: "Nuapada Hub", buyer: "Khariar Road Agri-Cluster (Nuapada)", lat: 20.8087, lon: 82.5367, distanceKm: 24.9, soloFreightPerQtl: 154, pooledFreightPerQtl: 66 },
  { id: "rayagada", nameEn: "Rayagada • Rayagada Hub", nameOr: "ରାୟଗଡ଼ା • ରାୟଗଡ଼ା ହବ୍", nameHi: "रायगढ़ा • रायगढ़ा हब", hub: "Rayagada Hub", buyer: "Nagavali Valley FPO Hub (Rayagada)", lat: 19.1712, lon: 83.4163, distanceKm: 23.1, soloFreightPerQtl: 150, pooledFreightPerQtl: 65 },
  { id: "subarnapur", nameEn: "Sonepur • Subarnapur", nameOr: "ସୋନପୁର • ସୁବର୍ଣ୍ଣପୁର", nameHi: "सोनपुर • सुवर्णपुर", hub: "Sonepur Hub", buyer: "Tel-Mahanadi Confluence FPO (Subarnapur)", lat: 20.8327, lon: 83.9167, distanceKm: 19.8, soloFreightPerQtl: 140, pooledFreightPerQtl: 60 },
  { id: "sundargarh", nameEn: "Rourkela • Sundargarh", nameOr: "ରାଉରକେଲା • ସୁନ୍ଦରଗଡ଼", nameHi: "राउरकेला • सुंदरगढ़", hub: "Rourkela Hub", buyer: "Rourkela Steel City Institutional Hub", lat: 22.2604, lon: 84.8536, distanceKm: 15.2, soloFreightPerQtl: 134, pooledFreightPerQtl: 57 },
];

interface ProduceCatalogItem {
  id: string;
  name: string;
  nameOr: string;
  nameHi: string;
  category: "Vegetable" | "Fruit" | "Crop";
  grade: "Grade A" | "Grade B";
  ratePerQtl: number;
  demandTrend: string;
}

const PRODUCE_CATALOG: ProduceCatalogItem[] = [
  { id: "tomato", name: "Tomato Hybrid", nameOr: "ଟମାଟୋ", nameHi: "टमाटर", category: "Vegetable", grade: "Grade A", ratePerQtl: 820, demandTrend: "+12% High" },
  { id: "brinjal", name: "Purple Brinjal", nameOr: "ବାଇଗଣ", nameHi: "बैंगन", category: "Vegetable", grade: "Grade A", ratePerQtl: 960, demandTrend: "+8% Steady" },
  { id: "okra", name: "Green Okra (Bhindi)", nameOr: "ଭେଣ୍ଡି", nameHi: "भिंडी", category: "Vegetable", grade: "Grade A", ratePerQtl: 1120, demandTrend: "+15% Surge" },
  { id: "onion", name: "Red Onion", nameOr: "ପିଆଜ", nameHi: "प्याज", category: "Vegetable", grade: "Grade B", ratePerQtl: 1380, demandTrend: "+6% Stable" },
  { id: "banana", name: "Cavendish & Sabri Banana", nameOr: "କଦଳୀ", nameHi: "केला", category: "Fruit", grade: "Grade A", ratePerQtl: 1450, demandTrend: "+11% High" },
  { id: "mango", name: "Banganapalli & Amrapali Mango", nameOr: "ଆମ୍ବ", nameHi: "आम", category: "Fruit", grade: "Grade A", ratePerQtl: 2600, demandTrend: "+18% Peak" },
  { id: "papaya", name: "Red Lady Papaya", nameOr: "ଅମୃତଭଣ୍ଡା", nameHi: "पपीता", category: "Fruit", grade: "Grade A", ratePerQtl: 1180, demandTrend: "+9% Steady" },
  { id: "paddy", name: "Swarna Paddy", nameOr: "ଧାନ", nameHi: "धान", category: "Crop", grade: "Grade A", ratePerQtl: 2183, demandTrend: "MSP Assured" },
  { id: "maize", name: "Yellow Maize", nameOr: "ମକା", nameHi: "मक्का", category: "Crop", grade: "Grade A", ratePerQtl: 1920, demandTrend: "+10% Feed Demand" },
  { id: "turmeric", name: "Kandhamal Haldi (Turmeric)", nameOr: "ହଳଦୀ", nameHi: "हल्दी", category: "Crop", grade: "Grade A", ratePerQtl: 7800, demandTrend: "+14% GI Demand" },
];

interface PoolMember {
  id: string;
  name: string;
  cluster: string;
  distanceKm: number;
  phone: string;
  weightKg: number;
}

const INITIAL_MEMBERS: PoolMember[] = [
  { id: "m1", name: "Debashis Jena", cluster: "Pipili Cluster", distanceKm: 4.2, phone: "94370-28415", weightKg: 2400 },
  { id: "m2", name: "Mamata Rout", cluster: "Jatni Cluster", distanceKm: 6.8, phone: "98612-53904", weightKg: 2200 },
  { id: "m3", name: "Santosh Tripathy", cluster: "Balianta Cluster", distanceKm: 5.1, phone: "99374-71628", weightKg: 2200 },
];

interface DealerRecord {
  id: string;
  name: string;
  hub: string;
  phone: string;
  distanceKm: number;
}

interface LiveWeatherReport {
  tempC: number;
  feelsLikeC: number;
  humidity: number;
  windKmh: number;
  condition: WeatherCondition;
  spraySafe: boolean;
  locationLabel: string;
  updatedAt: string;
}

interface ScanResultCard {
  subject: string;
  disease: string;
  confidence: string;
  severity: string;
  causesAndSpread: string;
  preventionSteps: string;
  medicines: string;
}

interface AiMessageItem {
  id: string;
  role: "user" | "assistant";
  text: string;
  sourceQuery?: string;
}

const TRANSLATIONS = {
  en: {
    brandTitle: "KrishiSetu",
    brandSub: "FasalPool",
    districtPrefix: "District",
    skyClear: "Clear Sky",
    skyCloudy: "Partly Cloudy",
    skyRain: "Rain / Shower",
    spraySafe: "Spray Safe",
    sprayCaution: "Hold Spray",
    humidityLabel: "Humidity",
    windLabel: "Wind",
    feelsLikeLabel: "Feels",
    gpsLive: "Exact GPS",
    voiceIdle: "AI Voice Assistant",
    voiceActive: "AI Assistant Open",
    aiPanelTitle: "KrishiSetu AI Farm Companion",
    aiPanelPlaceholder: "Talk to me — ask about crop prices, pooling, or weather...",
    aiMicStart: "Speak",
    aiMicListening: "Listening...",
    aiSendBtn: "Send",
    aiListenBtn: "Listen",
    aiStopBtn: "Stop",
    aiAutoSpeakOff: "Text Only (Silent)",
    aiAutoSpeakOn: "Auto-Speak On",
    aiPrompt1: "What's today's mandi rate?",
    aiPrompt2: "How does 50 Qtl pooling help me?",
    aiPrompt3: "Can I spray my crops today?",
    aiWelcome:
      "Namaskar! I'm here to help you like a local mandi companion. Ask me anything about crop prices, 50 Qtl truck pooling, or today's spray weather—and tap Listen only if you want me to read it out loud.",
    tabPooling: "FPO Cluster Pooling & NRP",
    tabSearch: "Fruit, Veg, Crop & Weight Search",
    tabDisease: "Plant Disease & Grading Scan",
    badgeComm: "0% Mandi Commission",
    badgeCommSub: "vs 6% APMC cut",
    badgeTruck: "50 Qtl Full-Truck Tier",
    badgePayout: "T+1 Direct Payout",
    badgePayoutSub: "Verified farmgate lot",
    netRealization: "Net Realization",
    activeProduce: "Active Produce",
    selectProduceHint: "Select a vegetable, fruit, or crop",
    activeProduceSearchPh: "Search vegetable, fruit, crop...",
    noProduceMatch: "No matching vegetable, fruit, or crop found",
    clusterPool: "Cluster Pool",
    volumeLabel: "Volume",
    aggregatedLabel: "aggregated",
    lotLabel: "Lot",
    searchTitle: "Search Fruits, Vegetables, Crops & Lot Weight Rates",
    searchPlaceholder: "Search tomato, banana, paddy, haldi...",
    lotWeightQtlPh: "Lot Weight (Qtl)",
    estValueLabel: "Est. Value",
    allCategories: "All Categories",
    vegetables: "Vegetables",
    fruits: "Fruits",
    crops: "Field Crops",
    weightLookupTitle: "Weight Lookup",
    estPooledPayout: "Estimated Pooled Payout",
    extraGainVsApmc: "Extra Gain vs APMC",
    liveMandiSync: "Live Mandi Sync",
    diseaseTitle: "Plant Disease & Crop Quality Scanner",
    diseaseDesc:
      "Drop a picture here, browse a file, or click a photo with your camera to scan for disease, causes, prevention, and medicines.",
    cropOptionalPlaceholder: "Optional crop name (e.g. Tomato, Brinjal, Paddy)",
    dropPictureTitle: "Drop the picture here",
    dropPictureSub: "or click to browse JPG, PNG, or WEBP leaf/crop photo",
    clickPhotoBtn: "Click Photo (Camera)",
    capturePhotoBtn: "Capture Picture",
    closeCameraBtn: "Close Camera",
    cameraErrorText:
      "Camera unavailable on this device or browser. Drop or select a photo above instead.",
    runScanBtn: "Run Disease & Grade Scan",
    scanningBtn: "Analyzing Picture...",
    noImageText: "No leaf or crop picture dropped yet",
    pictureOfLabel: "What the Picture Shows",
    diseaseLabel: "Detected Disease",
    severityLabel: "Severity",
    causesLabel: "How It Causes & Spreads",
    preventLabel: "How to Prevent & Stop Spread",
    medicinesLabel: "Medicines & Fungicides",
    notPlantFallback:
      "This photo does not look like a plant, leaf, or crop. Please upload a clear plant photo.",
    scanBackendError:
      "Could not reach the backend API at /detect-disease. Make sure uvicorn is running on port 8000.",
    waterfallTitle: "Net Realized Price (NRP) Deduction Waterfall",
    perQuintal: "Per Quintal (100 kg)",
    tradApmc: "Traditional APMC Mandi",
    highCuts: "High Cuts",
    grossRate: "Headline Gross Rate",
    soloFreight: "Solo Freight",
    mandiCess: "Mandi Cess (2%)",
    agentComm: "Agent Commission (6%)",
    shrinkage: "Weighment / Shrinkage",
    netInHand: "Net In-Hand",
    pooledDirect: "KrishiSetu Pooled Direct",
    instOffer: "Institutional Offer",
    sharedFreight: "Shared Cluster Freight",
    mandiCessZero: "Mandi Cess",
    waived: "₹0 (Waived)",
    middlemanZero: "Middleman Commission",
    directZero: "₹0 (Direct)",
    crateFee: "Crate & Grading Fee (1%)",
    trueNetNrp: "True Net NRP",
    joinPoolTitle: "Join FPO Cluster Pool",
    farmerNamePh: "Farmer Name (e.g. Debashis Jena)",
    villagePh: "Village / Block",
    weightPh: "Weight in kg (e.g. 450)",
    distPh: "Distance km (e.g. 4.2)",
    phonePh: "Phone (optional)",
    poolBtn: "Pool Lots & Unlock",
    bestBuyer: "BEST MATCHED INSTITUTIONAL BUYER",
    liveSyncTag: "Live API Sync",
    directBuyerSub: "Direct Institutional Buyer",
    kmAway: "km away",
    farmgateTag: "Farmgate Pickup",
    noCessTag: "No Mandi Cess",
    clusterFarmers: "Cluster Farmers in This Pool",
    gainLabel: "Gain",
    simTitle: "Interactive Freight & Diesel Sensitivity Simulator",
    mandiRoute: "35 km Mandi Route",
    harvestLotSize: "Harvest Lot Size",
    quintals: "Quintals",
    baseFreightRate: "Base Freight Rate",
    roadFactorLabel: "Fuel & Odisha Road Factor",
    soloFreightCap: "SOLO FREIGHT",
    pooledFreightCap: "POOLED FREIGHT",
    bulkSavingsCap: "BULK SAVINGS",
    dispatchTitle: "Grade-wise Dispatch Plan",
  },
  or: {
    brandTitle: "କୃଷିସେତୁ",
    brandSub: "ଫସଲପୁଲ୍",
    districtPrefix: "ଜିଲ୍ଲା",
    skyClear: "ସଫା ଆକାଶ",
    skyCloudy: "ଆଂଶିକ ମେଘୁଆ",
    skyRain: "ବର୍ଷା ସମ୍ଭାବନା",
    spraySafe: "ସ୍ପ୍ରେ ପାଇଁ ସୁରକ୍ଷିତ",
    sprayCaution: "ସ୍ପ୍ରେ ବନ୍ଦ ରଖନ୍ତୁ",
    humidityLabel: "ଆର୍ଦ୍ରତା",
    windLabel: "ପବନ",
    feelsLikeLabel: "ଅନୁଭୂତ",
    gpsLive: "ସଠିକ୍ GPS",
    voiceIdle: "AI ଭଏସ୍ ସହାୟକ",
    voiceActive: "AI ସହାୟକ ଖୋଲା ଅଛି",
    aiPanelTitle: "କୃଷିସେତୁ AI କୃଷି ସାଥୀ",
    aiPanelPlaceholder: "ମୋ ସହିତ କଥା ହୁଅନ୍ତୁ — ଦର, ପୁଲିଂ କିମ୍ବା ପାଣିପାଗ ପଚାରନ୍ତୁ...",
    aiMicStart: "କୁହନ୍ତୁ",
    aiMicListening: "ଶୁଣୁଛି...",
    aiSendBtn: "ପଠାନ୍ତୁ",
    aiListenBtn: "ଶୁଣନ୍ତୁ",
    aiStopBtn: "ବନ୍ଦ କରନ୍ତୁ",
    aiAutoSpeakOff: "କେବଳ ଲେଖା (ନିରବ)",
    aiAutoSpeakOn: "ଅଟୋ-ସ୍ପିକ୍ ଚାଲୁ",
    aiPrompt1: "ଆଜିର ମଣ୍ଡି ଦର କ'ଣ?",
    aiPrompt2: "50 କ୍ୱିଣ୍ଟାଲ ପୁଲିଂରେ ମୋର କି ଲାଭ ହେବ?",
    aiPrompt3: "ଆଜି ଫସଲରେ ସ୍ପ୍ରେ କରିପାରିବି କି?",
    aiWelcome:
      "ନମସ୍କାର! ମୁଁ ଆପଣଙ୍କ କୃଷି ସାଥୀ ପରି କଥା ହେବାକୁ ଏଠାରେ ଅଛି। ଫସଲ ଦର, 50 Qtl ପୁଲିଂ କିମ୍ବା ସ୍ପ୍ରେ ପାଣିପାଗ ବିଷୟରେ ପଚାରନ୍ତୁ—ଆପଣ ଚାହିଁଲେ 'ଶୁଣନ୍ତୁ' ଦବାଇଲେ ହିଁ ମୁଁ କହିବି।",
    tabPooling: "FPO କ୍ଲଷ୍ଟର ପୁଲିଂ ଏବଂ NRP",
    tabSearch: "ଫଳ, ପନିପରିବା, ଫସଲ ଏବଂ ଓଜନ ସନ୍ଧାନ",
    tabDisease: "ଉଦ୍ଭିଦ ରୋଗ ଏବଂ ଗୁଣବତ୍ତା ସ୍କାନ୍",
    badgeComm: "0% ମଣ୍ଡି କମିଶନ",
    badgeCommSub: "6% APMC କାଟ ବଦଳରେ",
    badgeTruck: "50 କ୍ୱିଣ୍ଟାଲ ଫୁଲ୍-ଟ୍ରକ୍ ସ୍ତର",
    badgePayout: "T+1 ସିଧାସଳଖ ପେମେଣ୍ଟ",
    badgePayoutSub: "ଯାଞ୍ଚ ହୋଇଥିବା ଫାର୍ମଗେଟ୍ ଲଟ୍",
    netRealization: "ନିଟ୍ ପ୍ରାପ୍ତି",
    activeProduce: "ସକ୍ରିୟ ଫସଲ",
    selectProduceHint: "ପନିପରିବା, ଫଳ କିମ୍ବା ଫସଲ ବାଛନ୍ତୁ",
    activeProduceSearchPh: "ପନିପରିବା, ଫଳ, ଫସଲ ଖୋଜନ୍ତୁ...",
    noProduceMatch: "କୌଣସି ଫସଲ ମିଳିଲା ନାହିଁ",
    clusterPool: "କ୍ଲଷ୍ଟର ପୁଲ୍",
    volumeLabel: "ପରିମାଣ",
    aggregatedLabel: "ଏକତ୍ରିତ",
    lotLabel: "ଲଟ୍",
    searchTitle: "ଫଳ, ପନିପରିବା, ଫସଲ ଏବଂ ଲଟ୍ ଓଜନ ଦର ଖୋଜନ୍ତୁ",
    searchPlaceholder: "ଟମାଟୋ, କଦଳୀ, ଧାନ, ହଳଦୀ ଖୋଜନ୍ତୁ...",
    lotWeightQtlPh: "ଲଟ୍ ଓଜନ (କ୍ୱିଣ୍ଟାଲ)",
    estValueLabel: "ଆନୁମାନିକ ମୂଲ୍ୟ",
    allCategories: "ସମସ୍ତ ବର୍ଗ",
    vegetables: "ପନିପରିବା",
    fruits: "ଫଳ",
    crops: "ଶସ୍ୟ ଫସଲ",
    weightLookupTitle: "ଓଜନ ହିସାବ",
    estPooledPayout: "ଆନୁମାନିକ ପୁଲ୍ ପେମେଣ୍ଟ",
    extraGainVsApmc: "APMC ତୁଳନାରେ ଅତିରିକ୍ତ ଲାଭ",
    liveMandiSync: "ଲାଇଭ୍ ମଣ୍ଡି ସିଙ୍କ୍",
    diseaseTitle: "ଉଦ୍ଭିଦ ରୋଗ ଏବଂ ଫସଲ ଗୁଣବତ୍ତା ସ୍କାନର୍",
    diseaseDesc:
      "ରୋଗ ଚିହ୍ନଟ, କାରଣ, ନିରାକରଣ ଏବଂ ଔଷଧ ଜାଣିବାକୁ ଫଟୋ ଏଠାରେ ଡ୍ରପ୍ କରନ୍ତୁ କିମ୍ବା କ୍ୟାମେରାରୁ ଫଟୋ ଉଠାନ୍ତୁ।",
    cropOptionalPlaceholder: "ବୈକଳ୍ପିକ ଫସଲ ନାମ (ଯଥା: ଟମାଟୋ, ବାଇଗଣ, ଧାନ)",
    dropPictureTitle: "ଫଟୋ ଏଠାରେ ଡ୍ରପ୍ କରନ୍ତୁ",
    dropPictureSub: "କିମ୍ବା JPG, PNG, WEBP ଫଟୋ ବାଛିବାକୁ କ୍ଲିକ୍ କରନ୍ତୁ",
    clickPhotoBtn: "ଫଟୋ ଉଠାନ୍ତୁ (କ୍ୟାମେରା)",
    capturePhotoBtn: "ଫଟୋ କ୍ୟାପଚର କରନ୍ତୁ",
    closeCameraBtn: "କ୍ୟାମେରା ବନ୍ଦ କରନ୍ତୁ",
    cameraErrorText:
      "ଏହି ଡିଭାଇସ୍ କିମ୍ବା ବ୍ରାଉଜରରେ କ୍ୟାମେରା ଉପଲବ୍ଧ ନାହିଁ। ଉପରେ ଫଟୋ ଡ୍ରପ୍ କରନ୍ତୁ।",
    runScanBtn: "ରୋଗ ଏବଂ ଗ୍ରେଡ୍ ସ୍କାନ୍ କରନ୍ତୁ",
    scanningBtn: "ଫଟୋ ବିଶ୍ଳେଷଣ ହେଉଛି...",
    noImageText: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ଫସଲ ଫଟୋ ଡ୍ରପ୍ ହୋଇନାହିଁ",
    pictureOfLabel: "ଫଟୋରେ କ'ଣ ଅଛି",
    diseaseLabel: "ଚିହ୍ନଟ ରୋଗ",
    severityLabel: "ତୀବ୍ରତା",
    causesLabel: "ଏହା କିପରି ହୁଏ ଏବଂ ବ୍ୟାପେ",
    preventLabel: "କିପରି ରୋକିବେ ଏବଂ ବ୍ୟାପିବାକୁ ଦେବେ ନାହିଁ",
    medicinesLabel: "ଔଷଧ ଏବଂ ଫଙ୍ଗିସାଇଡ୍",
    notPlantFallback:
      "ଏହି ଫଟୋ କୌଣସି ଗଛ, ପତ୍ର କିମ୍ବା ଫସଲର ଲାଗୁନାହିଁ। ଦୟାକରି ଏକ ସ୍ପଷ୍ଟ ଫସଲ ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ।",
    scanBackendError:
      "/detect-disease ବ୍ୟାକଏଣ୍ଡ API ସହିତ ସଂଯୋଗ ହୋଇପାରିଲା ନାହିଁ। ପୋର୍ଟ 8000 ରେ uvicorn ଚାଲୁ ଅଛି କି ନାହିଁ ଯାଞ୍ଚ କରନ୍ତୁ।",
    waterfallTitle: "ନିଟ୍ ପ୍ରାପ୍ତ ମୂଲ୍ୟ (NRP) କାଟ ବିବରଣୀ",
    perQuintal: "ପ୍ରତି କ୍ୱିଣ୍ଟାଲ (100 କି.ଗ୍ରା.)",
    tradApmc: "ପାରମ୍ପରିକ APMC ମଣ୍ଡି",
    highCuts: "ଅଧିକ କାଟ",
    grossRate: "ମୋଟ ବଜାର ଦର",
    soloFreight: "ଏକକ ପରିବହନ ଭଡ଼ା",
    mandiCess: "ମଣ୍ଡି ସେସ୍ (2%)",
    agentComm: "ଦଲାଲ କମିଶନ (6%)",
    shrinkage: "ଓଜନ / କ୍ଷୟ କ୍ଷତି",
    netInHand: "ହାତକୁ ମିଳୁଥିବା ନିଟ୍ ଟଙ୍କା",
    pooledDirect: "କୃଷିସେତୁ ସିଧାସଳଖ ପୁଲ୍",
    instOffer: "ସଂସ୍ଥାଗତ ଅଫର୍ ଦର",
    sharedFreight: "ମିଳିତ କ୍ଲଷ୍ଟର ଭଡ଼ା",
    mandiCessZero: "ମଣ୍ଡି ସେସ୍",
    waived: "₹0 (ଛାଡ଼)",
    middlemanZero: "ମଧ୍ୟସ୍ଥି କମିଶନ",
    directZero: "₹0 (ସିଧାସଳଖ)",
    crateFee: "କ୍ରେଟ୍ ଏବଂ ଗ୍ରେଡିଂ ଶୁଳ୍କ (1%)",
    trueNetNrp: "ପ୍ରକୃତ ନିଟ୍ NRP",
    joinPoolTitle: "FPO କ୍ଲଷ୍ଟର ପୁଲରେ ଯୋଗ ଦିଅନ୍ତୁ",
    farmerNamePh: "ଚାଷୀଙ୍କ ନାମ (ଯଥା: ଦେବାଶିଷ ଜେନା)",
    villagePh: "ଗ୍ରାମ / ବ୍ଲକ୍",
    weightPh: "ଓଜନ କି.ଗ୍ରା.ରେ (ଯଥା: 450)",
    distPh: "ଦୂରତା କି.ମି. (ଯଥା: 4.2)",
    phonePh: "ଫୋନ୍ ନମ୍ବର (ବୈକଳ୍ପିକ)",
    poolBtn: "ଲଟ୍ ଯୋଡ଼ନ୍ତୁ ଏବଂ ଅନଲକ୍ କରନ୍ତୁ",
    bestBuyer: "ସର୍ବୋତ୍ତମ ସଂସ୍ଥାଗତ କ୍ରେତା",
    liveSyncTag: "ଲାଇଭ୍ API ସିଙ୍କ୍",
    directBuyerSub: "ସିଧାସଳଖ ସଂସ୍ଥାଗତ କ୍ରେତା",
    kmAway: "କି.ମି. ଦୂରରେ",
    farmgateTag: "ଫାର୍ମଗେଟ୍ ପିକଅପ୍",
    noCessTag: "ମଣ୍ଡି ସେସ୍ ନାହିଁ",
    clusterFarmers: "ଏହି ପୁଲରେ ଥିବା କ୍ଲଷ୍ଟର ଚାଷୀ",
    gainLabel: "ଲାଭ",
    simTitle: "ଭଡ଼ା ଏବଂ ଡିଜେଲ ସମ୍ବେଦନଶୀଳତା ସିମୁଲେଟର",
    mandiRoute: "35 କି.ମି. ମଣ୍ଡି ରାସ୍ତା",
    harvestLotSize: "ଅମଳ ଲଟ୍ ପରିମାଣ",
    quintals: "କ୍ୱିଣ୍ଟାଲ",
    baseFreightRate: "ମୂଳ ପରିବହନ ଭଡ଼ା ଦର",
    roadFactorLabel: "ଇନ୍ଧନ ଏବଂ ଓଡ଼ିଶା ରାସ୍ତା ସୂଚକାଙ୍କ",
    soloFreightCap: "ଏକକ ଭଡ଼ା",
    pooledFreightCap: "ପୁଲ୍ ଭଡ଼ା",
    bulkSavingsCap: "ମୋଟ ସଞ୍ଚୟ",
    dispatchTitle: "ଗ୍ରେଡ୍ ଅନୁଯାୟୀ ପଠାଇବା ଯୋଜନା",
  },
  hi: {
    brandTitle: "कृषिसेतु",
    brandSub: "फसलपूल",
    districtPrefix: "जिला",
    skyClear: "साफ आसमान",
    skyCloudy: "आंशिक बादल",
    skyRain: "बारिश / बौछार",
    spraySafe: "छिड़काव सुरक्षित",
    sprayCaution: "छिड़काव रोकें",
    humidityLabel: "नमी",
    windLabel: "हवा",
    feelsLikeLabel: "महसूस",
    gpsLive: "सटीक GPS",
    voiceIdle: "AI वॉइस असिस्टेंट",
    voiceActive: "AI असिस्टेंट खुला है",
    aiPanelTitle: "कृषिसेतु AI किसान साथी",
    aiPanelPlaceholder: "मुझसे बात करें — फसल भाव, पूलिंग या मौसम पूछें...",
    aiMicStart: "बोलें",
    aiMicListening: "सुन रहा है...",
    aiSendBtn: "भेजें",
    aiListenBtn: "सुनें",
    aiStopBtn: "रोकें",
    aiAutoSpeakOff: "केवल टेक्स्ट (शांत)",
    aiAutoSpeakOn: "ऑटो-स्पीक चालू",
    aiPrompt1: "आज मंडी में क्या भाव चल रहा है?",
    aiPrompt2: "50 क्विंटल पूलिंग से मुझे क्या फायदा होगा?",
    aiPrompt3: "क्या आज फसल में छिड़काव कर सकते हैं?",
    aiWelcome:
      "नमस्कार! मैं आपके अपने किसान साथी की तरह बात करने के लिए यहां हूं। मुझसे फसल के भाव, 50 Qtl पूलिंग या छिड़काव के मौसम के बारे में पूछें—जब आप 'सुनें' दबाएंगे तभी मैं बोलकर सुनाऊंगा।",
    tabPooling: "FPO क्लस्टर पूलिंग और NRP",
    tabSearch: "फल, सब्जी, फसल और वजन खोज",
    tabDisease: "पौध रोग और गुणवत्ता स्कैन",
    badgeComm: "0% मंडी कमीशन",
    badgeCommSub: "6% APMC कटौती के मुकाबले",
    badgeTruck: "50 क्विंटल फुल-ट्रक टियर",
    badgePayout: "T+1 सीधा भुगतान",
    badgePayoutSub: "सत्यापित फार्मगेट लॉट",
    netRealization: "शुद्ध प्राप्ति",
    activeProduce: "सक्रिय उपज",
    selectProduceHint: "सब्जी, फल या फसल चुनें",
    activeProduceSearchPh: "सब्जी, फल, फसल खोजें...",
    noProduceMatch: "कोई उपज नहीं मिली",
    clusterPool: "क्लस्टर पूल",
    volumeLabel: "मात्रा",
    aggregatedLabel: "एकत्रित",
    lotLabel: "लॉट",
    searchTitle: "फल, सब्जियां, फसलें और लॉट वजन दरें खोजें",
    searchPlaceholder: "टमाटर, केला, धान, हल्दी खोजें...",
    lotWeightQtlPh: "लॉट वजन (क्विंटल)",
    estValueLabel: "अनुमानित मूल्य",
    allCategories: "सभी श्रेणियां",
    vegetables: "सब्जियां",
    fruits: "फल",
    crops: "खेत की फसलें",
    weightLookupTitle: "वजन के अनुसार मूल्य",
    estPooledPayout: "अनुमानित पूल भुगतान",
    extraGainVsApmc: "APMC की तुलना में अतिरिक्त लाभ",
    liveMandiSync: "लाइव मंडी सिंक",
    diseaseTitle: "पौध रोग और फसल गुणवत्ता स्कैनर",
    diseaseDesc:
      "रोग पहचान, कारण, बचाव और दवाइयों के लिए फोटो यहां ड्रॉप करें या सीधे कैमरे से फोटो खींचें।",
    cropOptionalPlaceholder: "वैकल्पिक फसल नाम (जैसे: टमाटर, बैंगन, धान)",
    dropPictureTitle: "तस्वीर यहां ड्रॉप करें",
    dropPictureSub: "या JPG, PNG, WEBP पत्ती/फसल फोटो चुनने के लिए क्लिक करें",
    clickPhotoBtn: "फोटो खींचें (कैमरा)",
    capturePhotoBtn: "तस्वीर लें",
    closeCameraBtn: "कैमरा बंद करें",
    cameraErrorText:
      "इस डिवाइस या ब्राउज़र में कैमरा उपलब्ध नहीं है। ऊपर फोटो ड्रॉप करें।",
    runScanBtn: "रोग और ग्रेड स्कैन करें",
    scanningBtn: "तस्वीर की जांच हो रही है...",
    noImageText: "अभी तक कोई पत्ती या फसल की तस्वीर नहीं डाली गई है",
    pictureOfLabel: "तस्वीर में क्या है",
    diseaseLabel: "पहचाना गया रोग",
    severityLabel: "गंभीरता",
    causesLabel: "यह कैसे होता है और फैलता है",
    preventLabel: "बचाव और फैलाव रोकने के उपाय",
    medicinesLabel: "दवाइयां और फफूंदनाशक",
    notPlantFallback:
      "यह फोटो किसी पौधे, पत्ती या फसल का नहीं लगता। कृपया एक साफ फसल की फोटो अपलोड करें।",
    scanBackendError:
      "/detect-disease बैकएंड API से संपर्क नहीं हो सका। सुनिश्चित करें कि पोर्ट 8000 पर uvicorn चल रहा है।",
    waterfallTitle: "शुद्ध प्राप्त मूल्य (NRP) कटौती विवरण",
    perQuintal: "प्रति क्विंटल (100 किग्रा)",
    tradApmc: "पारंपरिक APMC मंडी",
    highCuts: "अधिक कटौती",
    grossRate: "कुल बाजार भाव",
    soloFreight: "अकेला ढुलाई भाड़ा",
    mandiCess: "मंडी सेस (2%)",
    agentComm: "आढ़ती कमीशन (6%)",
    shrinkage: "तौल / सूखने की कटौती",
    netInHand: "हाथ में शुद्ध राशि",
    pooledDirect: "कृषिसेतु सीधा क्लस्टर पूल",
    instOffer: "संस्थागत खरीद दर",
    sharedFreight: "साझा क्लस्टर भाड़ा",
    mandiCessZero: "मंडी सेस",
    waived: "₹0 (माफ)",
    middlemanZero: "बिचौलिया कमीशन",
    directZero: "₹0 (सीधा)",
    crateFee: "क्रेट और ग्रेडिंग शुल्क (1%)",
    trueNetNrp: "वास्तविक शुद्ध NRP",
    joinPoolTitle: "FPO क्लस्टर पूल से जुड़ें",
    farmerNamePh: "किसान का नाम (जैसे: देबाशीष जेना)",
    villagePh: "गांव / ब्लॉक",
    weightPh: "वजन किग्रा में (जैसे: 450)",
    distPh: "दूरी किमी (जैसे: 4.2)",
    phonePh: "फोन नंबर (वैकल्पिक)",
    poolBtn: "लॉट जोड़ें और अनलॉक करें",
    bestBuyer: "सर्वश्रेष्ठ संस्थागत खरीदार",
    liveSyncTag: "लाइव API सिंक",
    directBuyerSub: "सीधा संस्थागत खरीदार",
    kmAway: "किमी दूर",
    farmgateTag: "फार्मगेट पिकअप",
    noCessTag: "कोई मंडी सेस नहीं",
    clusterFarmers: "इस पूल में शामिल क्लस्टर किसान",
    gainLabel: "लाभ",
    simTitle: "भाड़ा और डीजल संवेदनशीलता सिम्युलेटर",
    mandiRoute: "35 किमी मंडी मार्ग",
    harvestLotSize: "फसल लॉट का आकार",
    quintals: "क्विंटल",
    baseFreightRate: "आधार ढुलाई दर",
    roadFactorLabel: "ईंधन और ओडिशा सड़क कारक",
    soloFreightCap: "अकेला भाड़ा",
    pooledFreightCap: "पूल भाड़ा",
    bulkSavingsCap: "कुल बचत",
    dispatchTitle: "ग्रेड-वार डिस्पैच योजना",
  },
} as const;

export default function HomePage() {
  const [lang, setLang] = useState<LangCode>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("pooling");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("khordha");
  const [selectedProduceId, setSelectedProduceId] = useState<string>("");
  const [activeProduceSearch, setActiveProduceSearch] = useState<string>("");
  const [activeProduceDropdownOpen, setActiveProduceDropdownOpen] =
    useState<boolean>(false);
  const activeProduceBoxRef = useRef<HTMLDivElement | null>(null);

  const [weather, setWeather] = useState<WeatherCondition>("clear");
  const [liveWeather, setLiveWeather] = useState<LiveWeatherReport | null>(
    null
  );
  const [useGpsLocation, setUseGpsLocation] = useState<boolean>(true);
  const [period] = useState<TimePeriod>("morning");

  const [voiceActive, setVoiceActive] = useState(false);
  const [aiListening, setAiListening] = useState(false);
  const [aiAutoSpeak, setAiAutoSpeak] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessages, setAiMessages] = useState<AiMessageItem[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | "Vegetable" | "Fruit" | "Crop"
  >("All");
  const [lotWeightInput, setLotWeightInput] = useState<string>("0.5");

  const [farmerName, setFarmerName] = useState("");
  const [villageBlock, setVillageBlock] = useState("");
  const [lotKg, setLotKg] = useState("450");
  const [distanceInput, setDistanceInput] = useState("4.2");
  const [phoneInput, setPhoneInput] = useState("");
  const [members, setMembers] = useState<PoolMember[]>(INITIAL_MEMBERS);

  const [liveDealers, setLiveDealers] = useState<DealerRecord[]>([]);
  const [dealersSyncedAt, setDealersSyncedAt] = useState<string | null>(null);

  const [livePrices, setLivePrices] = useState<
    Record<string, { ratePerQtl: number; market?: string; arrivalDate?: string }>
  >({});
  const [pricesSyncedAt, setPricesSyncedAt] = useState<string | null>(null);

  const [simLotQtl, setSimLotQtl] = useState<number>(50);
  const [baseFreightRate, setBaseFreightRate] = useState<number>(15);
  const [roadFactor, setRoadFactor] = useState<number>(1.0);

  const [scanCropName, setScanCropName] = useState<string>("");
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);
  const [scanResult, setScanResult] = useState<ScanResultCard | null>(null);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanning, setScanning] = useState(false);

  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    let cancelled = false;

    const fetchMarketPrices = async () => {
      try {
        const res = await fetch(
          `${API_BASE}/market-prices?district=${encodeURIComponent(selectedDistrictId)}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled && data?.prices) {
          setLivePrices(data.prices);
          setPricesSyncedAt(
            data.updatedAt ||
              new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
          );
        }
      } catch {
        // Keep fallback catalog rates if backend is offline
      }
    };

    fetchMarketPrices();
    const timer = window.setInterval(fetchMarketPrices, PRICES_POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [selectedDistrictId]);

  const catalogWithLivePrices = useMemo(
    () =>
      PRODUCE_CATALOG.map((item) => {
        const live = livePrices[item.id];
        return live ? { ...item, ratePerQtl: live.ratePerQtl } : item;
      }),
    [livePrices]
  );

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        activeProduceBoxRef.current &&
        !activeProduceBoxRef.current.contains(event.target as Node)
      ) {
        setActiveProduceDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const stopSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingMsgId(null);
  }, []);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
      stopSpeech();
    };
  }, [stopCameraStream, stopSpeech]);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  const applySelectedImage = useCallback(
    (file: File) => {
      if (!file.type.startsWith("image/")) return;
      stopCameraStream();
      setUploadedFile(file);
      setUploadedFileName(file.name);
      setUploadedPreviewUrl(URL.createObjectURL(file));
      setScanResult(null);
      setScanError(null);
    },
    [stopCameraStream]
  );

  const startCameraCapture = async () => {
    setCameraError(null);
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setCameraError(t.cameraErrorText);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
    } catch {
      setCameraError(t.cameraErrorText);
    }
  };

  const snapCameraPhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const fileName = `camera-${Date.now()}.jpg`;
        const capturedFile = new File([blob], fileName, {
          type: "image/jpeg",
        });
        applySelectedImage(capturedFile);
      },
      "image/jpeg",
      0.9
    );
  };

  const district = useMemo(
    () =>
      ODISHA_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      ODISHA_DISTRICTS[0],
    [selectedDistrictId]
  );

  const produce = useMemo(
    () => catalogWithLivePrices.find((p) => p.id === selectedProduceId) ?? null,
    [catalogWithLivePrices, selectedProduceId]
  );

  const activeProduceMatches = useMemo(() => {
    const q = activeProduceSearch.trim().toLowerCase();
    if (!q) return catalogWithLivePrices;
    return catalogWithLivePrices.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.nameOr.includes(q) ||
        item.nameHi.includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [activeProduceSearch, catalogWithLivePrices]);

  useEffect(() => {
    let cancelled = false;

    const fetchOpenMeteo = async (
      lat: number,
      lon: number,
      locationLabel: string
    ) => {
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;
        const res = await fetch(url);
        if (!res.ok) return;
        const data = await res.json();
        const cur = data?.current;
        if (!cur || cancelled) return;

        const code = Number(cur.weather_code ?? 0);
        const tempC = Math.round(Number(cur.temperature_2m ?? 21));
        const feelsLikeC = Math.round(
          Number(cur.apparent_temperature ?? tempC)
        );
        const humidity = Math.round(Number(cur.relative_humidity_2m ?? 75));
        const windKmh = Math.round(Number(cur.wind_speed_10m ?? 6));
        const cond: WeatherCondition =
          code >= 51 ? "rain" : code >= 2 ? "cloudy" : "clear";

        setWeather(cond);
        setLiveWeather({
          tempC,
          feelsLikeC,
          humidity,
          windKmh,
          condition: cond,
          spraySafe: cond !== "rain" && windKmh <= 15,
          locationLabel,
          updatedAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        });
      } catch {
        // Retain previous weather reading if offline
      }
    };

    if (
      useGpsLocation &&
      typeof navigator !== "undefined" &&
      "geolocation" in navigator
    ) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = Number(pos.coords.latitude.toFixed(4));
          const lon = Number(pos.coords.longitude.toFixed(4));
          fetchOpenMeteo(lat, lon, `${lat}°N, ${lon}°E`);
        },
        () => {
          setUseGpsLocation(false);
          fetchOpenMeteo(district.lat, district.lon, district.hub);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    } else {
      fetchOpenMeteo(district.lat, district.lon, district.hub);
    }

    return () => {
      cancelled = true;
    };
  }, [district.lat, district.lon, district.hub, useGpsLocation]);

  const loadPooledFarmers = useCallback(async (districtId: string) => {
    try {
      const res = await fetch(
        `${API_BASE}/pool/farmers?district=${encodeURIComponent(districtId)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      const rawList = Array.isArray(data) ? data : data?.farmers;
      if (Array.isArray(rawList) && rawList.length > 0) {
        const mapped: PoolMember[] = rawList.map(
          (row: Record<string, unknown>, idx: number) => ({
            id: String(row.id ?? row.farmer_id ?? `api-${idx}`),
            name: String(row.name ?? row.farmer_name ?? "Farmer"),
            cluster: String(
              row.cluster ?? row.village_block ?? `${districtId} Cluster`
            ),
            distanceKm: Number(row.distanceKm ?? row.distance_km ?? 4.5),
            phone: String(row.phone ?? "94370-00000"),
            weightKg: Number(row.weightKg ?? row.weight_kg ?? 500),
          })
        );
        setMembers(mapped);
      }
    } catch {
      // Keep current members when backend pool list is unavailable
    }
  }, []);

  useEffect(() => {
    loadPooledFarmers(selectedDistrictId);
  }, [selectedDistrictId, loadPooledFarmers]);

  const loadDealersFromApi = useCallback(async (districtId: string) => {
    try {
      const res = await fetch(
        `${API_BASE}/dealers?district=${encodeURIComponent(districtId)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      const rawList = Array.isArray(data)
        ? data
        : data?.dealers ?? data?.buyers ?? [];
      if (!Array.isArray(rawList)) return;

      const mapped: DealerRecord[] = rawList
        .map((row: Record<string, unknown>, idx: number) => ({
          id: String(row.id ?? row.dealer_id ?? `d-${idx}`),
          name: String(
            row.name ?? row.dealer_name ?? row.buyer_name ?? ""
          ).trim(),
          hub: String(row.hub ?? row.market ?? ""),
          phone: String(row.phone ?? ""),
          distanceKm: Number(row.distanceKm ?? row.distance_km ?? 12.0),
        }))
        .filter((d) => d.name.length > 0);

      setLiveDealers(mapped);
      setDealersSyncedAt(
        new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      );
    } catch {
      // Keep fallback buyer from ODISHA_DISTRICTS if offline
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const runSync = async () => {
      if (cancelled) return;
      await loadDealersFromApi(selectedDistrictId);
    };

    runSync();
    const intervalId = window.setInterval(runSync, DEALERS_POLL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [selectedDistrictId, loadDealersFromApi]);

  const activeBuyer = liveDealers[0]?.name || district.buyer;
  const activeBuyerDistance = liveDealers[0]?.distanceKm ?? district.distanceKm;

  const filteredProduce = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogWithLivePrices.filter((item) => {
      const matchesCat =
        categoryFilter === "All" || item.category === categoryFilter;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.nameOr.includes(q) ||
        item.nameHi.includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, categoryFilter, catalogWithLivePrices]);

  const grossRate = produce ? produce.ratePerQtl : 0;
  const soloFreight = produce ? district.soloFreightPerQtl : 0;
  const mandiCess = produce ? Math.round(grossRate * 0.02) : 0;
  const agentCommission = produce ? Math.round(grossRate * 0.06) : 0;
  const weighmentShrinkage = produce ? Math.round(grossRate * 0.025) : 0;
  const apmcNetInHand = produce
    ? Math.max(
        0,
        grossRate -
          soloFreight -
          mandiCess -
          agentCommission -
          weighmentShrinkage
      )
    : 0;

  const pooledFreight = produce ? district.pooledFreightPerQtl : 0;
  const crateGradingFee = produce ? Math.round(grossRate * 0.01) : 0;
  const pooledTrueNrp = produce
    ? Math.max(0, grossRate - pooledFreight - crateGradingFee)
    : 0;
  const perQtlGain = produce ? pooledTrueNrp - apmcNetInHand : 0;

  const totalPoolKg = useMemo(
    () => members.reduce((sum, m) => sum + m.weightKg, 0),
    [members]
  );
  const totalPoolQtl = Math.round(totalPoolKg / 100);
  const fillPercent = Math.min(100, Math.round((totalPoolQtl / 68) * 100));

  const activeFarmerLabel =
    farmerName.trim() || members[0]?.name || "Subash Nayak";

  const farmerLotQtl = Math.max(0.1, (Number(lotKg) || 450) / 100);
  const totalFarmerNet = Math.round(pooledTrueNrp * farmerLotQtl);
  const totalFarmerGain = Math.round(perQtlGain * farmerLotQtl);
  const gainPct =
    produce && apmcNetInHand > 0
      ? ((perQtlGain / apmcNetInHand) * 100).toFixed(1)
      : "0.0";

  const effectiveWeightQtl = useMemo(() => {
    if (lotWeightInput.trim() === "") return 0;
    const parsed = Number(lotWeightInput);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  }, [lotWeightInput]);

  const weightSearchKg = Math.round(effectiveWeightQtl * 100);
  const weightSearchPooledValue = Math.round(pooledTrueNrp * effectiveWeightQtl);
  const weightSearchGain = Math.round(perQtlGain * effectiveWeightQtl);

  const simSoloPerQtl = Math.round(
    (baseFreightRate * 35 * roadFactor) / Math.max(1, simLotQtl)
  );
  const simPooledPerQtl = Math.max(
    18,
    Math.round(simSoloPerQtl * 0.45 + 14 * roadFactor)
  );
  const simSavingsPerQtl = Math.max(0, simSoloPerQtl - simPooledPerQtl);

  const speakTextOnDemand = useCallback(
    (text: string, msgId: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        return;
      }
      if (speakingMsgId === msgId) {
        stopSpeech();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang =
        lang === "hi" ? "hi-IN" : lang === "or" ? "or-IN" : "en-IN";
      utterance.onend = () => setSpeakingMsgId(null);
      utterance.onerror = () => setSpeakingMsgId(null);
      setSpeakingMsgId(msgId);
      window.speechSynthesis.speak(utterance);
    },
    [lang, speakingMsgId, stopSpeech]
  );

  const generateConversationalReply = useCallback(
    (rawQuestion: string, targetLang: LangCode = lang): string => {
      const q = rawQuestion.trim().toLowerCase();
      const firstName = activeFarmerLabel.split(" ")[0];

      if (
        /^(hi|hello|hey|namaskar|namaste|kemiti|kaise)\b/.test(q) ||
        q.includes("how are you")
      ) {
        if (targetLang === "or") {
          return `ନମସ୍କାର ${firstName} ଭାଇ! ମୁଁ ଭଲ ଅଛି। କୁହନ୍ତୁ, ଆଜି ${district.hub} ମଣ୍ଡି ଦର, 50 କ୍ୱିଣ୍ଟାଲ ଟ୍ରକ୍ ପୁଲିଂ କିମ୍ବା ଆପଣଙ୍କ ଫସଲ ବିଷୟରେ କ'ଣ ଜାଣିବାକୁ ଚାହୁଁଛନ୍ତି?`;
        }
        if (targetLang === "hi") {
          return `नमस्कार ${firstName} जी! मैं बिल्कुल ठीक हूं। बताइए, आज ${district.hub} मंडी के भाव, 50 क्विंटल ट्रक पूलिंग या आपकी फसल के बारे में क्या बात करें?`;
        }
        return `Namaskar ${firstName}! Doing great—glad you're here. What's on your mind today? We can check mandi prices in ${district.hub}, see how 50 Qtl truck pooling boosts your profit, or check if today's weather is good for spraying.`;
      }

      const matchedCrop = catalogWithLivePrices.find(
        (item) =>
          q.includes(item.id) ||
          q.includes(item.name.toLowerCase()) ||
          q.includes(item.nameOr) ||
          q.includes(item.nameHi) ||
          (item.id === "okra" && q.includes("bhindi")) ||
          (item.id === "turmeric" && q.includes("haldi"))
      );

      if (matchedCrop) {
        const cropApmc =
          matchedCrop.ratePerQtl -
          district.soloFreightPerQtl -
          Math.round(matchedCrop.ratePerQtl * 0.105);
        const cropPooled =
          matchedCrop.ratePerQtl -
          district.pooledFreightPerQtl -
          Math.round(matchedCrop.ratePerQtl * 0.01);
        const cropGain = cropPooled - cropApmc;

        if (targetLang === "or") {
          return `ଦେଖନ୍ତୁ ${firstName} ଭାଇ, ${district.hub}ରେ ଏବେ ${matchedCrop.nameOr} (${matchedCrop.name}) ₹${matchedCrop.ratePerQtl}/qtl (₹${formatPerKg(matchedCrop.ratePerQtl)}/kg) ଚାଲିଛି। ଯଦି ଆପଣ ସାଧାରଣ ମଣ୍ଡିରେ ବିକିବେ ତେବେ ହାତକୁ ₹${cropApmc}/qtl ଆସିବ, କିନ୍ତୁ କୃଷିସେତୁ ପୁଲିଂରେ ସିଧା ₹${cropPooled}/qtl ପାଇବେ—ଅର୍ଥାତ୍ ପ୍ରତି କ୍ୱିଣ୍ଟାଲରେ ₹${cropGain} ଅଧିକ ଲାଭ!`;
        }
        if (targetLang === "hi") {
          return `देखिए ${firstName} जी, ${district.hub} में अभी ${matchedCrop.nameHi} (${matchedCrop.name}) ₹${matchedCrop.ratePerQtl}/qtl (₹${formatPerKg(matchedCrop.ratePerQtl)}/kg) चल रहा है। अगर आप सामान्य मंडी में बेचेंगे तो हाथ में ₹${cropApmc}/qtl आएंगे, लेकिन कृषिसेतु पूलिंग से सीधे ₹${cropPooled}/qtl मिलेंगे—यानी हर क्विंटल पर ₹${cropGain} ज्यादा मुनाफा!`;
        }
        return `Here's the deal for ${matchedCrop.name} in ${district.hub}: the current rate is ₹${matchedCrop.ratePerQtl}/qtl (₹${formatPerKg(matchedCrop.ratePerQtl)}/kg, ${matchedCrop.demandTrend}). Selling solo at a regular APMC mandi leaves you around ₹${cropApmc}/qtl after cuts, whereas pooling through KrishiSetu puts ₹${cropPooled}/qtl straight in your pocket—that's ₹${cropGain}/qtl extra for you.`;
      }

      if (
        q.includes("weather") ||
        q.includes("spray") ||
        q.includes("rain") ||
        q.includes("wind") ||
        q.includes("humidity") ||
        q.includes("ପାଣିପାଗ") ||
        q.includes("ସ୍ପ୍ରେ") ||
        q.includes("मौसम") ||
        q.includes("छिड़काव")
      ) {
        const temp = liveWeather ? `${liveWeather.tempC}°C` : "22°C";
        const hum = liveWeather ? `${liveWeather.humidity}%` : "78%";
        const wind = liveWeather ? `${liveWeather.windKmh} km/h` : "6 km/h";
        const safe = liveWeather ? liveWeather.spraySafe : weather !== "rain";

        if (targetLang === "or") {
          return `${district.hub}ରେ ଏବେ ତାପମାତ୍ରା ${temp}, ଆର୍ଦ୍ରତା ${hum} ଏବଂ ପବନ ${wind} ଅଛି। ${
            safe
              ? "ପାଣିପାଗ ବହୁତ ଭଲ ଅଛି—ଆପଣ ଆରାମରେ ସକାଳ କିମ୍ବା ସନ୍ଧ୍ୟାରେ ସ୍ପ୍ରେ କରିପାରିବେ।"
              : "ବର୍ଷା କିମ୍ବା ପବନ ଯୋଗୁଁ ଏବେ ସ୍ପ୍ରେ କରନ୍ତୁ ନାହିଁ, ଔଷଧ ଧୋଇ ହୋଇଯାଇପାରେ।"
          }`;
        }
        if (targetLang === "hi") {
          return `${district.hub} में अभी तापमान ${temp}, नमी ${hum} और हवा की रफ्तार ${wind} है। ${
            safe
              ? "मौसम बिल्कुल साफ है—आप सुबह या शाम के समय आराम से छिड़काव कर सकते हैं।"
              : "बारिश या तेज हवा की वजह से अभी छिड़काव न करें, वरना दवाई बह सकती है।"
          }`;
        }
        return `Right now in ${district.hub}, it's ${temp} with ${hum} humidity and a ${wind} breeze. ${
          safe
            ? "You're good to go—conditions are calm and safe for spraying your crops."
            : "I'd hold off on spraying right now since rain or wind could wash it off."
        }`;
      }

      if (
        q.includes("pool") ||
        q.includes("50") ||
        q.includes("truck") ||
        q.includes("cluster") ||
        q.includes("freight") ||
        q.includes("ପୁଲିଂ") ||
        q.includes("ଟ୍ରକ୍") ||
        q.includes("पूलिंग") ||
        q.includes("ट्रक")
      ) {
        if (targetLang === "or") {
          return `ଏହା ବହୁତ ସହଜ! ଆପଣ ଏକା ଛୋଟ ଗାଡ଼ିରେ ମଣ୍ଡି ଗଲେ ₹${district.soloFreightPerQtl}/qtl ଭଡ଼ା ଲାଗେ। କିନ୍ତୁ ପାଖ ଚାଷୀଙ୍କ ସହ ମିଶି 50 Qtl (5,000 kg) ପୂରଣ କଲେ ବଡ଼ ଟ୍ରକ୍ ଭଡ଼ା ମାତ୍ର ₹${district.pooledFreightPerQtl}/qtl ପଡ଼େ ଏବଂ ମଣ୍ଡି କମିଶନ ମଧ୍ୟ ଲାଗେ ନାହିଁ। ଏବେ ${district.hub} ପୁଲରେ ${totalPoolQtl} Qtl ଜମା ହୋଇସାରିଛି!`;
        }
        if (targetLang === "hi") {
          return `यह बहुत आसान है! अगर आप अकेले छोटी गाड़ी से मंडी जाते हैं तो ₹${district.soloFreightPerQtl}/qtl भाड़ा लगता है। लेकिन आसपास के किसानों के साथ मिलकर 50 Qtl (5,000 kg) पूरा करने पर बड़े ट्रक का भाड़ा सिर्फ ₹${district.pooledFreightPerQtl}/qtl रह जाता है और 8% मंडी कटौती भी बच जाती है। अभी ${district.hub} पूल में ${totalPoolQtl} Qtl जमा हो चुका है!`;
        }
        return `It's simple: when you hire transport alone, freight eats up ₹${district.soloFreightPerQtl}/qtl. When farmers around ${district.hub} combine harvests to hit 50 Qtl (5,000 kg), we book a full truck at ₹${district.pooledFreightPerQtl}/qtl and waive the 8% mandi & agent fees. Your cluster is already at ${totalPoolQtl} Qtl (${fillPercent}% unlocked)!`;
      }

      if (
        q.includes("rate") ||
        q.includes("nrp") ||
        q.includes("mandi") ||
        q.includes("price") ||
        q.includes("payout") ||
        q.includes("ଦର") ||
        q.includes("ମୂଲ୍ୟ") ||
        q.includes("भाव") ||
        q.includes("दाम")
      ) {
        const topRates = catalogWithLivePrices
          .slice(0, 4)
          .map(
            (p) => `${p.name} at ₹${p.ratePerQtl}/qtl (₹${formatPerKg(p.ratePerQtl)}/kg)`
          )
          .join(", ");
        if (targetLang === "or") {
          return `${district.hub}ରେ ଆଜିର ତାଜା ଦର ହେଉଛି: ${topRates}। ଆପଣଙ୍କ ଫସଲ ଫାର୍ମଗେଟରୁ ଉଠିବାର ପରଦିନ (T+1) ସିଧା ବ୍ୟାଙ୍କ ଖାତାକୁ ଟଙ୍କା ଆସିଯିବ।`;
        }
        if (targetLang === "hi") {
          return `${district.hub} में आज के ताजा भाव हैं: ${topRates}। आपके खेत से फसल उठने के अगले ही दिन (T+1) सीधा आपके बैंक खाते में भुगतान हो जाता है।`;
        }
        return `In ${district.hub} today, rates are: ${topRates}. Once we pick up from your farmgate, your payment lands directly in your bank account the next day (T+1).`;
      }

      if (
        q.includes("disease") ||
        q.includes("blight") ||
        q.includes("leaf") ||
        q.includes("spot") ||
        q.includes("medicine") ||
        q.includes("fungus") ||
        q.includes("ରୋଗ") ||
        q.includes("ଔଷଧ") ||
        q.includes("रोग") ||
        q.includes("दवा")
      ) {
        if (targetLang === "or") {
          return `ଯଦି ପତ୍ର ବା ଫଳରେ ଦାଗ ଦେଖାଯାଉଛି, ତେବେ 'Plant Disease & Grading Scan' ଟ୍ୟାବକୁ ଯାଇ ଫଟୋ ପକାନ୍ତୁ। ମୁଁ ତୁରନ୍ତ ରୋଗର ନାମ, କାରଣ ଏବଂ ଉପଯୁକ୍ତ ଔଷଧ ବିଷୟରେ କହିଦେବି।`;
        }
        if (targetLang === "hi") {
          return `अगर पत्ती या फल पर धब्बे दिख रहे हैं, तो 'Plant Disease & Grading Scan' टैब में जाकर एक फोटो डाल दें या कैमरे से खींच लें। मैं तुरंत बीमारी, बचाव और सही दवाई बता दूंगा।`;
        }
        return `If you're seeing spots or leaf curl, switch over to the Plant Disease & Grading Scan tab and drop or snap a photo. I'll show you what plant it is, what's causing it, how to stop it from spreading, and what treatment to use.`;
      }

      if (targetLang === "or") {
        return `ମୁଁ ବୁଝିପାରିଲି! ଆପଣ ମୋତେ ଯେକୌଣସି ଫସଲର ଦର (ଯଥା: "ଟମାଟୋ ଦର" ବା "ଧାନ ଦର"), 50 Qtl ପୁଲିଂ କିମ୍ବା ଆଜିର ପାଣିପାଗ ବିଷୟରେ ପଚାରିପାରିବେ।`;
      }
      if (targetLang === "hi") {
        return `जी बिल्कुल! आप मुझसे किसी भी फसल का ताजा भाव (जैसे "प्याज का भाव" या "धान का भाव"), 50 Qtl ट्रक पूलिंग या आज के मौसम के बारे में सीधे पूछ सकते हैं।`;
      }
      return `Got it! Feel free to ask me like you're chatting at the mandi—for example, ask "What is Onion selling for?", "How much do I save with 50 Qtl pooling?", or "Is it safe to spray today?"`;
    },
    [
      activeFarmerLabel,
      catalogWithLivePrices,
      district,
      fillPercent,
      lang,
      liveWeather,
      totalPoolQtl,
      weather,
    ]
  );

  useEffect(() => {
    setAiMessages((prev) => {
      if (prev.length === 0) return prev;
      return prev.map((msg) => {
        if (msg.role === "assistant" && msg.sourceQuery) {
          return {
            ...msg,
            text: generateConversationalReply(msg.sourceQuery, lang),
          };
        }
        return msg;
      });
    });
  }, [lang, generateConversationalReply]);

  const submitAiQuestion = async (questionText: string) => {
    const cleanQ = questionText.trim();
    if (!cleanQ) return;

    const userMsg: AiMessageItem = {
      id: `u-${Date.now()}`,
      role: "user",
      text: cleanQ,
    };
    setAiMessages((prev) => [...prev, userMsg]);
    setAiInput("");
    setAiLoading(true);

    try {
      const res = await fetch(`${API_BASE}/ai-assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanQ,
          district: district.id,
          crop: produce ? produce.name : "",
          lang,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        const replyText = String(data.reply ?? "").trim();
        if (replyText) {
          const msgId = `a-${Date.now()}`;
          setAiMessages((prev) => [
            ...prev,
            {
              id: msgId,
              role: "assistant",
              text: replyText,
              sourceQuery: cleanQ,
            },
          ]);
          if (aiAutoSpeak) {
            speakTextOnDemand(replyText, msgId);
          }
          setAiLoading(false);
          return;
        }
      }
    } catch {
      // Fall back to conversational local assistant when backend is offline
    }

    const conversationalReply = generateConversationalReply(cleanQ, lang);
    const msgId = `a-${Date.now()}`;
    setAiMessages((prev) => [
      ...prev,
      {
        id: msgId,
        role: "assistant",
        text: conversationalReply,
        sourceQuery: cleanQ,
      },
    ]);
    if (aiAutoSpeak) {
      speakTextOnDemand(conversationalReply, msgId);
    }
    setAiLoading(false);
  };

  const startVoiceRecognition = () => {
    if (typeof window === "undefined") return;
    stopSpeech();
    const SpeechRec =
      (
        window as unknown as {
          SpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
        }
      ).SpeechRecognition ||
      (
        window as unknown as {
          webkitSpeechRecognition?: new () => {
            lang: string;
            interimResults: boolean;
            onresult: (e: {
              results: ArrayLike<ArrayLike<{ transcript: string }>>;
            }) => void;
            onerror: () => void;
            onend: () => void;
            start: () => void;
          };
        }
      ).webkitSpeechRecognition;

    if (!SpeechRec) {
      setAiInput(t.aiPrompt1);
      return;
    }

    const recognition = new SpeechRec();
    recognition.lang =
      lang === "hi" ? "hi-IN" : lang === "or" ? "or-IN" : "en-IN";
    recognition.interimResults = false;

    setAiListening(true);
    recognition.onresult = (event) => {
      const spoken = event.results?.[0]?.[0]?.transcript ?? "";
      setAiListening(false);
      if (spoken.trim()) {
        submitAiQuestion(spoken);
      }
    };
    recognition.onerror = () => setAiListening(false);
    recognition.onend = () => setAiListening(false);
    recognition.start();
  };

  const handleAddFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    const weight = Math.max(50, Number(lotKg) || 450);
    const dist = Math.max(0.5, Number(distanceInput) || 4.2);
    const cleanName = farmerName.trim() || "Subash Nayak";
    const cleanVillage =
      villageBlock.trim() || `${district.nameEn.split("•")[0].trim()} Block`;
    const cleanPhone = phoneInput.trim() || "94381-60422";

    const optimisticMember: PoolMember = {
      id: `m-${Date.now()}`,
      name: cleanName,
      cluster: cleanVillage,
      distanceKm: dist,
      phone: cleanPhone,
      weightKg: weight,
    };

    setMembers((prev) => [optimisticMember, ...prev]);
    setFarmerName("");
    setVillageBlock("");
    setPhoneInput("");

    try {
      await fetch(`${API_BASE}/pool/farmers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          district: district.id,
          crop: produce ? produce.name : "Mixed Produce",
          name: cleanName,
          cluster: cleanVillage,
          distance_km: dist,
          phone: cleanPhone,
          weight_kg: weight,
        }),
      });
      await loadPooledFarmers(district.id);
    } catch {
      // Optimistic state already updated
    }
  };

  const handleDeleteFarmer = async (farmerId: string) => {
    setMembers((prev) => prev.filter((m) => m.id !== farmerId));
    try {
      await fetch(`${API_BASE}/pool/farmers/${encodeURIComponent(farmerId)}`, {
        method: "DELETE",
      });
    } catch {
      // Ignore if offline
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;
    applySelectedImage(file);
  };

  const handleDropImage = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    if (!file) return;
    applySelectedImage(file);
  };

  const runDiseaseScan = async () => {
    if (!uploadedFile) return;
    setScanning(true);
    setScanError(null);
    setScanResult(null);

    try {
      const formData = new FormData();
      formData.append("file", uploadedFile);
      if (scanCropName.trim()) {
        formData.append("crop", scanCropName.trim());
      }
      formData.append("district", district.id);
      formData.append("lang", lang);

      const res = await fetch(`${API_BASE}/detect-disease`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errText = await res.text();
        setScanError(
          `Backend error (${res.status}): ${
            errText || "Could not analyze image."
          }`
        );
        return;
      }

      const data = await res.json();

      if (data.is_plant === false) {
        setScanError(String(data.subject || t.notPlantFallback));
        return;
      }

      setScanResult({
        subject: String(data.subject ?? data.picture_of ?? "Uploaded image"),
        disease: String(
          data.disease ?? data.label ?? data.prediction ?? "Unknown"
        ),
        confidence: String(data.confidence ?? "N/A"),
        severity: String(data.severity ?? "Unknown"),
        causesAndSpread: String(
          data.causes ?? data.how_it_causes ?? data.spread ?? "—"
        ),
        preventionSteps: String(
          data.prevention ?? data.how_to_prevent ?? "—"
        ),
        medicines: String(
          data.medicines ?? data.remedy ?? data.treatment ?? "—"
        ),
      });
    } catch {
      setScanError(t.scanBackendError);
    } finally {
      setScanning(false);
    }
  };

  const getDistrictLabel = (d: OdishaDistrictItem) => {
    if (lang === "or") return d.nameOr;
    if (lang === "hi") return d.nameHi;
    return d.nameEn;
  };

  const getProduceLabel = (p: ProduceCatalogItem) => {
    if (lang === "or") return `${p.nameOr} (${p.name})`;
    if (lang === "hi") return `${p.nameHi} (${p.name})`;
    return p.name;
  };

  const getCategoryLabel = (cat: ProduceCatalogItem["category"]) => {
    if (cat === "Vegetable") return t.vegetables;
    if (cat === "Fruit") return t.fruits;
    return t.crops;
  };

  const skyLabel =
    weather === "rain"
      ? t.skyRain
      : weather === "cloudy"
      ? t.skyCloudy
      : t.skyClear;

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-emerald-950 text-slate-900">
      <img
        src="/farm-bg.jpg"
        alt="KrishiSetu farm background"
        style={{
          filter: "none",
          backdropFilter: "none",
          WebkitBackdropFilter: "none",
        }}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover"
      />
      <WeatherSkyAnimation period={period} weather={weather} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-5 sm:px-6">
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-full bg-white/90 px-4 py-2.5 shadow-md backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 font-bold text-white">
              🌱
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                {t.brandTitle}
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-base font-bold text-emerald-700">
                {t.brandSub}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
            {(
              [
                { code: "en", label: "EN" },
                { code: "or", label: "ଓଡ଼ିଆ" },
                { code: "hi", label: "हिन्दी" },
              ] as const
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  stopSpeech();
                  setLang(item.code);
                }}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  lang === item.code
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-slate-700 hover:bg-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <select
            value={selectedDistrictId}
            onChange={(e) => {
              setSelectedDistrictId(e.target.value);
              setUseGpsLocation(false);
            }}
            aria-label="Select Odisha District"
            className="max-w-xs truncate rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-bold text-slate-900 shadow-sm outline-none focus:border-emerald-600"
          >
            {ODISHA_DISTRICTS.map((d) => (
              <option key={d.id} value={d.id}>
                {t.districtPrefix}: {getDistrictLabel(d)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setUseGpsLocation(true)}
            title={
              liveWeather
                ? `${liveWeather.locationLabel} • ${t.feelsLikeLabel} ${liveWeather.feelsLikeC}°C • ${t.humidityLabel} ${liveWeather.humidity}% • ${t.windLabel} ${liveWeather.windKmh} km/h (${liveWeather.updatedAt})`
                : "Click to detect exact GPS weather"
            }
            className="rounded-full border border-amber-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-800 shadow-sm hover:bg-amber-50"
          >
            {weather === "rain" ? "🌧️" : weather === "cloudy" ? "⛅" : "☀️"}{" "}
            {liveWeather ? `${liveWeather.tempC}°C` : "21°C"} • {skyLabel} •{" "}
            {liveWeather
              ? `${t.humidityLabel} ${liveWeather.humidity}% • ${
                  liveWeather.spraySafe ? t.spraySafe : t.sprayCaution
                }`
              : t.spraySafe}{" "}
            ({useGpsLocation ? t.gpsLive : district.hub})
          </button>

          <button
            type="button"
            onClick={() => {
              if (voiceActive) {
                stopSpeech();
              }
              setVoiceActive((v) => !v);
            }}
            className={`rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition ${
              voiceActive
                ? "bg-emerald-700 text-white"
                : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
            }`}
          >
            💬 {voiceActive ? t.voiceActive : t.voiceIdle}
          </button>
        </header>

        {voiceActive && (
          <section className="relative z-50 mt-4 rounded-3xl border border-emerald-200 bg-white/95 p-5 shadow-xl backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-sm text-white">
                  🤖
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-slate-900">
                    {t.aiPanelTitle}
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    {district.hub} •{" "}
                    {produce ? getProduceLabel(produce) : t.selectProduceHint}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setAiAutoSpeak((s) => !s);
                  }}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    aiAutoSpeak
                      ? "border-emerald-600 bg-emerald-50 text-emerald-900"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {aiAutoSpeak ? `🔊 ${t.aiAutoSpeakOn}` : `🔇 ${t.aiAutoSpeakOff}`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setVoiceActive(false);
                  }}
                  aria-label="Close AI Assistant"
                  className="rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="mt-3 max-h-56 space-y-2.5 overflow-y-auto rounded-2xl bg-slate-50 p-3 text-xs">
              <div className="flex items-start justify-between gap-2 rounded-xl bg-emerald-50 p-3 font-medium text-emerald-950">
                <span>{t.aiWelcome}</span>
                <button
                  type="button"
                  onClick={() => speakTextOnDemand(t.aiWelcome, "welcome")}
                  className="shrink-0 rounded-full border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 hover:bg-emerald-100"
                >
                  {speakingMsgId === "welcome"
                    ? `⏹ ${t.aiStopBtn}`
                    : `🔊 ${t.aiListenBtn}`}
                </button>
              </div>

              {aiMessages.map((m) => (
                <div
                  key={m.id}
                  className={`flex items-start justify-between gap-2 rounded-xl p-3 ${
                    m.role === "user"
                      ? "ml-10 bg-slate-900 font-semibold text-white"
                      : "mr-6 bg-white font-medium text-slate-800 shadow-sm"
                  }`}
                >
                  <span className="leading-relaxed">{m.text}</span>
                  {m.role === "assistant" && (
                    <button
                      type="button"
                      onClick={() => speakTextOnDemand(m.text, m.id)}
                      className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
                    >
                      {speakingMsgId === m.id
                        ? `⏹ ${t.aiStopBtn}`
                        : `🔊 ${t.aiListenBtn}`}
                    </button>
                  )}
                </div>
              ))}

              {aiLoading && (
                <div className="mr-8 rounded-xl bg-white p-2.5 text-slate-500 shadow-sm">
                  Thinking...
                </div>
              )}
            </div>

            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {[t.aiPrompt1, t.aiPrompt2, t.aiPrompt3].map((promptText) => (
                <button
                  key={promptText}
                  type="button"
                  onClick={() => submitAiQuestion(promptText)}
                  className="rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                >
                  {promptText}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitAiQuestion(aiInput);
              }}
              className="mt-3 flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={startVoiceRecognition}
                className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                  aiListening
                    ? "bg-rose-600 text-white"
                    : "border border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                }`}
              >
                🎙️ {aiListening ? t.aiMicListening : t.aiMicStart}
              </button>
              <input
                type="text"
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                placeholder={t.aiPanelPlaceholder}
                className="min-w-[200px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-emerald-600 focus:bg-white"
              />
              <button
                type="submit"
                disabled={aiLoading || !aiInput.trim()}
                className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {t.aiSendBtn}
              </button>
            </form>
          </section>
        )}

        <nav className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 p-2 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setActiveTab("pooling");
            }}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "pooling"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            🚜 {t.tabPooling}
          </button>
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setActiveTab("search");
            }}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "search"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            🔍 {t.tabSearch}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("disease")}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition ${
              activeTab === "disease"
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            🍃 {t.tabDisease}
          </button>
        </nav>

        {activeTab === "pooling" && (
          <>
            <section className="relative z-20 mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
                <span className="font-bold text-emerald-800">
                  🛡️ {t.badgeComm}
                </span>
                <span className="text-slate-600">{t.badgeCommSub}</span>
              </div>
              <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
                <span className="font-bold text-amber-700">
                  🚚 {t.badgeTruck}
                </span>
                <span className="text-slate-600">
                  ₹{district.pooledFreightPerQtl}/qtl (vs ₹
                  {district.soloFreightPerQtl}/qtl)
                </span>
              </div>
              <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
                <span className="font-bold text-emerald-800">
                  💵 {t.badgePayout}
                </span>
                <span className="text-slate-600">{t.badgePayoutSub}</span>
              </div>
            </section>

            <section className="relative z-40 mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-3xl bg-white/90 p-5 shadow-md backdrop-blur-md">
                <p className="text-xs font-semibold text-slate-600">
                  {t.netRealization} • {activeFarmerLabel}
                </p>
                <div className="mt-2 flex items-baseline gap-2.5">
                  <span className="text-3xl font-extrabold text-slate-900">
                    ₹{totalFarmerNet.toLocaleString("en-IN")}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                    +₹{totalFarmerGain.toLocaleString("en-IN")} ({gainPct}%)
                  </span>
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  {district.hub} • {farmerLotQtl.toFixed(1)} Qtl {t.lotLabel}
                </p>
              </div>

              <div
                ref={activeProduceBoxRef}
                className="relative z-50 rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-600">
                    {produce
                      ? `${t.activeProduce} • ${getCategoryLabel(
                          produce.category
                        )} (${produce.grade})`
                      : `${t.activeProduce} • ${t.selectProduceHint}`}
                  </p>
                  {produce && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      ₹{produce.ratePerQtl}/qtl • ₹{formatPerKg(produce.ratePerQtl)}/kg
                    </span>
                  )}
                </div>

                <div className="relative mt-3">
                  <input
                    type="text"
                    value={activeProduceSearch}
                    onFocus={() => setActiveProduceDropdownOpen(true)}
                    onChange={(e) => {
                      setActiveProduceSearch(e.target.value);
                      setActiveProduceDropdownOpen(true);
                      if (e.target.value.trim() === "") {
                        setSelectedProduceId("");
                      }
                    }}
                    placeholder={`🔍 ${t.activeProduceSearchPh}`}
                    aria-label={t.activeProduce}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 pr-9 text-sm font-bold text-slate-900 outline-none focus:border-emerald-600 focus:bg-white"
                  />
                  {activeProduceSearch ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveProduceSearch("");
                        setSelectedProduceId("");
                        setActiveProduceDropdownOpen(true);
                      }}
                      aria-label="Clear active produce search"
                      className="absolute inset-y-0 right-2.5 flex items-center text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      ✕
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveProduceDropdownOpen((o) => !o)}
                      aria-label="Browse produce list"
                      className="absolute inset-y-0 right-2.5 flex items-center text-xs font-bold text-slate-500 hover:text-slate-800"
                    >
                      🔍
                    </button>
                  )}
                </div>

                {activeProduceDropdownOpen && (
                  <div className="absolute left-3 right-3 top-[calc(100%-6px)] z-50 max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-2xl">
                    {activeProduceMatches.length === 0 ? (
                      <p className="px-3 py-2.5 text-xs text-slate-500">
                        {t.noProduceMatch}
                      </p>
                    ) : (
                      activeProduceMatches.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setSelectedProduceId(item.id);
                            setActiveProduceSearch(
                              `${getProduceLabel(item)} — ₹${item.ratePerQtl}/qtl (₹${formatPerKg(item.ratePerQtl)}/kg)`
                            );
                            setActiveProduceDropdownOpen(false);
                          }}
                          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition ${
                            item.id === selectedProduceId
                              ? "bg-emerald-50 font-extrabold text-emerald-900"
                              : "font-semibold text-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <span className="truncate">
                            {getProduceLabel(item)}
                          </span>
                          <span className="shrink-0 text-[11px] font-bold text-emerald-700">
                            {getCategoryLabel(item.category)} • ₹{item.ratePerQtl}/qtl (₹{formatPerKg(item.ratePerQtl)}/kg)
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between rounded-3xl bg-white/90 p-5 shadow-md backdrop-blur-md">
                <div>
                  <p className="text-xs font-semibold text-slate-600">
                    {t.clusterPool} • {district.hub}
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-slate-900">
                    {totalPoolQtl} Qtl
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {totalPoolKg.toLocaleString("en-IN")} kg {t.aggregatedLabel}
                  </p>
                </div>
                <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border-4 border-emerald-600 bg-emerald-50 text-center">
                  <span className="text-base font-extrabold text-emerald-900">
                    {fillPercent}%
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-700">
                    {t.volumeLabel}
                  </span>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === "search" && (
          <section className="mt-5 rounded-3xl bg-white/95 p-6 shadow-md backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-extrabold text-slate-900">
                  🔍 {t.searchTitle}
                </h2>
                {pricesSyncedAt && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                    {t.liveMandiSync} • {pricesSyncedAt}
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-emerald-700">
                {t.districtPrefix}: {getDistrictLabel(district)}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-emerald-600 md:col-span-2"
              />
              <select
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(
                    e.target.value as "All" | "Vegetable" | "Fruit" | "Crop"
                  )
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold outline-none focus:border-emerald-600"
              >
                <option value="All">{t.allCategories}</option>
                <option value="Vegetable">{t.vegetables}</option>
                <option value="Fruit">{t.fruits}</option>
                <option value="Crop">{t.crops}</option>
              </select>
              <input
                type="number"
                step="0.1"
                min="0"
                value={lotWeightInput}
                onChange={(e) => setLotWeightInput(e.target.value)}
                placeholder={t.lotWeightQtlPh}
                aria-label={t.lotWeightQtlPh}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-900 outline-none focus:border-emerald-600"
              />
            </div>

            <div className="mt-4 rounded-2xl bg-emerald-50/80 p-4 text-xs">
              <p className="font-extrabold text-emerald-950">
                {t.weightLookupTitle}:{" "}
                {produce ? getProduceLabel(produce) : t.selectProduceHint} (
                {effectiveWeightQtl} Qtl / {weightSearchKg} kg)
              </p>
              <p className="mt-1 text-slate-700">
                {t.estPooledPayout}:{" "}
                <strong className="text-emerald-800">
                  ₹{weightSearchPooledValue.toLocaleString("en-IN")}
                </strong>
                {produce
                  ? ` (₹${pooledTrueNrp}/qtl • ₹${formatPerKg(pooledTrueNrp)}/kg)`
                  : ""}{" "}
                • {t.extraGainVsApmc}:{" "}
                <strong className="text-emerald-800">
                  +₹{weightSearchGain.toLocaleString("en-IN")}
                </strong>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProduce.map((item) => {
                const itemEstValue = Math.round(
                  item.ratePerQtl * effectiveWeightQtl
                );
                const liveMeta = livePrices[item.id];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelectedProduceId(item.id);
                      setActiveProduceSearch(
                        `${getProduceLabel(item)} — ₹${item.ratePerQtl}/qtl (₹${formatPerKg(item.ratePerQtl)}/kg)`
                      );
                      setActiveTab("pooling");
                    }}
                    className={`rounded-2xl border p-4 text-left transition ${
                      item.id === selectedProduceId
                        ? "border-emerald-600 bg-emerald-50/60"
                        : "border-slate-200 bg-white hover:border-emerald-400"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-slate-700">
                        {getCategoryLabel(item.category)}
                      </span>
                      <span className="text-emerald-700">
                        {liveMeta ? "Live" : item.demandTrend}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-extrabold text-slate-900">
                      {getProduceLabel(item)}
                    </p>
                    <p className="mt-1 text-xs font-bold text-emerald-800">
                      ₹{item.ratePerQtl}/qtl • ₹{formatPerKg(item.ratePerQtl)}/kg • {item.grade}
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      {effectiveWeightQtl} Qtl ({weightSearchKg} kg) {t.estValueLabel}:{" "}
                      <strong>₹{itemEstValue.toLocaleString("en-IN")}</strong>
                    </p>
                    {liveMeta?.market && (
                      <p className="mt-1 text-[10px] text-slate-500">
                        📍 {liveMeta.market}
                        {liveMeta.arrivalDate ? ` • ${liveMeta.arrivalDate}` : ""}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "disease" && (
          <section className="mt-5 rounded-3xl bg-white/95 p-6 shadow-md backdrop-blur-md">
            <h2 className="text-base font-extrabold text-slate-900">
              🍃 {t.diseaseTitle}
            </h2>
            <p className="mt-1 text-xs text-slate-600">{t.diseaseDesc}</p>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-3">
                <input
                  type="text"
                  value={scanCropName}
                  onChange={(e) => setScanCropName(e.target.value)}
                  placeholder={t.cropOptionalPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold outline-none focus:border-emerald-600"
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingOver(true);
                  }}
                  onDragLeave={() => setIsDraggingOver(false)}
                  onDrop={handleDropImage}
                  className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${
                    isDraggingOver
                      ? "border-emerald-600 bg-emerald-50"
                      : "border-emerald-400/80 bg-slate-50/90 hover:border-emerald-600 hover:bg-emerald-50/50"
                  }`}
                >
                  <span className="text-2xl">🖼️</span>
                  <p className="mt-1.5 text-xs font-extrabold text-slate-900">
                    {t.dropPictureTitle}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {uploadedFileName || t.dropPictureSub}
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={
                      cameraOpen ? stopCameraStream : startCameraCapture
                    }
                    className="rounded-xl border border-emerald-700 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
                  >
                    📷 {cameraOpen ? t.closeCameraBtn : t.clickPhotoBtn}
                  </button>

                  <button
                    type="button"
                    onClick={runDiseaseScan}
                    disabled={scanning || !uploadedFile}
                    className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {scanning ? t.scanningBtn : t.runScanBtn}
                  </button>
                </div>

                {scanError && (
                  <p className="text-xs font-semibold text-rose-600">
                    {scanError}
                  </p>
                )}

                {cameraError && (
                  <p className="text-xs font-semibold text-rose-600">
                    {cameraError}
                  </p>
                )}

                {cameraOpen && (
                  <div className="space-y-2 rounded-2xl border border-emerald-200 bg-slate-950 p-3">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="h-44 w-full rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={snapCameraPhoto}
                      className="w-full rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                    >
                      📸 {t.capturePhotoBtn}
                    </button>
                  </div>
                )}

                <canvas ref={canvasRef} className="hidden" />
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                {uploadedPreviewUrl ? (
                  <img
                    src={uploadedPreviewUrl}
                    alt={uploadedFileName || "Crop sample"}
                    className="h-44 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
                    {t.noImageText}
                  </div>
                )}

                {scanResult && (
                  <div className="mt-3 space-y-2 rounded-xl bg-white p-3.5 text-xs shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-slate-900">
                        {t.diseaseLabel}: {scanResult.disease}
                      </span>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                        {scanResult.confidence}
                      </span>
                    </div>

                    <p className="font-semibold text-amber-700">
                      {t.severityLabel}: {scanResult.severity}
                    </p>

                    <p className="text-slate-700">
                      <strong className="text-slate-900">
                        {t.pictureOfLabel}:
                      </strong>{" "}
                      {scanResult.subject}
                    </p>

                    <p className="text-slate-700">
                      <strong className="text-slate-900">
                        {t.causesLabel}:
                      </strong>{" "}
                      {scanResult.causesAndSpread}
                    </p>

                    <p className="text-slate-700">
                      <strong className="text-slate-900">
                        {t.preventLabel}:
                      </strong>{" "}
                      {scanResult.preventionSteps}
                    </p>

                    <p className="text-slate-700">
                      <strong className="text-emerald-900">
                        {t.medicinesLabel}:
                      </strong>{" "}
                      {scanResult.medicines}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {activeTab === "pooling" && (
          <section className="relative z-10 mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="hidden lg:col-span-5 lg:block" />

            <div className="space-y-5 lg:col-span-7">
              <div className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    📉 {t.waterfallTitle}
                  </h2>
                  <span className="text-xs text-slate-500">{t.perQuintal}</span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">
                        {t.tradApmc}
                      </span>
                      <span className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                        {t.highCuts}
                      </span>
                    </div>
                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span>{t.grossRate}</span>
                        <span>₹{grossRate}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>{t.soloFreight}</span>
                        <span>-₹{soloFreight}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>{t.mandiCess}</span>
                        <span>-₹{mandiCess}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>{t.agentComm}</span>
                        <span>-₹{agentCommission}</span>
                      </div>
                      <div className="flex justify-between text-rose-600">
                        <span>{t.shrinkage}</span>
                        <span>-₹{weighmentShrinkage}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-slate-200 pt-2 text-sm font-extrabold text-slate-900">
                        <span>{t.netInHand}</span>
                        <span>₹{apmcNetInHand}/qtl</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-2xl border-2 border-emerald-600 bg-emerald-50/60 p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-950">
                        {t.pooledDirect}
                      </span>
                      <span className="rounded-full bg-amber-300 px-2 py-0.5 text-[10px] font-extrabold text-slate-900">
                        +₹{perQtlGain}/qtl
                      </span>
                    </div>
                    <div className="mt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span>{t.instOffer}</span>
                        <span>₹{grossRate}</span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span>{t.sharedFreight}</span>
                        <span>-₹{pooledFreight}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-emerald-700">
                        <span>{t.mandiCessZero}</span>
                        <span>{t.waived}</span>
                      </div>
                      <div className="flex justify-between font-semibold text-emerald-700">
                        <span>{t.middlemanZero}</span>
                        <span>{t.directZero}</span>
                      </div>
                      <div className="flex justify-between text-slate-700">
                        <span>{t.crateFee}</span>
                        <span>-₹{crateGradingFee}</span>
                      </div>
                      <div className="mt-2 flex justify-between border-t border-emerald-200 pt-2 text-sm font-extrabold text-emerald-900">
                        <span>{t.trueNetNrp}</span>
                        <span>₹{pooledTrueNrp}/qtl</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <form
                onSubmit={handleAddFarmer}
                className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md"
              >
                <h2 className="text-sm font-extrabold text-slate-900">
                  🧑‍🌾 {t.joinPoolTitle} (
                  {produce ? getProduceLabel(produce) : t.selectProduceHint})
                </h2>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder={t.farmerNamePh}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-emerald-600"
                  />
                  <input
                    type="text"
                    value={villageBlock}
                    onChange={(e) => setVillageBlock(e.target.value)}
                    placeholder={`${t.villagePh} (${district.hub})`}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-emerald-600"
                  />
                  <input
                    type="number"
                    value={lotKg}
                    onChange={(e) => setLotKg(e.target.value)}
                    placeholder={t.weightPh}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold outline-none focus:border-emerald-600"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={distanceInput}
                    onChange={(e) => setDistanceInput(e.target.value)}
                    placeholder={t.distPh}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold outline-none focus:border-emerald-600"
                  />
                </div>
                <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder={t.phonePh}
                    className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-medium outline-none focus:border-emerald-600"
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-emerald-700 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-800"
                  >
                    {t.poolBtn}
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[11px] font-extrabold tracking-wide text-emerald-700">
                      ✅ {t.bestBuyer}
                    </p>
                    {dealersSyncedAt && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                        {t.liveSyncTag} • {dealersSyncedAt}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-base font-extrabold text-slate-900">
                    {activeBuyer}
                  </p>
                  <p className="text-xs text-slate-500">
                    {t.directBuyerSub} • {activeBuyerDistance} {t.kmAway}
                  </p>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    {t.farmgateTag}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                    {t.noCessTag}
                  </span>
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    👥 {t.clusterFarmers}
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {totalPoolKg.toLocaleString("en-IN")} kg ({totalPoolQtl} Qtl)
                  </span>
                </div>

                <div className="mt-3 divide-y divide-slate-100">
                  {members.map((m) => {
                    const memberGain = Math.round(
                      (m.weightKg / 100) * perQtlGain
                    );
                    return (
                      <div
                        key={m.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-bold text-slate-900">{m.name}</p>
                          <p className="text-slate-500">
                            📍 {m.cluster} • {m.distanceKm} {t.kmAway} • 📞{" "}
                            {m.phone}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="font-extrabold text-slate-900">
                              {m.weightKg} kg
                            </p>
                            <p className="font-bold text-emerald-700">
                              +₹{memberGain.toLocaleString("en-IN")} {t.gainLabel}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteFarmer(m.id)}
                            aria-label={`Remove ${m.name}`}
                            className="rounded-lg px-2 py-1 text-xs font-bold text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-extrabold text-slate-900">
                    📊 {t.simTitle}
                  </h2>
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                    {t.mandiRoute}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{t.harvestLotSize}</span>
                    <span className="text-emerald-800">
                      {simLotQtl} {t.quintals} ({simLotQtl * 100} kg)
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={100}
                    step={5}
                    value={simLotQtl}
                    onChange={(e) => setSimLotQtl(Number(e.target.value))}
                    className="mt-2 w-full accent-emerald-700"
                  />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {[5, 50, 100].map((qtl) => (
                      <button
                        key={qtl}
                        type="button"
                        onClick={() => setSimLotQtl(qtl)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                          simLotQtl === qtl
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {qtl} Qtl
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{t.baseFreightRate}</span>
                    <span className="text-emerald-800">
                      ₹{baseFreightRate}/km
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[15, 25, 40].map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => setBaseFreightRate(rate)}
                        className={`rounded-xl py-2 text-xs font-bold ${
                          baseFreightRate === rate
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        ₹{rate}/km
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold">
                    <span>{t.roadFactorLabel}</span>
                    <span className="text-emerald-800">
                      {roadFactor.toFixed(1)}x
                    </span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {[1.0, 1.3, 1.8].map((factor) => (
                      <button
                        key={factor}
                        type="button"
                        onClick={() => setRoadFactor(factor)}
                        className={`rounded-xl py-2 text-xs font-bold ${
                          roadFactor === factor
                            ? "bg-emerald-700 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {factor.toFixed(1)}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3 text-center">
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">
                      {t.soloFreightCap}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-rose-600">
                      ₹{simSoloPerQtl}/qtl
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">
                      {t.pooledFreightCap}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-emerald-700">
                      ₹{simPooledPerQtl}/qtl
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-500">
                      {t.bulkSavingsCap}
                    </p>
                    <p className="mt-1 text-sm font-extrabold text-emerald-800">
                      +₹{simSavingsPerQtl}/qtl
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
                <h2 className="text-sm font-extrabold text-slate-900">
                  📦 {t.dispatchTitle}
                </h2>
                <div className="mt-3 divide-y divide-slate-100 text-xs">
                  <div className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-bold text-slate-900">
                        Grade A → {activeBuyer}
                      </p>
                      <p className="text-slate-500">2600 kg</p>
                    </div>
                    <span className="font-extrabold text-emerald-700">
                      ₹1,24,800
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <div>
                      <p className="font-bold text-slate-900">
                        Grade B → Odisha State Civil Supplies ({district.hub})
                      </p>
                      <p className="text-slate-500">3000 kg</p>
                    </div>
                    <span className="font-extrabold text-emerald-700">
                      ₹1,02,000
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}