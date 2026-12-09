"use client";

import React, { useState, useMemo, useEffect } from "react";

type MainTab = "pooling" | "produce" | "scan";
type Lang = "en" | "or" | "hi";

interface ProduceItem {
  id: string;
  category: "Vegetables" | "Fruits" | "Field Crops";
  name: Record<Lang, string>;
  ratePerQtl: number;
  grade: string;
  trendTag: Record<Lang, string>;
  avgUnitWeightGrams: number;
  mandiFreightPerQtl: number;
  pooledFreightPerQtl: number;
  buyerName: Record<Lang, string>;
  buyerDistanceKm: number;
}

interface DiseaseReport {
  condition: string;
  gradeStatus: string;
  confidence: string;
  symptoms: string[];
  causes: string[];
  prevention: string[];
  treatment: string[];
}

const ODISHA_DISTRICTS: { value: string; label: Record<Lang, string> }[] = [
  {
    value: "Bhubaneswar • Khordha",
    label: {
      en: "Bhubaneswar • Khordha",
      or: "ଭୁବନେଶ୍ୱର • ଖୋର୍ଦ୍ଧା",
      hi: "भुवनेश्वर • खुर्दा",
    },
  },
  { value: "Angul", label: { en: "Angul", or: "ଅନୁଗୁଳ", hi: "अनुगुल" } },
  { value: "Balangir", label: { en: "Balangir", or: "ବଲାଙ୍ଗୀର", hi: "बलांगीर" } },
  { value: "Balasore", label: { en: "Balasore", or: "ବାଲେଶ୍ୱର", hi: "बालासोर" } },
  { value: "Bargarh", label: { en: "Bargarh", or: "ବରଗଡ଼", hi: "बरगढ़" } },
  { value: "Bhadrak", label: { en: "Bhadrak", or: "ଭଦ୍ରକ", hi: "भद्रक" } },
  { value: "Boudh", label: { en: "Boudh", or: "ବୌଦ୍ଧ", hi: "बौद्ध" } },
  { value: "Cuttack", label: { en: "Cuttack", or: "କଟକ", hi: "कटक" } },
  { value: "Deogarh", label: { en: "Deogarh", or: "ଦେବଗଡ଼", hi: "देवगढ़" } },
  { value: "Dhenkanal", label: { en: "Dhenkanal", or: "ଢେଙ୍କାନାଳ", hi: "ढेंकानाल" } },
  { value: "Gajapati", label: { en: "Gajapati", or: "ଗଜପତି", hi: "गजपति" } },
  { value: "Ganjam", label: { en: "Ganjam", or: "ଗଞ୍ଜାମ", hi: "गंजाम" } },
  { value: "Jagatsinghpur", label: { en: "Jagatsinghpur", or: "ଜଗତସିଂହପୁର", hi: "जगतसिंहपुर" } },
  { value: "Jajpur", label: { en: "Jajpur", or: "ଯାଜପୁର", hi: "जाजपुर" } },
  { value: "Jharsuguda", label: { en: "Jharsuguda", or: "ଝାରସୁଗୁଡ଼ା", hi: "झारसुगुड़ा" } },
  { value: "Kalahandi", label: { en: "Kalahandi", or: "କଳାହାଣ୍ଡି", hi: "कालाहांडी" } },
  { value: "Kandhamal", label: { en: "Kandhamal", or: "କନ୍ଧମାଳ", hi: "कंधमाल" } },
  { value: "Kendrapara", label: { en: "Kendrapara", or: "କେନ୍ଦ୍ରାପଡ଼ା", hi: "केंद्रापाड़ा" } },
  { value: "Kendujhar", label: { en: "Kendujhar", or: "କେନ୍ଦୁଝର", hi: "केंदुझर" } },
  { value: "Koraput", label: { en: "Koraput", or: "କୋରାପୁଟ", hi: "कोरापुट" } },
  { value: "Malkangiri", label: { en: "Malkangiri", or: "ମାଲକାନଗିରି", hi: "मालकानगिरी" } },
  { value: "Mayurbhanj", label: { en: "Mayurbhanj", or: "ମୟୂରଭଞ୍ଜ", hi: "मयूरभंज" } },
  { value: "Nabarangpur", label: { en: "Nabarangpur", or: "ନବରଙ୍ଗପୁର", hi: "नबरंगपुर" } },
  { value: "Nayagarh", label: { en: "Nayagarh", or: "ନୟାଗଡ଼", hi: "नयागढ़" } },
  { value: "Nuapada", label: { en: "Nuapada", or: "ନୂଆପଡ଼ା", hi: "नुआपाड़ा" } },
  { value: "Puri", label: { en: "Puri", or: "ପୁରୀ", hi: "पुरी" } },
  { value: "Rayagada", label: { en: "Rayagada", or: "ରାୟଗଡ଼ା", hi: "रायगढ़ा" } },
  { value: "Sambalpur", label: { en: "Sambalpur", or: "ସମ୍ବଲପୁର", hi: "संबलपुर" } },
  { value: "Subarnapur", label: { en: "Subarnapur", or: "ସୁବର୍ଣ୍ଣପୁର", hi: "सुवर्णपुर" } },
  { value: "Sundargarh", label: { en: "Sundargarh", or: "ସୁନ୍ଦରଗଡ଼", hi: "सुंदरगढ़" } },
];

const CATEGORY_LABELS: Record<"Vegetables" | "Fruits" | "Field Crops", Record<Lang, string>> = {
  Vegetables: { en: "Vegetables", or: "ପନିପରିବା", hi: "सब्जियां" },
  Fruits: { en: "Fruits", or: "ଫଳ", hi: "फल" },
  "Field Crops": { en: "Field Crops", or: "କ୍ଷେତ ଫସଲ", hi: "मैदानी फसलें" },
};

