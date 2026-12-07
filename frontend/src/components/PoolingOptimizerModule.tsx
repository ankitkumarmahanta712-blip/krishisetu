"use client";
import { useState } from "react";
import { Truck, Users, TrendingUp, MapPin, CheckCircle2, Package, UserPlus, Trash2, Phone } from "lucide-react";
import { Lang } from "@/lib/i18n";

interface Props {
  poolData?: any;
  lang?: Lang;
  onPoolUpdated?: () => Promise<void> | void;
}

const LABELS: Record<string, any> = {
  en: {
    extraProfit: "Extra Farmer Profit",
    middleman: "Local Middleman Net",
    krishisetu: "KrishiSetu Pooled Net",
    transportSaved: "Transport Saved",
    bestBuyer: "Best Matched Bulk Buyer",
    pooledFarmers: "Real Farmers in This Pool",
    addTitle: "Add a Farmer to Pool",
    addBtn: "Join Pool",
    adding: "Saving...",
    emptyPool: "No other farmers in this pool yet. Add a real farmer below to split transport & unlock bulk buyer rates!",
    noData: "Grade a crop first to see pooling & profit optimization.",
  },
  or: {
    extraProfit: "ଅଧିକ କୃଷକ ଲାଭ",
    middleman: "ମଧ୍ୟସ୍ଥି ନେଟ୍ ଲାଭ",
    krishisetu: "କୃଷିସେତୁ ପୁଲିଂ ଲାଭ",
    transportSaved: "ପରିବହନ ସଞ୍ଚୟ",
    bestBuyer: "ଶ୍ରେଷ୍ଠ ବଲ୍କ କ୍ରେତା",
    pooledFarmers: "ଏହି ପୁଲ୍ ରେ ଥିବା ପ୍ରକୃତ କୃଷକ",
    addTitle: "ପୁଲ୍ ରେ ନୂଆ କୃଷକ ଯୋଡନ୍ତୁ",
    addBtn: "ପୁଲ୍ ରେ ଯୋଡନ୍ତୁ",
    adding: "ସେଭ୍ ହେଉଛି...",
    emptyPool: "ଏପର୍ଯ୍ୟନ୍ତ କୌଣସି କୃଷକ ଯୋଡି ହୋଇନାହାନ୍ତି। ତଳେ ନୂଆ କୃଷକ ଯୋଡନ୍ତୁ।",
    noData: "ପୁଲିଂ ଦେଖିବା ପାଇଁ ପ୍ରଥମେ ଫସଲ ଗ୍ରେଡ୍ କରନ୍ତୁ।",
  },
  hi: {
    extraProfit: "अतिरिक्त किसान लाभ",
    middleman: "बिचौलिया नेट लाभ",
    krishisetu: "कृषिसेतु पूलिंग लाभ",
    transportSaved: "परिवहन बचत",
    bestBuyer: "सर्वश्रेष्ठ थोक खरीदार",
    pooledFarmers: "इस पूल में वास्तविक किसान",
    addTitle: "पूल में नया किसान जोड़ें",
    addBtn: "पूल में जुड़ें",
    adding: "सेव हो रहा है...",
    emptyPool: "अभी कोई अन्य किसान नहीं जुड़ा है। नीचे से किसान जोड़ें और परिवहन खर्च बचाएं!",
    noData: "पूलिंग देखने के लिए पहले फसल ग्रेड करें।",
  },
};

