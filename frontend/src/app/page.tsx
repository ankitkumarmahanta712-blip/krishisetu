"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import WeatherSkyAnimation, {
  TimePeriod,
  WeatherCondition,
} from "@/components/WeatherSkyAnimation";

export type LangCode = "en" | "or" | "hi";
export type ActiveTab = "pooling" | "search" | "disease";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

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
  { id: "m1", name: "Prakash Behera", cluster: "Pipili Cluster", distanceKm: 4.2, phone: "94370-11204", weightKg: 2400 },
  { id: "m2", name: "Sujata Mohanty", cluster: "Jatni Cluster", distanceKm: 6.8, phone: "98612-44910", weightKg: 2200 },
  { id: "m3", name: "Ramesh Swain", cluster: "Balianta Cluster", distanceKm: 5.1, phone: "99374-88219", weightKg: 2200 },
];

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
    voiceActive: "Listening...",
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
    clusterPool: "Cluster Pool",
    volumeLabel: "Volume",
    aggregatedLabel: "aggregated",
    lotLabel: "Lot",
    searchTitle: "Search Fruits, Vegetables, Crops & Lot Weight Rates",
    searchPlaceholder: "Search tomato, banana, paddy, haldi...",
    allCategories: "All Categories",
    vegetables: "Vegetables",
    fruits: "Fruits",
    crops: "Field Crops",
    weightLookupTitle: "Weight Lookup",
    estPooledPayout: "Estimated Pooled Payout",
    extraGainVsApmc: "Extra Gain vs APMC",
    diseaseTitle: "Plant Disease & Crop Quality Scanner",
    diseaseDesc: "Upload a crop or leaf photo to scan via /detect-disease for leaf blight, pest stress, or dispatch grade readiness.",
    cropPlaceholder: "Crop name (e.g. Tomato, Brinjal, Paddy)",
    runScanBtn: "Run Disease & Grade Scan",
    scanningBtn: "Analyzing Leaf...",
    noImageText: "No leaf image selected yet",
    severityLabel: "Severity",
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
    farmerNamePh: "Farmer Name (e.g. Prakash Behera)",
    villagePh: "Village / Block",
    weightPh: "Weight in kg (e.g. 450)",
    distPh: "Distance km (e.g. 4.2)",
    phonePh: "Phone (optional)",
    poolBtn: "Pool Lots & Unlock",
    bestBuyer: "BEST MATCHED INSTITUTIONAL BUYER",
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
    voiceActive: "ଶୁଣୁଛି...",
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
    clusterPool: "କ୍ଲଷ୍ଟର ପୁଲ୍",
    volumeLabel: "ପରିମାଣ",
    aggregatedLabel: "ଏକତ୍ରିତ",
    lotLabel: "ଲଟ୍",
    searchTitle: "ଫଳ, ପନିପରିବା, ଫସଲ ଏବଂ ଲଟ୍ ଓଜନ ଦର ଖୋଜନ୍ତୁ",
    searchPlaceholder: "ଟମାଟୋ, କଦଳୀ, ଧାନ, ହଳଦୀ ଖୋଜନ୍ତୁ...",
    allCategories: "ସମସ୍ତ ବର୍ଗ",
    vegetables: "ପନିପରିବା",
    fruits: "ଫଳ",
    crops: "ଶସ୍ୟ ଫସଲ",
    weightLookupTitle: "ଓଜନ ହିସାବ",
    estPooledPayout: "ଆନୁମାନିକ ପୁଲ୍ ପେମେଣ୍ଟ",
    extraGainVsApmc: "APMC ତୁଳନାରେ ଅତିରିକ୍ତ ଲାଭ",
    diseaseTitle: "ଉଦ୍ଭିଦ ରୋଗ ଏବଂ ଫସଲ ଗୁଣବତ୍ତା ସ୍କାନର୍",
    diseaseDesc: "ପତ୍ର ରୋଗ, କୀଟ ଚାପ କିମ୍ବା ଗ୍ରେଡ୍ ଯାଞ୍ଚ କରିବାକୁ ଫସଲ କିମ୍ବା ପତ୍ରର ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ।",
    cropPlaceholder: "ଫସଲର ନାମ (ଯଥା: ଟମାଟୋ, ବାଇଗଣ, ଧାନ)",
    runScanBtn: "ରୋଗ ଏବଂ ଗ୍ରେଡ୍ ସ୍କାନ୍ କରନ୍ତୁ",
    scanningBtn: "ପତ୍ର ବିଶ୍ଳେଷଣ ହେଉଛି...",
    noImageText: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି ପତ୍ର ଫଟୋ ବଛାଯାଇ ନାହିଁ",
    severityLabel: "ତୀବ୍ରତା",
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
    farmerNamePh: "ଚାଷୀଙ୍କ ନାମ (ଯଥା: ପ୍ରକାଶ ବେହେରା)",
    villagePh: "ଗ୍ରାମ / ବ୍ଲକ୍",
    weightPh: "ଓଜନ କି.ଗ୍ରା.ରେ (ଯଥା: 450)",
    distPh: "ଦୂରତା କି.ମି. (ଯଥା: 4.2)",
    phonePh: "ଫୋନ୍ ନମ୍ବର (ବୈକଳ୍ପିକ)",
    poolBtn: "ଲଟ୍ ଯୋଡ଼ନ୍ତୁ ଏବଂ ଅନଲକ୍ କରନ୍ତୁ",
    bestBuyer: "ସର୍ବୋତ୍ତମ ସଂସ୍ଥାଗତ କ୍ରେତା",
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
    voiceActive: "सुन रहा है...",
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
    clusterPool: "क्लस्टर पूल",
    volumeLabel: "मात्रा",
    aggregatedLabel: "एकत्रित",
    lotLabel: "लॉट",
    searchTitle: "फल, सब्जियां, फसलें और लॉट वजन दरें खोजें",
    searchPlaceholder: "टमाटर, केला, धान, हल्दी खोजें...",
    allCategories: "सभी श्रेणियां",
    vegetables: "सब्जियां",
    fruits: "फल",
    crops: "खेत की फसलें",
    weightLookupTitle: "वजन के अनुसार मूल्य",
    estPooledPayout: "अनुमानित पूल भुगतान",
    extraGainVsApmc: "APMC की तुलना में अतिरिक्त लाभ",
    diseaseTitle: "पौध रोग और फसल गुणवत्ता स्कैनर",
    diseaseDesc: "पत्ती झुलसा रोग, कीट तनाव या ग्रेड की जांच के लिए फसल या पत्ती की फोटो अपलोड करें।",
    cropPlaceholder: "फसल का नाम (जैसे: टमाटर, बैंगन, धान)",
    runScanBtn: "रोग और ग्रेड स्कैन करें",
    scanningBtn: "पत्ती की जांच हो रही है...",
    noImageText: "अभी तक कोई पत्ती की फोटो नहीं चुनी गई है",
    severityLabel: "गंभीरता",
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
    farmerNamePh: "किसान का नाम (जैसे: प्रकाश बेहेरा)",
    villagePh: "गांव / ब्लॉक",
    weightPh: "वजन किग्रा में (जैसे: 450)",
    distPh: "दूरी किमी (जैसे: 4.2)",
    phonePh: "फोन नंबर (वैकल्पिक)",
    poolBtn: "लॉट जोड़ें और अनलॉक करें",
    bestBuyer: "सर्वश्रेष्ठ संस्थागत खरीदार",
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