const UI_TEXT: Record<
  Lang,
  {
    districtPrefix: string;
    tabPooling: string;
    tabProduce: string;
    tabScan: string;
    netRealization: string;
    savedLabel: string;
    hubLabel: string;
    lotLabel: string;
    activeProduce: string;
    clusterPool: string;
    aggregatedLabel: string;
    volumeLabel: string;
    waterfallTitle: string;
    perQuintal: string;
    traditionalMandi: string;
    highCuts: string;
    grossRate: string;
    soloFreight: string;
    mandiCess2: string;
    agentComm6: string;
    weighmentShrinkage: string;
    netInHand: string;
    pooledDirect: string;
    perQtlGain: string;
    institutionalOffer: string;
    sharedFreight: string;
    mandiCess: string;
    waivedZero: string;
    middlemanComm: string;
    directZero: string;
    crateGradingFee: string;
    trueNetNrp: string;
    joinPoolTitle: string;
    farmerNamePlaceholder: string;
    villagePlaceholder: string;
    qtyPlaceholder: string;
    phonePlaceholder: string;
    poolLotsBtn: string;
    matchedBuyerTag: string;
    directBuyerPrefix: string;
    kmAway: string;
    farmgatePickup: string;
    noMandiCess: string;
    clusterFarmersTitle: string;
    produceSearchTitle: string;
    produceSearchSub: string;
    allFilter: string;
    searchPlaceholder: string;
    lotWeightLabel: string;
    estValueLabel: string;
    estCountLabel: string;
    bulkGrain: string;
    scanTitle: string;
    scanSub: string;
    uploadPrompt: string;
    symptomsHeading: string;
    causesHeading: string;
    preventionHeading: string;
    treatmentHeading: string;
  }
