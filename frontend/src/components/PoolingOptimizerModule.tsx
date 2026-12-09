"use client";
import { useState } from "react";
import {
  Truck,
  Users,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Package,
  UserPlus,
  Trash2,
  Phone,
  Sliders,
  ShieldCheck,
  Sparkles,
  ArrowDownRight,
  LockOpen,
} from "lucide-react";
import { Lang } from "@/lib/i18n";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://krishisetu-1.onrender.com"
).replace(/\/$/, "");

interface Props {
  poolData?: any;
  lang?: Lang;
  onPoolUpdated?: () => Promise<void> | void;
}

const LABELS: Record<string, any> = {
  en: {
    extraProfit: "Extra Farmer Profit",
    middleman: "Traditional APMC Net",
    krishisetu: "KrishiSetu Pooled Net",
    bestBuyer: "Best Matched Institutional Buyer",
    pooledFarmers: "Cluster Farmers in This Pool",
    addTitle: "Join FPO Cluster Pool",
    addBtn: "Pool Lots & Unlock",
    adding: "Unlocking...",
    emptyPool:
      "Cluster pool is open! Add neighbor farmers below to cross the 50 Qtl (5,000 kg) institutional truck threshold.",
    noData: "Grade a crop first to unlock NRP Waterfall, Cluster Pooling & Freight Simulator.",
    clusterTitle: "Cluster Logistics & 50 Qtl Bulk Threshold",
    waterfallTitle: "Net Realized Price (NRP) Deduction Waterfall",
    simulatorTitle: "Interactive Freight & Diesel Sensitivity Simulator",
  },
  or: {
    extraProfit: "ଅଧିକ କୃଷକ ଲାଭ",
    middleman: "ପାରମ୍ପରିକ ମଣ୍ଡି ନେଟ୍",
    krishisetu: "କୃଷିସେତୁ ପୁଲିଂ ନେଟ୍",
    bestBuyer: "ଶ୍ରେଷ୍ଠ ବଲ୍କ କ୍ରେତା",
    pooledFarmers: "ଏହି କ୍ଲଷ୍ଟର ପୁଲ୍ ରେ ଥିବା କୃଷକ",
    addTitle: "କ୍ଲଷ୍ଟର ପୁଲ୍ ରେ ଯୋଡନ୍ତୁ",
    addBtn: "ପୁଲ୍ କରନ୍ତୁ ଏବଂ ଅନଲକ୍ କରନ୍ତୁ",
    adding: "ସେଭ୍ ହେଉଛି...",
    emptyPool:
      "କ୍ଲଷ୍ଟର ପୁଲ୍ ଖୋଲା ଅଛି! ୫୦ କ୍ୱିଣ୍ଟାଲ ଟ୍ରକ୍ ସୀମା ପୂରଣ କରିବାକୁ ତଳେ କୃଷକ ଯୋଡନ୍ତୁ।",
    noData: "NRP ୱାଟରଫଲ୍ ଏବଂ କ୍ଲଷ୍ଟର ପୁଲିଂ ଦେଖିବା ପାଇଁ ପ୍ରଥମେ ଫସଲ ଗ୍ରେଡ୍ କରନ୍ତୁ।",
    clusterTitle: "କ୍ଲଷ୍ଟର ଲଜିଷ୍ଟିକ୍ସ ଏବଂ ୫୦ କ୍ୱିଣ୍ଟାଲ ବଲ୍କ ସୀମା",
    waterfallTitle: "ନେଟ୍ ରିଅଲାଇଜ୍ଡ ପ୍ରାଇସ୍ (NRP) ହିସାବ",
    simulatorTitle: "ପରିବହନ ଏବଂ ଡିଜେଲ ଖର୍ଚ୍ଚ ସିମୁଲେଟର",
  },
  hi: {
    extraProfit: "अतिरिक्त किसान लाभ",
    middleman: "पारंपरिक मंडी नेट",
    krishisetu: "कृषिसेतु पूलिंग नेट",
    bestBuyer: "सर्वश्रेष्ठ थोक खरीदार",
    pooledFarmers: "इस क्लस्टर पूल में किसान",
    addTitle: "FPO क्लस्टर पूल में जुड़ें",
    addBtn: "पूल करें और अनलॉक करें",
    adding: "सेव हो रहा है...",
    emptyPool:
      "क्लस्टर पूल खुला है! 50 क्विंटल (5,000 किग्रा) थोक ट्रक सीमा पार करने के लिए नीचे किसान जोड़ें।",
    noData: "NRP वॉटरफॉल, क्लस्टर पूलिंग और भाड़ा सिमुलेटर देखने के लिए पहले फसल ग्रेड करें।",
    clusterTitle: "क्लस्टर लॉजिस्टिक्स और 50 क्विंटल थोक सीमा",
    waterfallTitle: "नेट रियलाइज्ड प्राइस (NRP) कटौती तुलना",
    simulatorTitle: "इंटरैक्टिव भाड़ा और डीज़ल सिमुलेटर",
  },
};