export default function PoolingOptimizerModule({ poolData, lang = "en", onPoolUpdated }: Props) {
  const t = LABELS[lang] || LABELS.en;

  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [weightKg, setWeightKg] = useState("80");
  const [distanceKm, setDistanceKm] = useState("2.5");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  if (!poolData) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center text-sm font-bold text-[#6B6257] border border-[#E6DEC8] shadow-sm">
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

  const handleAddFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !village.trim()) return;

    setSaving(true);
    try {
      const res = await fetch("http://127.0.0.1:8000/pool/farmers", {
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
      await fetch(`http://127.0.0.1:8000/pool/farmers/${id}`, { method: "DELETE" });
      if (onPoolUpdated) await onPoolUpdated();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section className="space-y-4">
      {/* Extra Profit Hero Card */}
      <div className="bg-[#2D4A36] text-white rounded-3xl p-5 shadow-sm space-y-4 border border-[#223829]">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs uppercase tracking-wide text-[#D9E4DC] font-bold">
              {t.extraProfit}
            </p>
            <h2 className="text-3xl font-black text-[#FDE68A] mt-1">
              +₹{extraProfit.toLocaleString("en-IN")} ({extraPct}%)
            </h2>
          </div>
          <TrendingUp className="w-7 h-7 text-[#FDE68A] shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/15">
          <div className="bg-black/20 rounded-2xl p-3">
            <p className="text-[11px] text-[#D9E4DC] font-semibold">{t.middleman}</p>
            <p className="text-base font-extrabold text-white">
              ₹{middlemanNet.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="bg-white/10 rounded-2xl p-3">
            <p className="text-[11px] text-[#D9E4DC] font-semibold">{t.krishisetu}</p>
            <p className="text-base font-extrabold text-[#FDE68A]">
              ₹{krishisetuNet.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-[#FDE68A] bg-black/20 px-3.5 py-2.5 rounded-2xl">
          <Truck className="w-4 h-4 text-[#FDE68A]" />
          <span>
            {t.transportSaved}: ₹{transportSavings.toLocaleString("en-IN")} via shared transport
          </span>
        </div>
      </div>

      {/* Add Farmer to Pool Form */}
      <form
        onSubmit={handleAddFarmer}
        className="bg-white rounded-3xl p-5 shadow-sm border border-[#E6DEC8] space-y-3"
      >
        <h3 className="text-sm font-black text-[#2D4A36] flex items-center gap-1.5 capitalize">
          <UserPlus className="w-4 h-4 text-[#C86432]" /> {t.addTitle} ({activeCrop.replace(/_/g, " ")})
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Farmer Name (e.g. Prakash Behera)"
            className="text-xs font-bold text-[#26211B] bg-[#FAF6EE] border border-[#DFD4B8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2D4A36] focus:bg-white"
          />
          <input
            type="text"
            required
            value={village}
            onChange={(e) => setVillage(e.target.value)}
            placeholder="Village / Block (e.g. Pipili, Puri)"
            className="text-xs font-bold text-[#26211B] bg-[#FAF6EE] border border-[#DFD4B8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2D4A36] focus:bg-white"
          />
          <input
            type="number"
            min="1"
            required
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="Weight (kg)"
            className="text-xs font-bold text-[#26211B] bg-[#FAF6EE] border border-[#DFD4B8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2D4A36] focus:bg-white"
          />
          <input
            type="number"
            step="0.1"
            min="0.1"
            required
            value={distanceKm}
            onChange={(e) => setDistanceKm(e.target.value)}
            placeholder="Distance (km)"
            className="text-xs font-bold text-[#26211B] bg-[#FAF6EE] border border-[#DFD4B8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2D4A36] focus:bg-white"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone (optional)"
            className="flex-1 text-xs font-bold text-[#26211B] bg-[#FAF6EE] border border-[#DFD4B8] rounded-xl px-3 py-2.5 outline-none focus:border-[#2D4A36] focus:bg-white"
          />
          <button
            type="submit"
            disabled={saving}
            className="bg-[#C86432] hover:bg-[#B05427] text-white text-xs font-extrabold px-5 py-2.5 rounded-xl transition shrink-0 shadow-sm"
          >
            {saving ? t.adding : t.addBtn}
          </button>
        </div>
      </form>

      {/* Best Buyer Card */}
      {bestBuyer && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E6DEC8] space-y-1.5">
          <p className="text-xs font-bold uppercase text-[#C86432] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" /> {t.bestBuyer}
          </p>
          <h3 className="text-base font-black text-[#26211B]">{bestBuyer.name}</h3>
          <p className="text-xs text-[#6B6257] font-medium">
            {bestBuyer.type}
            {bestBuyer.distance_km ? ` • ${bestBuyer.distance_km} km away` : ""}
          </p>
        </div>
      )}

      {/* Real Pooled Farmers Card */}
      <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E6DEC8] space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-black text-[#2D4A36] flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#C86432]" /> {t.pooledFarmers}
          </h3>
          <span className="text-xs font-extrabold bg-[#F3ECD8] text-[#2D4A36] border border-[#DFD4B8] px-3 py-1 rounded-full flex items-center gap-1">
            <Package className="w-3.5 h-3.5 text-[#C86432]" /> {totalPooledKg} kg
          </span>
        </div>

        {pooledFarmers.length > 0 ? (
          <div className="space-y-2">
            {pooledFarmers.map((f: any) => (
              <div
                key={f.id}
                className="flex items-center justify-between bg-[#FAF6EE] border border-[#E6DEC8] rounded-2xl px-3.5 py-2.5 text-xs"
              >
                <div>
                  <p className="font-extrabold text-[#26211B]">{f.name}</p>
                  <p className="text-[#6B6257] flex items-center gap-1 flex-wrap">
                    <MapPin className="w-3 h-3 text-[#C86432]" /> {f.village} • {f.distance_km} km away
                    {f.phone && (
                      <span className="inline-flex items-center gap-0.5 ml-1 text-[#2D4A36] font-semibold">
                        <Phone className="w-3 h-3" /> {f.phone}
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="font-black text-[#2D4A36]">{f.weight_kg} kg</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteFarmer(f.id)}
                    title="Remove from pool"
                    className="text-[#8C8275] hover:text-red-600 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[#785626] bg-[#FEF3C7]/60 border border-[#FDE68A] rounded-2xl p-3.5 font-medium">
            {t.emptyPool}
          </p>
        )}
      </div>

      {/* Buyer Allocations */}
      {allocations.length > 0 && (
        <div className="bg-white rounded-3xl p-5 shadow-sm border border-[#E6DEC8] space-y-2.5">
          <h3 className="text-sm font-black text-[#2D4A36]">Grade-wise Dispatch Plan</h3>
          {allocations.map((a: any, idx: number) => (
            <div
              key={idx}
              className="flex items-center justify-between text-xs bg-[#FAF6EE] border border-[#E6DEC8] rounded-2xl px-3.5 py-2.5"
            >
              <div>
                <p className="font-extrabold text-[#26211B]">
                  Grade {a.grade} → {a.buyer_name}
                </p>
                <p className="text-[#6B6257]">{a.weight_kg} kg</p>
              </div>
              <span className="font-black text-[#2D4A36]">
                ₹{Number(a.net_revenue ?? 0).toLocaleString("en-IN")}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}