> = {
  en: {
    districtPrefix: "District",
    tabPooling: "FPO Cluster Pooling & NRP",
    tabProduce: "Fruit, Veg, Crop & Weight Search",
    tabScan: "Plant Disease & Grading Scan",
    netRealization: "Net Realization",
    savedLabel: "saved",
    hubLabel: "Hub",
    lotLabel: "Qtl Lot",
    activeProduce: "Active Produce",
    clusterPool: "Cluster Pool",
    aggregatedLabel: "kg aggregated",
    volumeLabel: "Volume",
    waterfallTitle: "Net Realized Price (NRP) Deduction Waterfall",
    perQuintal: "Per Quintal (100 kg)",
    traditionalMandi: "Traditional APMC Mandi",
    highCuts: "High Cuts",
    grossRate: "Headline Gross Rate",
    soloFreight: "Solo Freight",
    mandiCess2: "Mandi Cess (2%)",
    agentComm6: "Agent Commission (6%)",
    weighmentShrinkage: "Weighment / Shrinkage",
    netInHand: "Net In-Hand",
    pooledDirect: "KrishiSetu Pooled Direct",
    perQtlGain: "/qtl",
    institutionalOffer: "Institutional Offer",
    sharedFreight: "Shared Cluster Freight",
    mandiCess: "Mandi Cess",
    waivedZero: "₹0 (Waived)",
    middlemanComm: "Middleman Commission",
    directZero: "₹0 (Direct)",
    crateGradingFee: "Crate & Grading Fee (1%)",
    trueNetNrp: "True Net NRP",
    joinPoolTitle: "Join FPO Cluster Pool",
    farmerNamePlaceholder: "Farmer Name (e.g. Prakash Behera)",
    villagePlaceholder: "Village / Block",
    qtyPlaceholder: "Quantity in Quintals (e.g. 4.2)",
    phonePlaceholder: "Phone (optional)",
    poolLotsBtn: "Pool Lots & Unlock",
    matchedBuyerTag: "Best Matched Institutional Buyer",
    directBuyerPrefix: "Direct Institutional Buyer",
    kmAway: "km away",
    farmgatePickup: "Farmgate Pickup",
    noMandiCess: "No Mandi Cess",
    clusterFarmersTitle: "Cluster Farmers in This Pool",
    produceSearchTitle: "Fruit, Veg, Crop & Weight Search",
    produceSearchSub: "Compare mandi rates, grades, and estimated piece counts across Odisha crops",
    allFilter: "All",
    searchPlaceholder: "Search onion, banana, mango, paddy, turmeric...",
    lotWeightLabel: "Lot Weight (Qtl):",
    estValueLabel: "Est. Value:",
    estCountLabel: "Est. Count",
    bulkGrain: "Bulk Grain",
    scanTitle: "Plant Disease & Crop Grading Scan",
    scanSub: "Upload a leaf, fruit, or vegetable image for instant AI grading and disease check",
    uploadPrompt: "Click to upload crop or leaf photo",
    symptomsHeading: "Symptoms",
    causesHeading: "Likely Causes",
    preventionHeading: "Prevention",
    treatmentHeading: "Treatment & Action",
  },
  or: {
    districtPrefix: "ଜିଲ୍ଲା",
    tabPooling: "FPO କ୍ଲଷ୍ଟର ପୁଲିଂ ଏବଂ NRP",
    tabProduce: "ଫଳ, ପରିବା, ଫସଲ ଏବଂ ଓଜନ ସନ୍ଧାନ",
    tabScan: "ଉଦ୍ଭିଦ ରୋଗ ଏବଂ ଗ୍ରେଡିଂ ସ୍କାନ",
    netRealization: "ନିଟ୍ ଆୟ",
    savedLabel: "ସଞ୍ଚୟ",
    hubLabel: "ହବ୍",
    lotLabel: "କ୍ୱିଣ୍ଟାଲ ଲଟ୍",
    activeProduce: "ସକ୍ରିୟ ଫସଲ",
    clusterPool: "କ୍ଲଷ୍ଟର ପୁଲ୍",
    aggregatedLabel: "କେଜି ସଂଗୃହିତ",
    volumeLabel: "ପରିମାଣ",
    waterfallTitle: "ନିଟ୍ ରିଆଲାଇଜଡ୍ ପ୍ରାଇସ୍ (NRP) କାଟ୍ ବିବରଣୀ",
    perQuintal: "ପ୍ରତି କ୍ୱିଣ୍ଟାଲ (୧୦୦ କେଜି)",
    traditionalMandi: "ପାରମ୍ପରିକ APMC ମଣ୍ଡି",
    highCuts: "ଅଧିକ କାଟ୍",
    grossRate: "ମୋଟ ଦର",
    soloFreight: "ଏକୁଟିଆ ପରିବହନ ଭଡ଼ା",
    mandiCess2: "ମଣ୍ଡି ସେସ୍ (୨%)",
    agentComm6: "ଏଜେଣ୍ଟ କମିଶନ (୬%)",
    weighmentShrinkage: "ଓଜନ / ଶୁଖିବା କାଟ୍",
    netInHand: "ହାତକୁ ନିଟ୍ ଟଙ୍କା",
    pooledDirect: "କୃଷିସେତୁ ସିଧା ପୁଲ୍",
    perQtlGain: "/କ୍ୱିଣ୍ଟାଲ",
    institutionalOffer: "ପ୍ରତିଷ୍ଠାନିକ ଦର",
    sharedFreight: "ସହଭାଗୀ କ୍ଲଷ୍ଟର ଭଡ଼ା",
    mandiCess: "ମଣ୍ଡି ସେସ୍",
    waivedZero: "₹୦ (ଛାଡ଼)",
    middlemanComm: "ଦଲାଲ କମିଶନ",
    directZero: "₹୦ (ସିଧା)",
    crateGradingFee: "କ୍ରେଟ୍ ଏବଂ ଗ୍ରେଡିଂ ଶୁଳ୍କ (୧%)",
    trueNetNrp: "ପ୍ରକୃତ ନିଟ୍ NRP",
    joinPoolTitle: "FPO କ୍ଲଷ୍ଟର ପୁଲ୍‌ରେ ଯୋଗ ଦିଅନ୍ତୁ",
    farmerNamePlaceholder: "ଚାଷୀଙ୍କ ନାମ (ଉଦା. ପ୍ରକାଶ ବେହେରା)",
    villagePlaceholder: "ଗାଁ / ବ୍ଲକ୍",
    qtyPlaceholder: "ପରିମାଣ କ୍ୱିଣ୍ଟାଲରେ (ଉଦା. ୪.୨)",
    phonePlaceholder: "ଫୋନ୍ (ଇଚ୍ଛାଧୀନ)",
    poolLotsBtn: "ଲଟ୍ ପୁଲ୍ କରନ୍ତୁ ଏବଂ ଅନଲକ୍ କରନ୍ତୁ",
    matchedBuyerTag: "ସର୍ବୋତ୍ତମ ପ୍ରତିଷ୍ଠାନିକ କ୍ରେତା",
    directBuyerPrefix: "ସିଧା ପ୍ରତିଷ୍ଠାନିକ କ୍ରେତା",
    kmAway: "କିମି ଦୂରରେ",
    farmgatePickup: "କ୍ଷେତରୁ ପିକ୍‌ଅପ୍",
    noMandiCess: "ମଣ୍ଡି ସେସ୍ ନାହିଁ",
    clusterFarmersTitle: "ଏହି ପୁଲ୍‌ରେ ଥିବା କ୍ଲଷ୍ଟର ଚାଷୀ",
    produceSearchTitle: "ଫଳ, ପରିବା, ଫସଲ ଏବଂ ଓଜନ ସନ୍ଧାନ",
    produceSearchSub: "ଓଡ଼ିଶାର ଫସଲଗୁଡ଼ିକର ମଣ୍ଡି ଦର, ଗ୍ରେଡ୍ ଏବଂ ଆନୁମାନିକ ସଂଖ୍ୟା ତୁଳନା କରନ୍ତୁ",
    allFilter: "ସବୁ",
    searchPlaceholder: "ପିଆଜ, କଦଳୀ, ଆମ୍ବ, ଧାନ, ହଳଦୀ ଖୋଜନ୍ତୁ...",
    lotWeightLabel: "ଲଟ୍ ଓଜନ (କ୍ୱିଣ୍ଟାଲ):",
    estValueLabel: "ଆନୁମାନିକ ମୂଲ୍ୟ:",
    estCountLabel: "ଆନୁମାନିକ ସଂଖ୍ୟା",
    bulkGrain: "ବଲ୍କ ଶସ୍ୟ",
    scanTitle: "ଉଦ୍ଭିଦ ରୋଗ ଏବଂ ଫସଲ ଗ୍ରେଡିଂ ସ୍କାନ",
    scanSub: "AI ଗ୍ରେଡିଂ ଏବଂ ରୋଗ ଯାଞ୍ଚ ପାଇଁ ପତ୍ର, ଫଳ କିମ୍ବା ପରିବା ଫଟୋ ଅପଲୋଡ୍ କରନ୍ତୁ",
    uploadPrompt: "ଫସଲ କିମ୍ବା ପତ୍ର ଫଟୋ ଅପଲୋଡ୍ କରିବାକୁ କ୍ଲିକ୍ କରନ୍ତୁ",
    symptomsHeading: "ଲକ୍ଷଣ (Symptoms)",
    causesHeading: "ସମ୍ଭାବ୍ୟ କାରଣ (Causes)",
    preventionHeading: "ପ୍ରତିରୋଧ (Prevention)",
    treatmentHeading: "ଚିକିତ୍ସା ଏବଂ ପଦକ୍ଷେପ (Treatment)",
  },
  hi: {
    districtPrefix: "जिला",
    tabPooling: "FPO क्लस्टर पूलिंग और NRP",
    tabProduce: "फल, सब्जी, फसल और वजन खोज",
    tabScan: "पौधा रोग और ग्रेडिंग स्कैन",
    netRealization: "शुद्ध प्राप्ति",
    savedLabel: "बचत",
    hubLabel: "हब",
    lotLabel: "क्विंटल लॉट",
    activeProduce: "सक्रिय फसल",
    clusterPool: "क्लस्टर पूल",
    aggregatedLabel: "किलो एकत्रित",
    volumeLabel: "मात्रा",
    waterfallTitle: "नेट रियलाइज़्ड प्राइस (NRP) कटौती विवरण",
    perQuintal: "प्रति क्विंटल (100 किग्रा)",
    traditionalMandi: "पारंपरिक APMC मंडी",
    highCuts: "अधिक कटौती",
    grossRate: "कुल दर",
    soloFreight: "अकेला मालभाड़ा",
    mandiCess2: "मंडी सेस (2%)",
    agentComm6: "एजेंट कमीशन (6%)",
    weighmentShrinkage: "तौल / वजन घटाव",
    netInHand: "हाथ में शुद्ध राशि",
    pooledDirect: "कृषिसेतु सीधा पूल",
    perQtlGain: "/क्विंटल",
    institutionalOffer: "संस्थागत भाव",
    sharedFreight: "साझा क्लस्टर भाड़ा",
    mandiCess: "मंडी सेस",
    waivedZero: "₹0 (माफ)",
    middlemanComm: "बिचौलिया कमीशन",
    directZero: "₹0 (सीधा)",
    crateGradingFee: "क्रेट और ग्रेडिंग शुल्क (1%)",
    trueNetNrp: "वास्तविक शुद्ध NRP",
    joinPoolTitle: "FPO क्लस्टर पूल से जुड़ें",
    farmerNamePlaceholder: "किसान का नाम (जैसे प्रकाश बेहरा)",
    villagePlaceholder: "गांव / ब्लॉक",
    qtyPlaceholder: "मात्रा क्विंटल में (जैसे 4.2)",
    phonePlaceholder: "फ़ोन (वैकल्पिक)",
    poolLotsBtn: "लॉट पूल करें और अनलॉक करें",
    matchedBuyerTag: "सर्वश्रेष्ठ संस्थागत खरीदार",
    directBuyerPrefix: "सीधा संस्थागत खरीदार",
    kmAway: "किमी दूर",
    farmgatePickup: "खेत से पिकअप",
    noMandiCess: "मंडी सेस नहीं",
    clusterFarmersTitle: "इस पूल के क्लस्टर किसान",
    produceSearchTitle: "फल, सब्जी, फसल और वजन खोज",
    produceSearchSub: "ओडिशा की फसलों के मंडी भाव, ग्रेड और अनुमानित संख्या देखें",
    allFilter: "सभी",
    searchPlaceholder: "प्याज, केला, आम, धान, हल्दी खोजें...",
    lotWeightLabel: "लॉट वजन (क्विंटल):",
    estValueLabel: "अनुमानित मूल्य:",
    estCountLabel: "अनुमानित संख्या",
    bulkGrain: "थोक अनाज",
    scanTitle: "पौधा रोग और फसल ग्रेडिंग स्कैन",
    scanSub: "AI ग्रेडिंग और रोग जांच के लिए पत्ती, फल या सब्जी की फोटो अपलोड करें",
    uploadPrompt: "फसल या पत्ती की फोटो अपलोड करने के लिए क्लिक करें",
    symptomsHeading: "लक्षण (Symptoms)",
    causesHeading: "संभावित कारण (Causes)",
    preventionHeading: "रोकथाम (Prevention)",
    treatmentHeading: "उपचार और उपाय (Treatment)",
  },
};