interface ScanResultCard {
  disease: string;
  confidence: string;
  severity: string;
  remedy: string;
}

const FALLBACK_DIAGNOSES: Record<number, ScanResultCard> = {
  0: {
    disease: "Early Blight (Alternaria solani)",
    confidence: "94.2%",
    severity: "Moderate",
    remedy:
      "Prune lower infected leaves, avoid overhead irrigation, and apply Mancozeb 75% WP or Copper Oxychloride per local advisory.",
  },
  1: {
    disease: "Leaf Curl / Whitefly Stress",
    confidence: "91.8%",
    severity: "Moderate",
    remedy:
      "Install yellow sticky traps around field borders and spray Neem oil (1500 ppm) during cool hours.",
  },
  2: {
    disease: "Healthy Crop Foliage — Grade A Ready",
    confidence: "97.5%",
    severity: "Low",
    remedy:
      "Foliage looks vigorous with uniform green chlorophyll; ideal for direct FPO hub grading and dispatch.",
  },
};

const localizeScanText = (text: string, targetLang: LangCode): string => {
  if (targetLang === "en") return text;

  const mapOr: Record<string, string> = {
    "Disease Scan Complete": "ରୋଗ ସ୍କାନ୍ ସମ୍ପୂର୍ଣ୍ଣ ହୋଇଛି",
    "High (Sort Out Infected Fruits Before Crating)":
      "ଅଧିକ (କ୍ରେଟରେ ଭର୍ତ୍ତି କରିବା ପୂର୍ବରୁ ସଂକ୍ରମିତ ଫଳ ଅଲଗା କରନ୍ତୁ)",
    Moderate: "ମଧ୍ୟମ",
    Low: "କମ୍",
    High: "ଅଧିକ",
    "Early Blight (Alternaria solani)": "ଅର୍ଲି ବ୍ଲାଇଟ୍ (ପତ୍ର ଦାଗ ରୋଗ)",
    "Leaf Curl / Whitefly Stress": "ପତ୍ର ମୋଡ଼ା / ଧଳା ମାଛି ଚାପ",
    "Healthy Crop Foliage — Grade A Ready":
      "ସୁସ୍ଥ ଫସଲ ପତ୍ର — ଗ୍ରେଡ୍ A ପାଇଁ ପ୍ରସ୍ତୁତ",
  };

  const mapHi: Record<string, string> = {
    "Disease Scan Complete": "रोग स्कैन पूरा हुआ",
    "High (Sort Out Infected Fruits Before Crating)":
      "अधिक (क्रेट में भरने से पहले संक्रमित फल अलग करें)",
    Moderate: "मध्यम",
    Low: "कम",
    High: "अधिक",
    "Early Blight (Alternaria solani)": "अर्ली ब्लाइट (अगेती झुलसा रोग)",
    "Leaf Curl / Whitefly Stress": "पत्ती मरोड़ / सफेद मक्खी तनाव",
    "Healthy Crop Foliage — Grade A Ready":
      "स्वस्थ फसल पत्तियां — ग्रेड A के लिए तैयार",
  };

  const dictionary = targetLang === "or" ? mapOr : mapHi;
  if (dictionary[text]) return dictionary[text];

  if (targetLang === "or") {
    return text
      .replace(
        /Harvest and discard spotted fruits immediately/gi,
        "ଦାଗ ଥିବା ଫଳ ତୁରନ୍ତ ତୋଳି ଫିଙ୍ଗି ଦିଅନ୍ତୁ"
      )
      .replace(/avoid overhead watering/gi, "ଉପରୁ ପାଣି ସିଞ୍ଚନ ବନ୍ଦ କରନ୍ତୁ")
      .replace(/Mancozeb/gi, "ମ୍ୟାନକୋଜେବ୍")
      .replace(/Copper Oxychloride/gi, "କପର ଅକ୍ସିକ୍ଲୋରାଇଡ୍")
      .replace(/Trichoderma/gi, "ଟ୍ରାଇକୋଡର୍ମା");
  }

  return text
    .replace(
      /Harvest and discard spotted fruits immediately/gi,
      "दाग वाले फलों को तुरंत तोड़कर अलग हटा दें"
    )
    .replace(/avoid overhead watering/gi, "ऊपर से सिंचाई न करें")
    .replace(/Mancozeb/gi, "मैन्कोज़ेब")
    .replace(/Copper Oxychloride/gi, "कॉपर ऑक्सीक्लोराइड")
    .replace(/Trichoderma/gi, "ट्राइकोडर्मा");
};