export default function PoolingOptimizerModule({ poolData, lang = "en", onPoolUpdated }: Props) {
  const t = LABELS[lang] || LABELS.en;

  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [weightKg, setWeightKg] = useState("450");
  const [distanceKm, setDistanceKm] = useState("4.2");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  const [simLotQtl, setSimLotQtl] = useState<number>(50);
  const [baseFreightPerKm, setBaseFreightPerKm] = useState<number>(15);
  const [fuelRoadFactor, setFuelRoadFactor] = useState<number>(1.0);
  const [tripDistanceKm] = useState<number>(35);

  if (!poolData) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center text-sm font-bold text-slate-500 border border-slate-200 shadow-2xs">
        {t.noData}
      </div>
    );
  }

  const cmp = poolData?.profit_comparison || poolData?.comparison || {
    extra_farmer_profit: 0,
    extra_profit_pct: 0,
    middleman_net_profit: 0,
    krishisetu_net_profit: 0,
    transport_savings: 0,
  };

  const extraProfit = Number(cmp.extra_farmer_profit ?? 0);
  const extraPct = Number(cmp.extra_profit_pct ?? 0);
  const middlemanNet = Number(cmp.middleman_net_profit ?? 0);
  const krishisetuNet = Number(cmp.krishisetu_net_profit ?? 0);
  const transportSavings = Number(cmp.transport_savings ?? 0);

  const bestBuyer = poolData?.best_buyer || null;
  const pooledFarmers = Array.isArray(poolData?.pooled_farmers) ? poolData.pooled_farmers : [];
  const allocations = Array.isArray(poolData?.allocations) ? poolData.allocations : [];
  const totalPooledKg = Number(poolData?.total_pooled_weight_kg ?? 0);
  const activeCrop = poolData?.crop_type || "tomato";

  const targetThresholdKg = 5000;
  const totalQuintals = Number((totalPooledKg / 100).toFixed(1));
  const progressPct = Math.min(100, Math.round((totalPooledKg / targetThresholdKg) * 100));
  const thresholdUnlocked = totalPooledKg >= targetThresholdKg;

  const effectiveKg = Math.max(totalPooledKg, 100);
  const grossRatePerKg = krishisetuNet > 0 ? (krishisetuNet + transportSavings) / effectiveKg : 29.85;
  const grossQtl = Math.round(grossRatePerKg * 100);

  const apmcFreight = 125;
  const apmcCess = Math.round(grossQtl * 0.02);
  const apmcCommission = Math.round(grossQtl * 0.06);
  const apmcShrinkage = Math.round(grossQtl * 0.025);
  const apmcNetQtl = Math.max(0, grossQtl - apmcFreight - apmcCess - apmcCommission - apmcShrinkage);

  const ksFreight = thresholdUnlocked ? 55 : 65;
  const ksQualityHoldback = Math.round(grossQtl * 0.01);
  const ksNetQtl = Math.max(0, grossQtl - ksFreight - ksQualityHoldback);
  const nrpGainPerQtl = Math.max(0, ksNetQtl - apmcNetQtl);

  const totalTripCost = Math.round(tripDistanceKm * baseFreightPerKm * fuelRoadFactor);
  const soloFreightPerQtl = Math.round(totalTripCost / Math.max(1, simLotQtl));
  const pooledDiscountFactor = simLotQtl >= 50 ? 0.45 : simLotQtl >= 20 ? 0.65 : 0.85;
  const pooledFreightPerQtl = Math.max(25, Math.round(soloFreightPerQtl * pooledDiscountFactor));
  const simulatorSavingsPerQtl = Math.max(0, soloFreightPerQtl - pooledFreightPerQtl);

  const handleAddFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !village.trim()) return;

    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/pool/farmers`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          village: village.trim(),
          crop: activeCrop,
          weight_kg: Number(weightKg) || 50,
          distance_km: Number(distanceKm) || 3.0,
          phone: phone.trim(),
        }),
      });
      if (!res.ok) throw new Error("Failed to save farmer");
      setName("");
      setVillage("");
      setPhone("");
      if (onPoolUpdated) await onPoolUpdated();
    } catch (err) {
      console.error(err);
      alert("Could not save farmer to backend database.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFarmer = async (id: number) => {
    try {
      await fetch(`${API_BASE_URL}/pool/farmers/${id}`, { method: "DELETE" });
      if (onPoolUpdated) await onPoolUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section id="aggregation" className="space-y-4">
      {/* 1. Extra Profit & Net Realization Hero Card (Emerald lemon theme) */}
      <div className="bg-gradient-to-br from-emerald-800 to-emerald-700 text-white rounded-3xl p-5 shadow-sm space-y-4 border border-emerald-700">
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-xs uppercase tracking-wider text-emerald-100 font-extrabold">
                {t.extraProfit}
              </p>
              <span className="text-[10px] font-black uppercase bg-amber-300 text-emerald-950 px-2.5 py-0.5 rounded-full">
                +₹{nrpGainPerQtl}/Qtl over APMC
              </span>
            </div>
            <h2 className="text-3xl font-black text-amber-300 mt-1">
              +₹{extraProfit.toLocaleString("en-IN")} ({extraPct}%)
            </h2>
          </div>
          <TrendingUp className="w-7 h-7 text-amber-300 shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
          <div className="bg-black/20 rounded-2xl p-3">
            <p className="text-[11px] text-emerald-100 font-semibold">{t.middleman}</p>
            <p className="text-base font-extrabold text-white">
              ₹{middlemanNet.toLocaleString("en-IN")}
            </p>
            <p className="text-[10px] text-emerald-100/80 mt-0.5">
              APMC Net: ₹{apmcNetQtl.toLocaleString("en-IN")}/qtl
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-emerald-100 font-semibold">{t.krishisetu}</p>
            <p className="text-base font-extrabold text-amber-300">
              ₹{krishisetuNet.toLocaleString("en-IN")}
            </p>
            <p className="text-[10px] text-amber-200 mt-0.5">
              Institutional NRP: ₹{ksNetQtl.toLocaleString("en-IN")}/qtl
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] font-bold">
          <div className="bg-black/20 rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-emerald-50">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>0% Mandi Cess</span>
          </div>
          <div className="bg-black/20 rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-emerald-50">
            <Truck className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Saved ₹{transportSavings.toLocaleString("en-IN")}</span>
          </div>
          <div className="bg-black/20 rounded-xl px-2.5 py-2 flex items-center gap-1.5 text-emerald-50">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>T+1 Bank Payout</span>
          </div>
        </div>
      </div>

      {/* 2. Cluster Logistics & 50-Quintal Bulk Threshold Progress Card */}
      <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <LockOpen className="w-4 h-4 text-emerald-700" /> {t.clusterTitle}
          </h3>
          <span
            className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full ${
              thresholdUnlocked
                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                : "bg-amber-100 text-amber-900 border border-amber-300"
            }`}
          >
            {thresholdUnlocked
              ? `Total: ${totalQuintals} Qtl — Exceeds 50 Qtl Threshold!`
              : `Total: ${totalQuintals} / 50 Qtl Bulk Target`}
          </span>
        </div>

        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden border border-slate-200">
          <div
            className="bg-gradient-to-r from-emerald-700 to-emerald-500 h-full rounded-full transition-all duration-500"
            style={{ width: `${Math.max(8, progressPct)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 font-semibold">
          <span>
            Freight Tier:{" "}
            <strong className="text-emerald-700">
              ₹{ksFreight}/qtl pooled
            </strong>{" "}
            (vs ₹{apmcFreight}/qtl solo)
          </span>
          <span>
            {thresholdUnlocked
              ? "Institutional Bulk Rate Unlocked"
              : `${Math.max(0, 50 - totalQuintals).toFixed(1)} Qtl more for max truck discount`}
          </span>
        </div>
      </div>

      {/* 3. Net Realized Price (NRP) Deduction Waterfall */}
      <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <ArrowDownRight className="w-4 h-4 text-emerald-700" /> {t.waterfallTitle}
          </h3>
          <span className="text-[11px] font-bold text-slate-500">Per Quintal (100 kg)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Traditional APMC Mandi Column */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <span className="font-black text-slate-700">Traditional APMC Mandi</span>
              <span className="text-[10px] font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-full">
                High Cuts
              </span>
            </div>
            <div className="flex justify-between font-bold text-slate-900">
              <span>Headline Gross Rate</span>
              <span>₹{grossQtl.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-red-600 font-medium">
              <span>Solo Freight</span>
              <span>-₹{apmcFreight}</span>
            </div>
            <div className="flex justify-between text-red-600 font-medium">
              <span>Mandi Cess (2%)</span>
              <span>-₹{apmcCess}</span>
            </div>
            <div className="flex justify-between text-red-600 font-medium">
              <span>Agent Commission (6%)</span>
              <span>-₹{apmcCommission}</span>
            </div>
            <div className="flex justify-between text-red-600 font-medium">
              <span>Weighment / Shrinkage</span>
              <span>-₹{apmcShrinkage}</span>
            </div>
            <div className="flex justify-between font-black text-sm text-slate-900 pt-1.5 border-t border-slate-200">
              <span>Net In-Hand</span>
              <span>₹{apmcNetQtl.toLocaleString("en-IN")}/qtl</span>
            </div>
          </div>

          {/* KrishiSetu Institutional Pooled Column */}
          <div className="bg-emerald-50/60 border-2 border-emerald-700 rounded-2xl p-3.5 space-y-2">
            <div className="flex items-center justify-between border-b border-emerald-200 pb-1.5">
              <span className="font-black text-emerald-900">KrishiSetu Pooled Direct</span>
              <span className="text-[10px] font-black text-emerald-950 bg-amber-300 px-2 py-0.5 rounded-full">
                +₹{nrpGainPerQtl}/qtl
              </span>
            </div>
            <div className="flex justify-between font-bold text-slate-900">
              <span>Institutional Offer</span>
              <span>₹{grossQtl.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between text-emerald-800 font-semibold">
              <span>Shared Cluster Freight</span>
              <span>-₹{ksFreight}</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Mandi Cess</span>
              <span>₹0 (Waived)</span>
            </div>
            <div className="flex justify-between text-emerald-700 font-bold">
              <span>Middleman Commission</span>
              <span>₹0 (Direct)</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Crate & Grading Fee (1%)</span>
              <span>-₹{ksQualityHoldback}</span>
            </div>
            <div className="flex justify-between font-black text-sm text-emerald-800 pt-1.5 border-t border-emerald-200">
              <span>True Net NRP</span>
              <span>₹{ksNetQtl.toLocaleString("en-IN")}/qtl</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Add Farmer to Cluster Pool Form */}
      <form
        onSubmit={handleAddFarmer}
        className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3"
      >
        <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5 capitalize">
          <UserPlus className="w-4 h-4 text-emerald-700" /> {t.addTitle} ({activeCrop.replace(/_/g, " ")})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Farmer Name (e.g. Prakash Behera)"
            className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white"
          />
          <input
            type="text"
            required
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="Village / Block (e.g. Pipili, Puri)"
            className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white"
          />
          <input
            type="number"
            min="1"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="Weight (kg)"
            className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white"
          />
          <input
            type="number"
            step="0.1"
            min="0.1"
            required
            value={distanceKm}
            onChange={(e) => setDistanceKm(e.target.value)}
            placeholder="Distance (km)"
            className="text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="flex-1 text-xs font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition shrink-0 shadow-xs"
          >
            {saving ? t.adding : t.addBtn}
          </button>
        </div>
      </form>

      {/* 5. Best Matched Bulk Buyer Card */}
      {bestBuyer && (
        <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase text-emerald-700 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> {t.bestBuyer}
            </p>
            <h3 className="text-base font-black text-slate-900">{bestBuyer.name}</h3>
            <p className="text-xs text-slate-500 font-medium">
              {bestBuyer.type}
              {bestBuyer.distance_km ? ` • ${bestBuyer.distance_km} km away` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
            <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
              Farmgate Pickup
            </span>
            <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
              No Mandi Cess
            </span>
          </div>
        </div>
      )}

      {/* 6. Real Cluster Farmers Card */}
      <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-emerald-700" /> {t.pooledFarmers}
          </h3>
          <span className="text-xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1 rounded-full flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-emerald-700" /> {totalPooledKg} kg ({totalQuintals} Qtl)
          </span>
        </div>

        {pooledFarmers.length > 0 ? (
          <div className="space-y-2">
            {pooledFarmers.map((f: any) => {
              const farmerGain = Math.round((Number(f.weight_kg || 0) / 100) * nrpGainPerQtl);
              return (
                <div
                  key={f.id}
                  className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-extrabold text-slate-900">{f.name}</p>
                    <p className="text-slate-500 flex items-center gap-1 flex-wrap">
                      <MapPin className="w-3 h-3 text-emerald-700" /> {f.village} • {f.distance_km} km away
                      {f.phone && (
                        <span className="inline-flex items-center gap-0.5 ml-1 text-emerald-800 font-semibold">
                          <Phone className="w-3 h-3" /> {f.phone}
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <div className="text-right">
                      <span className="font-black text-slate-900 block">{f.weight_kg} kg</span>
                      {farmerGain > 0 && (
                        <span className="text-[10px] font-extrabold text-emerald-700">
                          +₹{farmerGain.toLocaleString("en-IN")} Gain
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFarmer(f.id)}
                      title="Remove from pool"
                      className="text-slate-400 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-2xl p-3.5 font-medium">
            {t.emptyPool}
          </p>
        )}
      </div>

      {/* 7. Interactive Freight & Diesel Sensitivity Simulator */}
      <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-emerald-700" /> {t.simulatorTitle}
          </h3>
          <span className="text-[11px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full">
            {tripDistanceKm} km Mandi Route
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600">Harvest Lot Size</span>
            <span className="text-emerald-800 font-black">{simLotQtl} Quintals ({simLotQtl * 100} kg)</span>
          </div>
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={simLotQtl}
            onChange={(e) => setSimLotQtl(Number(e.target.value))}
            className="w-full accent-emerald-700 cursor-pointer"
          />
          <div className="flex gap-1.5 pt-0.5 flex-wrap">
            {[
              { label: "5 Qtl Smallholder", val: 5 },
              { label: "50 Qtl Bulk", val: 50 },
              { label: "100 Qtl Full Truck", val: 100 },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setSimLotQtl(p.val)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold transition ${
                  simLotQtl === p.val
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-50 text-slate-600 border border-slate-200"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600">Base Freight Rate</span>
            <span className="text-emerald-800 font-black">₹{baseFreightPerKm}/km</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "₹15/km Aggregated", val: 15 },
              { label: "₹25/km Standard", val: 25 },
              { label: "₹40/km Spot Rate", val: 40 },
            ].map((rate) => (
              <button
                key={rate.val}
                type="button"
                onClick={() => setBaseFreightPerKm(rate.val)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-extrabold transition ${
                  baseFreightPerKm === rate.val
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-50 text-slate-600 border border-slate-200"
                }`}
              >
                {rate.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-slate-600">Fuel & Odisha Road Factor</span>
            <span className="text-emerald-800 font-black">{fuelRoadFactor.toFixed(1)}x</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { label: "1.0x NH Highway", val: 1.0 },
              { label: "1.3x Monsoon/Rural", val: 1.3 },
              { label: "1.8x Peak Diesel", val: 1.8 },
            ].map((f) => (
              <button
                key={f.val}
                type="button"
                onClick={() => setFuelRoadFactor(f.val)}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-extrabold transition ${
                  fuelRoadFactor === f.val
                    ? "bg-emerald-700 text-white"
                    : "bg-slate-50 text-slate-600 border border-slate-200"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-center">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Solo Freight</p>
            <p className="text-sm font-black text-red-600">₹{soloFreightPerQtl}/qtl</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Pooled Freight</p>
            <p className="text-sm font-black text-emerald-700">₹{pooledFreightPerQtl}/qtl</p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Bulk Savings</p>
            <p className="text-sm font-black text-emerald-800">+₹{simulatorSavingsPerQtl}/qtl</p>
          </div>
        </div>
      </div>

      {/* 8. Buyer Allocations */}
      {allocations.length > 0 && (
        <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-2.5">
          <h3 className="text-sm font-black text-slate-900">Grade-wise Dispatch Plan</h3>
          {allocations.map((a: any, idx: number) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs bg-slate-50 border border-slate-200 rounded-2xl px-3.5 py-2.5"
            >
              <div>
                <p className="font-extrabold text-slate-900">
                  Grade {a.grade} → {a.buyer_name}
                </p>
                <p className="text-slate-500">{a.weight_kg} kg</p>
              </div>
              <span className="font-black text-emerald-700">
                ₹{Number(a.net_revenue ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}