const PRODUCE_CATALOG: ProduceItem[] = [
  {
    id: "tomato-hybrid",
    category: "Vegetables",
    name: { en: "Tomato Hybrid", or: "ହାଇବ୍ରିଡ୍ ଟମାଟୋ", hi: "हाइब्रिड टमाटर" },
    ratePerQtl: 820,
    grade: "Grade A",
    trendTag: { en: "+8% Active", or: "+୮% ସକ୍ରିୟ", hi: "+8% सक्रिय" },
    avgUnitWeightGrams: 95,
    mandiFreightPerQtl: 125,
    pooledFreightPerQtl: 55,
    buyerName: {
      en: "Reliance Fresh / FPO Hub (Bhubaneswar)",
      or: "ରିଲାଏନ୍ସ ଫ୍ରେସ୍ / FPO ହବ୍ (ଭୁବନେଶ୍ୱର)",
      hi: "रिलायंस फ्रेश / FPO हब (भुवनेश्वर)",
    },
    buyerDistanceKm: 12.4,
  },
  {
    id: "red-onion",
    category: "Vegetables",
    name: { en: "Red Onion", or: "ନାଲି ପିଆଜ", hi: "लाल प्याज" },
    ratePerQtl: 1380,
    grade: "Grade B",
    trendTag: { en: "+6% Stable", or: "+୬% ସ୍ଥିର", hi: "+6% स्थिर" },
    avgUnitWeightGrams: 85,
    mandiFreightPerQtl: 130,
    pooledFreightPerQtl: 60,
    buyerName: {
      en: "Odisha State Civil Supplies Hub",
      or: "ଓଡ଼ିଶା ରାଜ୍ୟ ଯୋଗାଣ ହବ୍",
      hi: "ओडिशा राज्य नागरिक आपूर्ति हब",
    },
    buyerDistanceKm: 15.0,
  },
  {
    id: "banana",
    category: "Fruits",
    name: { en: "Cavendish & Sabri Banana", or: "କ୍ୟାଭେଣ୍ଡିସ୍ ଓ ସବରୀ କଦଳୀ", hi: "कैवेंडिश और सबरी केला" },
    ratePerQtl: 1450,
    grade: "Grade A",
    trendTag: { en: "+11% High", or: "+୧୧% ଉଚ୍ଚ", hi: "+11% उच्च" },
    avgUnitWeightGrams: 135,
    mandiFreightPerQtl: 140,
    pooledFreightPerQtl: 65,
    buyerName: {
      en: "Mother Dairy Safal Collection Center",
      or: "ମଦର ଡାଏରୀ ସଫଳ ସଂଗ୍ରହ କେନ୍ଦ୍ର",
      hi: "मदर डेयरी सफल संग्रह केंद्र",
    },
    buyerDistanceKm: 18.2,
  },
  {
    id: "mango",
    category: "Fruits",
    name: { en: "Banganapalli & Amrapali Mango", or: "ବଙ୍ଗନପଲ୍ଲୀ ଓ ଆମ୍ରପାଳୀ ଆମ୍ବ", hi: "बंगनपल्ली और आम्रपाली आम" },
    ratePerQtl: 2600,
    grade: "Grade A",
    trendTag: { en: "+18% Peak", or: "+୧୮% ଶୀର୍ଷ", hi: "+18% चरम" },
    avgUnitWeightGrams: 280,
    mandiFreightPerQtl: 160,
    pooledFreightPerQtl: 75,
    buyerName: {
      en: "APEDA Export Packhouse (Khordha)",
      or: "APEDA ରପ୍ତାନି ପ୍ୟାକ୍‌ହାଉସ୍ (ଖୋର୍ଦ୍ଧା)",
      hi: "APEDA निर्यात पैकहाउस (खुर्दा)",
    },
    buyerDistanceKm: 21.5,
  },
  {
    id: "papaya",
    category: "Fruits",
    name: { en: "Red Lady Papaya", or: "ରେଡ୍ ଲେଡି ଅମୃତଭଣ୍ଡା", hi: "रेड लेडी पपीता" },
    ratePerQtl: 1180,
    grade: "Grade A",
    trendTag: { en: "+9% Steady", or: "+୯% ସ୍ଥିର", hi: "+9% स्थिर" },
    avgUnitWeightGrams: 1150,
    mandiFreightPerQtl: 135,
    pooledFreightPerQtl: 60,
    buyerName: {
      en: "Reliance Fresh / FPO Hub (Bhubaneswar)",
      or: "ରିଲାଏନ୍ସ ଫ୍ରେସ୍ / FPO ହବ୍ (ଭୁବନେଶ୍ୱର)",
      hi: "रिलायंस फ्रेश / FPO हब (भुवनेश्वर)",
    },
    buyerDistanceKm: 12.4,
  },
  {
    id: "paddy",
    category: "Field Crops",
    name: { en: "Swarna Paddy", or: "ସ୍ୱର୍ଣ୍ଣ ଧାନ", hi: "स्वर्णा धान" },
    ratePerQtl: 2183,
    grade: "Grade A",
    trendTag: { en: "MSP Assured", or: "MSP ନିଶ୍ଚିତ", hi: "MSP सुनिश्चित" },
    avgUnitWeightGrams: 0.025,
    mandiFreightPerQtl: 110,
    pooledFreightPerQtl: 45,
    buyerName: {
      en: "PACS / TDCCOL Procurement Mandi",
      or: "PACS / TDCCOL ସଂଗ୍ରହ ମଣ୍ଡି",
      hi: "PACS / TDCCOL खरीद मंडी",
    },
    buyerDistanceKm: 8.6,
  },
  {
    id: "maize",
    category: "Field Crops",
    name: { en: "Yellow Maize", or: "ହଳଦିଆ ମକା", hi: "पीली मक्का" },
    ratePerQtl: 1920,
    grade: "Grade A",
    trendTag: { en: "+10% Feed Demand", or: "+୧୦% ଚାହିଦା", hi: "+10% मांग" },
    avgUnitWeightGrams: 0.32,
    mandiFreightPerQtl: 115,
    pooledFreightPerQtl: 50,
    buyerName: {
      en: "Odisha Poultry & Feed Mill Cluster",
      or: "ଓଡ଼ିଶା ପୋଲ୍ଟ୍ରି ଓ ଫିଡ୍ ମିଲ୍ କ୍ଲଷ୍ଟର",
      hi: "ओडिशा पोल्ट्री और फीड मिल क्लस्टर",
    },
    buyerDistanceKm: 19.0,
  },
  {
    id: "turmeric",
    category: "Field Crops",
    name: { en: "Kandhamal Haldi (Turmeric)", or: "କନ୍ଧମାଳ ହଳଦୀ", hi: "कंधमाल हल्दी" },
    ratePerQtl: 7800,
    grade: "Grade A",
    trendTag: { en: "+14% GI Demand", or: "+୧୪% GI ଚାହିଦା", hi: "+14% GI मांग" },
    avgUnitWeightGrams: 42,
    mandiFreightPerQtl: 180,
    pooledFreightPerQtl: 80,
    buyerName: {
      en: "KASAM Organic Spice Hub",
      or: "KASAM ଜୈବିକ ମସଲା ହବ୍",
      hi: "KASAM जैविक मसाला हब",
    },
    buyerDistanceKm: 24.0,
  },
];