export default function HomePage() {
  const [lang, setLang] = useState<LangCode>("en");
  const [activeTab, setActiveTab] = useState<ActiveTab>("pooling");
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>("khordha");
  const [selectedProduceId, setSelectedProduceId] = useState<string>("tomato");
  const [weather, setWeather] = useState<WeatherCondition>("clear");
  const [liveWeather, setLiveWeather] = useState<LiveWeatherReport | null>(
    null
  );
  const [useGpsLocation, setUseGpsLocation] = useState<boolean>(true);
  const [period] = useState<TimePeriod>("morning");
  const [voiceActive, setVoiceActive] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "All" | "Vegetable" | "Fruit" | "Crop"
  >("All");
  const [searchWeightKg, setSearchWeightKg] = useState<string>("500");

  const [farmerName, setFarmerName] = useState("");
  const [villageBlock, setVillageBlock] = useState("");
  const [lotKg, setLotKg] = useState("450");
  const [distanceInput, setDistanceInput] = useState("4.2");
  const [phoneInput, setPhoneInput] = useState("");
  const [members, setMembers] = useState<PoolMember[]>(INITIAL_MEMBERS);

  const [simLotQtl, setSimLotQtl] = useState<number>(50);
  const [baseFreightRate, setBaseFreightRate] = useState<number>(15);
  const [roadFactor, setRoadFactor] = useState<number>(1.0);

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | null>(
    null
  );
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [scanCropName, setScanCropName] = useState<string>("Tomato");
  const [scanResult, setScanResult] = useState<ScanResultCard | null>(null);
  const [scanning, setScanning] = useState(false);

  const t = TRANSLATIONS[lang];

  const district = useMemo(
    () =>
      ODISHA_DISTRICTS.find((d) => d.id === selectedDistrictId) ??
      ODISHA_DISTRICTS[0],
    [selectedDistrictId]
  );

  const produce = useMemo(
    () =>
      PRODUCE_CATALOG.find((p) => p.id === selectedProduceId) ??
      PRODUCE_CATALOG[0],
    [selectedProduceId]
  );

  // Fetch exact GPS or selected district weather report via Open-Meteo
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

  const filteredProduce = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCE_CATALOG.filter((item) => {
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
  }, [searchQuery, categoryFilter]);

  const grossRate = produce.ratePerQtl;
  const soloFreight = district.soloFreightPerQtl;
  const mandiCess = Math.round(grossRate * 0.02);
  const agentCommission = Math.round(grossRate * 0.06);
  const weighmentShrinkage = Math.round(grossRate * 0.025);
  const apmcNetInHand =
    grossRate - soloFreight - mandiCess - agentCommission - weighmentShrinkage;

  const pooledFreight = district.pooledFreightPerQtl;
  const crateGradingFee = Math.round(grossRate * 0.01);
  const pooledTrueNrp = grossRate - pooledFreight - crateGradingFee;
  const perQtlGain = pooledTrueNrp - apmcNetInHand;

  const totalPoolKg = useMemo(
    () => members.reduce((sum, m) => sum + m.weightKg, 0),
    [members]
  );
  const totalPoolQtl = Math.round(totalPoolKg / 100);
  const fillPercent = Math.min(100, Math.round((totalPoolQtl / 68) * 100));

  const farmerLotQtl = Math.max(0.1, (Number(lotKg) || 450) / 100);
  const totalFarmerNet = Math.round(pooledTrueNrp * farmerLotQtl);
  const totalFarmerGain = Math.round(perQtlGain * farmerLotQtl);
  const gainPct = ((perQtlGain / Math.max(1, apmcNetInHand)) * 100).toFixed(1);

  const weightSearchQtl = Math.max(0.01, (Number(searchWeightKg) || 100) / 100);
  const weightSearchPooledValue = Math.round(pooledTrueNrp * weightSearchQtl);
  const weightSearchGain = Math.round(perQtlGain * weightSearchQtl);

  const simSoloPerQtl = Math.round(
    (baseFreightRate * 35 * roadFactor) / Math.max(1, simLotQtl)
  );
  const simPooledPerQtl = Math.max(
    18,
    Math.round(simSoloPerQtl * 0.45 + 14 * roadFactor)
  );
  const simSavingsPerQtl = Math.max(0, simSoloPerQtl - simPooledPerQtl);

  const handleAddFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    const weight = Math.max(50, Number(lotKg) || 450);
    const dist = Math.max(0.5, Number(distanceInput) || 4.2);
    const cleanName = farmerName.trim() || "Bikash Pradhan";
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
          crop: produce.name,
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
    setUploadedFile(file);
    setUploadedFileName(file.name);
    setUploadedPreviewUrl(URL.createObjectURL(file));
    setScanResult(null);
  };

  const runDiseaseScan = async () => {
    setScanning(true);
    try {
      const formData = new FormData();
      if (uploadedFile) {
        formData.append("file", uploadedFile);
      }
      formData.append("crop", scanCropName);
      formData.append("district", district.id);
      formData.append("lang", lang);

      const res = await fetch(`${API_BASE}/detect-disease`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setScanResult({
          disease: String(
            data.disease ??
              data.label ??
              data.prediction ??
              "Disease Scan Complete"
          ),
          confidence: String(data.confidence ?? "94.0%"),
          severity: String(data.severity ?? "Moderate"),
          remedy: String(
            data.remedy ??
              data.treatment ??
              data.advice ??
              "Follow KrishiSetu agronomist advisory for your district."
          ),
        });
        setScanning(false);
        return;
      }
    } catch {
      // Fall back below when backend is unreachable
    }

    const lowerName = uploadedFileName.toLowerCase();
    const pickedIdx = lowerName.includes("healthy")
      ? 2
      : lowerName.includes("curl") || lowerName.includes("fly")
      ? 1
      : 0;
    setScanResult(FALLBACK_DIAGNOSES[pickedIdx]);
    setScanning(false);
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
    <div className="relative min-h-screen w-full text-slate-900">
      <WeatherSkyAnimation period={period} weather={weather} />

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-5 sm:px-6">
        {/* Top Navigation Pill */}
        <header className="flex flex-wrap items-center justify-between gap-3 rounded-full bg-white/90 px-4 py-2.5 shadow-md backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 text-white font-bold">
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

          {/* Language Switcher */}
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
                onClick={() => setLang(item.code)}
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

          {/* All 30 Odisha Districts Dropdown */}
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

          {/* Exact Location Live Weather Pill */}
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

          {/* Voice Assistant Button */}
          <button
            type="button"
            onClick={() => setVoiceActive((v) => !v)}
            className={`rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition ${
              voiceActive
                ? "bg-emerald-700 text-white"
                : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
            }`}
          >
            🎙️ {voiceActive ? t.voiceActive : t.voiceIdle}
          </button>
        </header>

        {/* Feature Mode Switcher */}
        <nav className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-white/90 p-2 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setActiveTab("pooling")}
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
            onClick={() => setActiveTab("search")}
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

        {/* Highlight Badges Row */}
        <section className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
            <span className="font-bold text-emerald-800">🛡️ {t.badgeComm}</span>
            <span className="text-slate-600">{t.badgeCommSub}</span>
          </div>
          <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
            <span className="font-bold text-amber-700">🚚 {t.badgeTruck}</span>
            <span className="text-slate-600">
              ₹{pooledFreight}/qtl (vs ₹{soloFreight}/qtl)
            </span>
          </div>
          <div className="flex items-center justify-between rounded-full bg-white/90 px-5 py-2.5 text-xs shadow-sm backdrop-blur-md">
            <span className="font-bold text-emerald-800">
              💵 {t.badgePayout}
            </span>
            <span className="text-slate-600">{t.badgePayoutSub}</span>
          </div>
        </section>

        {/* Top KPI Cards */}
        <section className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-3xl bg-white/90 p-5 shadow-md backdrop-blur-md">
            <p className="text-xs font-semibold text-slate-600">
              {t.netRealization} • Ramesh Kumar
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

          <div className="rounded-3xl bg-white/90 p-5 shadow-md backdrop-blur-md">
            <p className="text-xs font-semibold text-slate-600">
              {t.activeProduce} • {getCategoryLabel(produce.category)} (
              {produce.grade})
            </p>
            <select
              value={selectedProduceId}
              onChange={(e) => setSelectedProduceId(e.target.value)}
              className="mt-3 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-slate-900 outline-none focus:border-emerald-600"
            >
              {PRODUCE_CATALOG.map((item) => (
                <option key={item.id} value={item.id}>
                  {getProduceLabel(item)} — ₹{item.ratePerQtl}/qtl
                </option>
              ))}
            </select>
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

        {/* Crop, Fruit, Vegetable & Weight Search Panel */}
        {activeTab === "search" && (
          <section className="mt-5 rounded-3xl bg-white/95 p-6 shadow-md backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-base font-extrabold text-slate-900">
                🔍 {t.searchTitle}
              </h2>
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
                value={searchWeightKg}
                onChange={(e) => setSearchWeightKg(e.target.value)}
                placeholder={t.weightPh}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold outline-none focus:border-emerald-600"
              />
            </div>

            <div className="mt-4 rounded-2xl bg-emerald-50/80 p-4 text-xs">
              <p className="font-extrabold text-emerald-950">
                {t.weightLookupTitle}: {getProduceLabel(produce)} (
                {Number(searchWeightKg) || 100} kg / {weightSearchQtl.toFixed(2)}{" "}
                Qtl)
              </p>
              <p className="mt-1 text-slate-700">
                {t.estPooledPayout}:{" "}
                <strong className="text-emerald-800">
                  ₹{weightSearchPooledValue.toLocaleString("en-IN")}
                </strong>{" "}
                • {t.extraGainVsApmc}:{" "}
                <strong className="text-emerald-800">
                  +₹{weightSearchGain.toLocaleString("en-IN")}
                </strong>
              </p>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProduce.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSelectedProduceId(item.id);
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
                    <span className="text-emerald-700">{item.demandTrend}</span>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-slate-900">
                    {getProduceLabel(item)}
                  </p>
                  <p className="mt-1 text-xs font-bold text-emerald-800">
                    ₹{item.ratePerQtl}/qtl • {item.grade}
                  </p>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Plant Disease & Vision Grading Scanner Panel */}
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
                  placeholder={t.cropPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold outline-none focus:border-emerald-600"
                />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="block w-full text-xs text-slate-700 file:mr-3 file:rounded-xl file:border-0 file:bg-emerald-700 file:px-4 file:py-2 file:text-xs file:font-bold file:text-white hover:file:bg-emerald-800"
                />
                <button
                  type="button"
                  onClick={runDiseaseScan}
                  disabled={scanning}
                  className="rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-emerald-800 disabled:opacity-60"
                >
                  {scanning ? t.scanningBtn : t.runScanBtn}
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                {uploadedPreviewUrl ? (
                  <img
                    src={uploadedPreviewUrl}
                    alt={uploadedFileName || "Crop sample"}
                    className="h-40 w-full rounded-xl object-cover"
                  />
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
                    {t.noImageText}
                  </div>
                )}

                {scanResult && (
                  <div className="mt-3 rounded-xl bg-white p-3 text-xs shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-extrabold text-slate-900">
                        {localizeScanText(scanResult.disease, lang)}
                      </span>
                      <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-0.5 font-bold text-emerald-800">
                        {scanResult.confidence}
                      </span>
                    </div>
                    <p className="mt-1 font-semibold text-amber-700">
                      {t.severityLabel}:{" "}
                      {localizeScanText(scanResult.severity, lang)}
                    </p>
                    <p className="mt-1 text-slate-600">
                      {localizeScanText(scanResult.remedy, lang)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Main Pooling & Market Dashboard */}
        <section className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="hidden lg:col-span-5 lg:block" />

          <div className="space-y-5 lg:col-span-7">
            {/* NRP Deduction Waterfall */}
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

            {/* Join FPO Cluster Pool Form */}
            <form
              onSubmit={handleAddFarmer}
              className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md"
            >
              <h2 className="text-sm font-extrabold text-slate-900">
                🧑‍🌾 {t.joinPoolTitle} ({getProduceLabel(produce)})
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

            {/* Best Matched Institutional Buyer */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
              <div>
                <p className="text-[11px] font-extrabold tracking-wide text-emerald-700">
                  ✅ {t.bestBuyer}
                </p>
                <p className="mt-1 text-base font-extrabold text-slate-900">
                  {district.buyer}
                </p>
                <p className="text-xs text-slate-500">
                  {t.directBuyerSub} • {district.distanceKm} {t.kmAway}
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

            {/* Cluster Farmers in This Pool */}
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

            {/* Interactive Freight & Diesel Sensitivity Simulator */}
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
                  <span className="text-emerald-800">₹{baseFreightRate}/km</span>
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

            {/* Grade-wise Dispatch Plan */}
            <div className="rounded-3xl bg-white/95 p-5 shadow-md backdrop-blur-md">
              <h2 className="text-sm font-extrabold text-slate-900">
                📦 {t.dispatchTitle}
              </h2>
              <div className="mt-3 divide-y divide-slate-100 text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-bold text-slate-900">
                      Grade A → {district.buyer}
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
      </main>
    </div>
  );
}