function buildDiseaseReport(produceName: string, lang: Lang): DiseaseReport {
  if (lang === "or") {
    return {
      condition: `${produceName} — ଫଳ ଦାଗ / ଆନ୍ଥ୍ରାକ୍ନୋଜ୍ ବା ଅର୍ଲି ବ୍ଲାଇଟ୍ ଲକ୍ଷଣ`,
      gradeStatus: "Grade B (ସର୍ଟିଂ ଆବଶ୍ୟକ)",
      confidence: "94.2%",
      symptoms: [
        "ଫଳର ଚୋପାରେ ଗୋଲାକାର ବା ଦବିଯାଇଥିବା ବାଦାମୀ/କଳା ଦାଗ",
        "ପାଚିଲା ବା ନରମ ଫଳରେ ଦାଗ ବଢ଼ିବା ସହିତ ରଙ୍ଗ ପରିବର୍ତ୍ତନ",
        "ପତ୍ର ବା ଡାଳରେ ଦାଗ ଥିଲେ ଶୀଘ୍ର ଶୁଖିବା ବା ଝଡ଼ିବାର ସମ୍ଭାବନା",
      ],
      causes: [
        "ଅଧିକ ଆର୍ଦ୍ରତା ଓ ଗରମ ପାଗରେ ଫଙ୍ଗସ୍ କିମ୍ବା ବ୍ୟାକ୍ଟେରିଆ ସଂକ୍ରମଣ",
        "ଉପରୁ ପାଣି ସିଞ୍ଚନ (overhead watering) ବା ବର୍ଷା ଛାଟରୁ ବିସ୍ତାର",
        "ପୁରୁଣା ଫସଲ ଅବଶେଷ ବା ଅସୁରକ୍ଷିତ ମଞ୍ଜି/ଚାରା",
      ],
      prevention: [
        "ଡ୍ରିପ୍ ଜଳସେଚନ ବ୍ୟବହାର କରନ୍ତୁ ଏବଂ ପତ୍ରକୁ ଶୁଖିଲା ରଖନ୍ତୁ",
        "ଗଛ ମଧ୍ୟରେ ବାୟୁ ଚଳାଚଳ ପାଇଁ ତଳର ରୋଗାକ୍ରାନ୍ତ ପତ୍ର ଓ ଫଳ ଅଲଗା କରନ୍ତୁ",
        "ପରବର୍ତ୍ତୀ ଋତୁରେ ଫସଲ ବଦଳାନ୍ତୁ (crop rotation) ଏବଂ ସଫା କ୍ରେଟ୍ ବ୍ୟବହାର କରନ୍ତୁ",
      ],
      treatment: [
        "ଦାଗ ଥିବା ଫଳଗୁଡ଼ିକୁ ସୁସ୍ଥ ଫଳଠାରୁ ଅଲଗା କରି Grade B/Sorting ଲଟ୍‌ରେ ରଖନ୍ତୁ",
        "କୃଷି ବିଶେଷଜ୍ଞ/ଲେବଲ୍ ଅନୁଯାୟୀ କପର-ଆଧାରିତ କିମ୍ବା ଅନୁମୋଦିତ ଫଙ୍ଗିସାଇଡ୍/ବ୍ୟାକ୍ଟେରିସାଇଡ୍ ସ୍ପ୍ରେ କରନ୍ତୁ",
        "ହବ୍ ପଠାଇବା ପୂର୍ବରୁ ଅତ୍ୟଧିକ ପଚା ଫଳ ବାଦ୍ ଦିଅନ୍ତୁ",
      ],
    };
  }

  if (lang === "hi") {
    return {
      condition: `${produceName} — फल धब्बा / एंथ्रेक्नोज या अर्ली ब्लाइट संकेत`,
      gradeStatus: "Grade B (छंटाई आवश्यक)",
      confidence: "94.2%",
      symptoms: [
        "फल की सतह पर गोल या धंसे हुए भूरे/काले धब्बे",
        "पकते फल पर धब्बों का फैलना और रंग बदलना",
        "पत्तियों या तने पर धब्बे होने पर समय से पहले पीलापन या झड़ना",
      ],
      causes: [
        "अधिक नमी और गर्म मौसम में फंगल या बैक्टीरियल संक्रमण",
        "ऊपर से सिंचाई या पानी के छींटों से बीजाणुओं का फैलाव",
        "पिछली फसल के अवशेष या संक्रमित बीज/पौध",
      ],
      prevention: [
        "ड्रिप सिंचाई अपनाएं और पत्तियों को लंबे समय तक गीला न रखें",
        "हवा के प्रवाह के लिए पौधों की छंटाई और उचित दूरी रखें",
        "फसल चक्र (crop rotation) अपनाएं और साफ क्रेट का उपयोग करें",
      ],
      treatment: [
        "धब्बेदार फलों को स्वस्थ फलों से अलग कर छंटाई (Sorting) लॉट में रखें",
        "कृषि सलाह/लेबल के अनुसार कॉपर या अनुमोदित फफूंदनाशी/जीवाणुनाशी का छिड़काव करें",
        "हब भेजने से पहले सड़े हुए फलों को हटा दें",
      ],
    };
  }

  return {
    condition: `${produceName} — Fruit Spot / Anthracnose or Blight Lesion`,
    gradeStatus: "Grade B (Sorting Recommended)",
    confidence: "94.2%",
    symptoms: [
      "Circular, slightly sunken, or dark brown/black lesions on fruit skin",
      "Lesions expanding on ripening produce with localized tissue breakdown",
      "Associated spotting or yellowing on lower foliage if canopy infection is present",
    ],
    causes: [
      "Fungal or bacterial infection favored by warm, humid conditions",
      "Spore or bacterial splash from overhead watering, rain, or soil contact",
      "Carryover from infected crop debris, weeds, or contaminated planting material",
    ],
    prevention: [
      "Use drip irrigation and avoid wetting foliage late in the day",
      "Maintain canopy airflow and remove infected fruit/debris away from healthy lots",
      "Rotate crops across seasons and sanitize crates/harvest tools",
    ],
    treatment: [
      "Separate spotted/lesioned fruit from clean lots before FPO Hub pooling",
      "Apply label-recommended copper-based or registered fungicide/bactericide sprays per local agronomist guidance",
      "Discard soft or rotting fruit prior to transport to protect Grade A lot quality",
    ],
  };
}

interface PoolMember {
  id: string;
  farmerName: string;
  village: string;
  quantityQtl: number;
}

export default function KrishiSetuPage() {
  const [mounted, setMounted] = useState(false);

  const [activeTab, setActiveTab] = useState<MainTab>("pooling");
  const [lang, setLang] = useState<Lang>("en");
  const [selectedDistrict, setSelectedDistrict] = useState<string>(ODISHA_DISTRICTS[0].value);
  const [selectedProduceId, setSelectedProduceId] = useState<string>("tomato-hybrid");

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [lotWeightQtl, setLotWeightQtl] = useState<number>(4.5);

  const [farmerName, setFarmerName] = useState<string>("");
  const [villageBlock, setVillageBlock] = useState<string>("");
  const [joinQtyQtl, setJoinQtyQtl] = useState<string>("4.2");
  const [phone, setPhone] = useState<string>("");
  const [poolMembers, setPoolMembers] = useState<PoolMember[]>([
    { id: "m1", farmerName: "Ramesh Kumar", village: "Jatni Block", quantityQtl: 34.0 },
    { id: "m2", farmerName: "Subrat Swain", village: "Balianta", quantityQtl: 34.0 },
  ]);

  const [scanPreview, setScanPreview] = useState<string | null>(null);
  const [scanReport, setScanReport] = useState<DiseaseReport | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const t = UI_TEXT[lang];

  const activeDistrictObj = useMemo(
    () => ODISHA_DISTRICTS.find((d) => d.value === selectedDistrict) || ODISHA_DISTRICTS[0],
    [selectedDistrict]
  );

  const districtShortLabel = activeDistrictObj.label[lang].split("•")[0].trim();

  const activeProduce = useMemo(
    () => PRODUCE_CATALOG.find((item) => item.id === selectedProduceId) || PRODUCE_CATALOG[0],
    [selectedProduceId]
  );

  useEffect(() => {
    if (scanPreview) {
      setScanReport(buildDiseaseReport(activeProduce.name[lang], lang));
    }
  }, [lang, activeProduce, scanPreview]);

  const nrpStats = useMemo(() => {
    const gross = activeProduce.ratePerQtl;
    const mandiCess = Math.round(gross * 0.02);
    const agentComm = Math.round(gross * 0.06);
    const shrinkage = Math.round(gross * 0.025);
    const mandiNet = gross - activeProduce.mandiFreightPerQtl - mandiCess - agentComm - shrinkage;

    const crateFee = Math.round(gross * 0.01);
    const pooledNet = gross - activeProduce.pooledFreightPerQtl - crateFee;
    const gainPerQtl = pooledNet - mandiNet;

    return {
      gross,
      mandiCess,
      agentComm,
      shrinkage,
      mandiNet,
      crateFee,
      pooledNet,
      gainPerQtl,
    };
  }, [activeProduce]);

  const totalPoolQtl = useMemo(
    () => poolMembers.reduce((sum, member) => sum + member.quantityQtl, 0),
    [poolMembers]
  );

  const filteredProduce = useMemo(() => {
    return PRODUCE_CATALOG.filter((item) => {
      const matchesCategory = categoryFilter === "All" || item.category === categoryFilter;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        item.name.en.toLowerCase().includes(q) ||
        item.name.or.toLowerCase().includes(q) ||
        item.name.hi.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [searchQuery, categoryFilter]);

  const handleJoinPool = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedQty = parseFloat(joinQtyQtl);
    if (!farmerName.trim() || isNaN(parsedQty) || parsedQty <= 0) return;

    setPoolMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        farmerName: farmerName.trim(),
        village: villageBlock.trim() || districtShortLabel,
        quantityQtl: parsedQty,
      },
    ]);
    setFarmerName("");
    setVillageBlock("");
    setPhone("");
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanPreview(URL.createObjectURL(file));
    setScanReport(buildDiseaseReport(activeProduce.name[lang], lang));
  };

  if (!mounted) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-emerald-950">
        <img
          src="/farm-bg.jpg"
          alt=""
          className="fixed inset-0 h-full w-full object-cover z-0 pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen text-slate-900 p-4 md:p-6 overflow-x-hidden">
      <img
        src="/farm-bg.jpg"
        alt=""
        className="fixed inset-0 h-full w-full object-cover z-0 pointer-events-none"
      />
      <div className="fixed inset-0 bg-emerald-950/20 z-0 pointer-events-none" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-4">
        {/* TOP HEADER BAR */}
        <header className="bg-white/90 backdrop-blur rounded-2xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold">
              K
            </span>
            <div>
              <span className="font-bold text-lg text-slate-900">KrishiSetu</span>{" "}
              <span className="text-sm text-slate-500">FasalPool</span>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-full text-xs font-semibold">
            {(
              [
                { code: "en", label: "EN" },
                { code: "or", label: "ଓଡ଼ିଆ" },
                { code: "hi", label: "हिन्दी" },
              ] as const
            ).map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLang(l.code)}
                className={`px-3 py-1 rounded-full transition ${
                  lang === l.code ? "bg-emerald-700 text-white" : "text-slate-700 hover:bg-white"
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* All 30 Odisha Districts Selector */}
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="border border-slate-200 rounded-full px-4 py-1.5 text-sm font-medium bg-white"
          >
            {ODISHA_DISTRICTS.map((dist) => (
              <option key={dist.value} value={dist.value}>
                {t.districtPrefix}: {dist.label[lang]}
              </option>
            ))}
          </select>
        </header>

        {/* PRIMARY SECTION NAVIGATION TABS */}
        <nav className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("pooling")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition shadow-sm ${
              activeTab === "pooling"
                ? "bg-emerald-700 text-white"
                : "bg-white/90 text-slate-700 hover:bg-white"
            }`}
          >
            {t.tabPooling}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("produce")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition shadow-sm ${
              activeTab === "produce"
                ? "bg-emerald-700 text-white"
                : "bg-white/90 text-slate-700 hover:bg-white"
            }`}
          >
            {t.tabProduce}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("scan")}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition shadow-sm ${
              activeTab === "scan"
                ? "bg-emerald-700 text-white"
                : "bg-white/90 text-slate-700 hover:bg-white"
            }`}
          >
            {t.tabScan}
          </button>
        </nav>

        {/* SECTION 1: FPO CLUSTER POOLING & NRP */}
        {activeTab === "pooling" && (
          <main className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white/95 rounded-2xl p-5 shadow-sm">
                <p className="text-xs text-slate-500 font-medium">
                  {t.netRealization} • {poolMembers[0]?.farmerName || "Farmer"}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-3xl font-bold">
                    ₹{Math.round(nrpStats.pooledNet * lotWeightQtl).toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    +₹{Math.round(nrpStats.gainPerQtl * lotWeightQtl)} {t.savedLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {districtShortLabel} {t.hubLabel} • {lotWeightQtl} {t.lotLabel}
                </p>
              </div>

              <div className="bg-white/95 rounded-2xl p-5 shadow-sm">
                <p className="text-xs text-slate-500 font-medium">
                  {t.activeProduce} • {CATEGORY_LABELS[activeProduce.category][lang]} ({activeProduce.grade})
                </p>
                <select
                  value={selectedProduceId}
                  onChange={(e) => setSelectedProduceId(e.target.value)}
                  className="mt-2 w-full border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold bg-white"
                >
                  {PRODUCE_CATALOG.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name[lang]} — ₹{item.ratePerQtl}/qtl
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-white/95 rounded-2xl p-5 shadow-sm flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500 font-medium">
                    {t.clusterPool} • {districtShortLabel} {t.hubLabel}
                  </p>
                  <p className="text-3xl font-bold mt-1">{totalPoolQtl.toFixed(0)} Qtl</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {(totalPoolQtl * 100).toLocaleString("en-IN")} {t.aggregatedLabel}
                  </p>
                </div>
                <div className="h-16 w-16 rounded-full border-4 border-emerald-600 flex flex-col items-center justify-center text-xs font-bold text-emerald-800">
                  <span>{Math.min(100, Math.round((totalPoolQtl / 50) * 100))}%</span>
                  <span className="text-[10px] font-normal">{t.volumeLabel}</span>
                </div>
              </div>
            </div>

            {/* NRP Waterfall */}
            <section className="bg-white/95 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-bold text-base">{t.waterfallTitle}</h2>
                <span className="text-xs text-slate-500">{t.perQuintal}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-xl p-4 space-y-2 text-sm">
                  <div className="flex justify-between items-center font-semibold">
                    <span>{t.traditionalMandi}</span>
                    <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full">
                      {t.highCuts}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">{t.grossRate}</span>
                    <span className="font-semibold">₹{nrpStats.gross}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>{t.soloFreight}</span>
                    <span>-₹{activeProduce.mandiFreightPerQtl}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>{t.mandiCess2}</span>
                    <span>-₹{nrpStats.mandiCess}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>{t.agentComm6}</span>
                    <span>-₹{nrpStats.agentComm}</span>
                  </div>
                  <div className="flex justify-between text-rose-600">
                    <span>{t.weighmentShrinkage}</span>
                    <span>-₹{nrpStats.shrinkage}</span>
                  </div>
                  <div className="pt-2 border-t flex justify-between font-bold text-base">
                    <span>{t.netInHand}</span>
                    <span>₹{nrpStats.mandiNet}/qtl</span>
                  </div>
                </div>

                <div className="border-2 border-emerald-600 rounded-xl p-4 space-y-2 text-sm bg-emerald-50/30">
                  <div className="flex justify-between items-center font-semibold">
                    <span>{t.pooledDirect}</span>
                    <span className="text-xs bg-amber-300 text-slate-900 font-bold px-2 py-0.5 rounded-full">
                      +₹{nrpStats.gainPerQtl}
                      {t.perQtlGain}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">{t.institutionalOffer}</span>
                    <span className="font-semibold">₹{nrpStats.gross}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">{t.sharedFreight}</span>
                    <span>-₹{activeProduce.pooledFreightPerQtl}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>{t.mandiCess}</span>
                    <span>{t.waivedZero}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>{t.middlemanComm}</span>
                    <span>{t.directZero}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>{t.crateGradingFee}</span>
                    <span>-₹{nrpStats.crateFee}</span>
                  </div>
                  <div className="pt-2 border-t border-emerald-200 flex justify-between font-bold text-base text-emerald-900">
                    <span>{t.trueNetNrp}</span>
                    <span>₹{nrpStats.pooledNet}/qtl</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Join FPO Cluster Pool */}
            <section className="bg-white/95 rounded-2xl p-5 shadow-sm">
              <h2 className="font-bold text-base mb-3">
                {t.joinPoolTitle} ({activeProduce.name[lang]})
              </h2>
              <form onSubmit={handleJoinPool} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder={t.farmerNamePlaceholder}
                  value={farmerName}
                  onChange={(e) => setFarmerName(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="text"
                  placeholder={`${t.villagePlaceholder} (${districtShortLabel} ${t.hubLabel})`}
                  value={villageBlock}
                  onChange={(e) => setVillageBlock(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  placeholder={t.qtyPlaceholder}
                  value={joinQtyQtl}
                  onChange={(e) => setJoinQtyQtl(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                  required
                />
                <input
                  type="tel"
                  placeholder={t.phonePlaceholder}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition"
                  >
                    {t.poolLotsBtn}
                  </button>
                </div>
              </form>
            </section>

            {/* Best Matched Institutional Buyer */}
            <section className="bg-white/95 rounded-2xl p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                {t.matchedBuyerTag}
              </p>
              <h3 className="text-lg font-bold mt-1">{activeProduce.buyerName[lang]}</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {t.directBuyerPrefix} • {activeProduce.buyerDistanceKm} {t.kmAway}
              </p>
              <div className="flex gap-2 mt-3">
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                  {t.farmgatePickup}
                </span>
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                  {t.noMandiCess}
                </span>
              </div>
            </section>

            {/* Cluster Farmers in This Pool */}
            <section className="bg-white/95 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-bold text-base">{t.clusterFarmersTitle}</h2>
                <span className="text-xs font-semibold bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full">
                  {(totalPoolQtl * 100).toLocaleString("en-IN")} kg ({totalPoolQtl.toFixed(1)} Qtl)
                </span>
              </div>
              <div className="divide-y divide-slate-100 text-sm">
                {poolMembers.map((member) => (
                  <div key={member.id} className="py-2.5 flex justify-between items-center">
                    <div>
                      <p className="font-semibold">{member.farmerName}</p>
                      <p className="text-xs text-slate-500">{member.village}</p>
                    </div>
                    <span className="font-bold text-emerald-800">{member.quantityQtl} Qtl</span>
                  </div>
                ))}
              </div>
            </section>
          </main>
        )}

        {/* SECTION 2: FRUIT, VEG, CROP & WEIGHT SEARCH ONLY */}
        {activeTab === "produce" && (
          <main className="space-y-4">
            <section className="bg-white/95 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-lg">{t.produceSearchTitle}</h2>
                  <p className="text-xs text-slate-500">{t.produceSearchSub}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(["All", "Vegetables", "Fruits", "Field Crops"] as const).map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border transition ${
                        categoryFilter === cat
                          ? "bg-emerald-700 text-white border-emerald-700"
                          : "bg-white text-slate-700 border-slate-200"
                      }`}
                    >
                      {cat === "All" ? t.allFilter : CATEGORY_LABELS[cat][lang]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="md:col-span-2 border border-slate-200 rounded-xl px-3.5 py-2 text-sm"
                />
                <div className="flex items-center gap-2 border border-slate-200 rounded-xl px-3.5 py-2 text-sm">
                  <span className="text-slate-500 whitespace-nowrap">{t.lotWeightLabel}</span>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={lotWeightQtl}
                    onChange={(e) => setLotWeightQtl(Math.max(0.5, Number(e.target.value) || 0.5))}
                    className="w-full font-semibold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {filteredProduce.map((item) => {
                  const isSelected = item.id === selectedProduceId;
                  const totalKg = lotWeightQtl * 100;
                  const estimatedPieces =
                    item.avgUnitWeightGrams >= 1
                      ? Math.round((totalKg * 1000) / item.avgUnitWeightGrams).toLocaleString("en-IN")
                      : t.bulkGrain;

                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedProduceId(item.id)}
                      className={`cursor-pointer rounded-xl p-4 border transition ${
                        isSelected
                          ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600"
                          : "border-slate-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-500 font-medium">
                          {CATEGORY_LABELS[item.category][lang]}
                        </span>
                        <span className="font-semibold text-emerald-700">{item.trendTag[lang]}</span>
                      </div>
                      <h3 className="font-bold text-base mt-1">{item.name[lang]}</h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        ₹{item.ratePerQtl}/qtl • {item.grade}
                      </p>
                      <div className="mt-3 pt-2 border-t border-slate-100 flex justify-between text-xs text-slate-500">
                        <span>
                          {lotWeightQtl} Qtl {t.estValueLabel}
                        </span>
                        <span className="font-bold text-slate-800">
                          ₹{Math.round(item.ratePerQtl * lotWeightQtl).toLocaleString("en-IN")}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-slate-500 mt-0.5">
                        <span>
                          {t.estCountLabel} ({totalKg} kg):
                        </span>
                        <span className="font-medium text-slate-700">{estimatedPieces}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </main>
        )}

        {/* SECTION 3: PLANT DISEASE & GRADING SCAN ONLY */}
        {activeTab === "scan" && (
          <main className="space-y-4">
            <section className="bg-white/95 rounded-2xl p-6 shadow-sm space-y-4">
              <div>
                <h2 className="font-bold text-lg">{t.scanTitle}</h2>
                <p className="text-xs text-slate-500">{t.scanSub}</p>
              </div>

              <label className="block border-2 border-dashed border-emerald-300 rounded-2xl p-8 text-center cursor-pointer hover:bg-emerald-50/40 transition">
                <span className="text-sm font-semibold text-emerald-800">{t.uploadPrompt}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              {scanPreview && scanReport && (
                <div className="flex flex-col lg:flex-row items-start gap-5 pt-2">
                  <img
                    src={scanPreview}
                    alt="Uploaded crop"
                    className="h-44 w-44 shrink-0 object-cover rounded-xl border border-slate-200"
                  />

                  <div className="flex-1 w-full bg-emerald-50/70 border border-emerald-200 rounded-2xl p-5 space-y-4 text-sm text-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200/80 pb-3">
                      <h3 className="font-bold text-base text-emerald-950">
                        {scanReport.condition}
                      </h3>
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <span className="bg-amber-200 text-slate-900 px-2.5 py-1 rounded-full">
                          {scanReport.gradeStatus}
                        </span>
                        <span className="bg-emerald-700 text-white px-2.5 py-1 rounded-full">
                          {scanReport.confidence}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="font-bold text-emerald-900 mb-1.5">{t.symptomsHeading}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                          {scanReport.symptoms.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-emerald-900 mb-1.5">{t.causesHeading}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                          {scanReport.causes.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-emerald-900 mb-1.5">{t.preventionHeading}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                          {scanReport.prevention.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-bold text-emerald-900 mb-1.5">{t.treatmentHeading}</h4>
                        <ul className="list-disc pl-5 space-y-1 text-xs md:text-sm text-slate-700">
                          {scanReport.treatment.map((item, idx) => (
                            <li key={idx}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          </main>
        )}
      </div>
    </div>
  );
}