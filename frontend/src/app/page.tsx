"use client";
import { useState } from "react";
import { Camera, Users, TrendingUp, IndianRupee, Package, Sprout, ArrowUpRight } from "lucide-react";
import Header from "@/components/Header";
import CropGraderModule from "@/components/CropGraderModule";
import PoolingOptimizerModule from "@/components/PoolingOptimizerModule";
import DemandForecasterModule from "@/components/DemandForecasterModule";
import { Lang } from "@/lib/i18n";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "https://krishisetu-1.onrender.com"
).replace(/\/$/, "");

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<"grade" | "pool" | "demand">("grade");
  const [lang, setLang] = useState<Lang>("en");
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [lastGrade, setLastGrade] = useState<any>(null);
  const [poolData, setPoolData] = useState<any>(null);
  const [poolingLoading, setPoolingLoading] = useState<boolean>(false);

  const runPoolingCalculation = async (gradeResult: any) => {
    if (!gradeResult) return;

    const gradeWeights: Record<string, number> = { A: 35, B: 45, C: 20 };
    if (Array.isArray(gradeResult?.grades)) {
      for (const g of gradeResult.grades) {
        if (g?.grade) {
          gradeWeights[g.grade] = Number(g.weight_kg || 0);
        }
      }
    }

    setPoolingLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/optimize-and-pool`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmer_name: "You",
          crop_type: gradeResult?.crop_type || "tomato",
          grade_weights: gradeWeights,
          max_radius_km: 15.0,
        }),
      });
      if (!res.ok) throw new Error("Pooling API failed");
      const data = await res.json();
      setPoolData(data);
    } catch (err) {
      console.error("Pooling error:", err);
    } finally {
      setPoolingLoading(false);
    }
  };

  const handleGraded = async (gradeResult: any) => {
    setLastGrade(gradeResult);
    await runPoolingCalculation(gradeResult);
  };

  const estRevenue = Number(lastGrade?.estimated_gross_revenue || 0);
  const totalPooledKg = Number(poolData?.total_pooled_weight_kg || 0);
  const extraProfit = Number(poolData?.comparison?.extra_farmer_profit || 0);
  const extraPct = Number(poolData?.comparison?.extra_profit_pct || 0);
  const activeCropName = lastGrade?.crop_type
    ? String(lastGrade.crop_type).replace(/_/g, " ")
    : "Ready to grade";

  const greeting =
    lang === "or" ? "ନମସ୍କାର!" : lang === "hi" ? "नमस्कार!" : "Namaskar!";

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#26211B] pb-28 lg:pb-12">
      <Header
        lang={lang}
        setLang={setLang}
        demoMode={demoMode}
        setDemoMode={setDemoMode}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Warm Welcome Row */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-2xl font-black text-[#2D4A36] tracking-tight">
              {greeting}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B6257] font-medium">
              Grade your harvest, pool with nearby farmers, and check 14-day Odisha mandi trends.
            </p>
          </div>
        </div>

        {/* Warm Harvest KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-[#E6DEC8] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#7A7063]">
              <span className="text-[11px] font-bold uppercase tracking-wide">Active Crop</span>
              <Sprout className="w-4 h-4 text-[#2D4A36]" />
            </div>
            <p className="text-lg font-black text-[#26211B] capitalize mt-2 truncate">
              {activeCropName}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#E6DEC8] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#7A7063]">
              <span className="text-[11px] font-bold uppercase tracking-wide">Est. Gross Value</span>
              <IndianRupee className="w-4 h-4 text-[#C86432]" />
            </div>
            <p className="text-lg font-black text-[#2D4A36] mt-2">
              {estRevenue > 0 ? `₹${estRevenue.toLocaleString("en-IN")}` : "—"}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#E6DEC8] shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between text-[#7A7063]">
              <span className="text-[11px] font-bold uppercase tracking-wide">Pooled Load</span>
              <Package className="w-4 h-4 text-[#2D4A36]" />
            </div>
            <p className="text-lg font-black text-[#26211B] mt-2">
              {totalPooledKg > 0 ? `${totalPooledKg} kg` : "—"}
            </p>
          </div>

          <div className="bg-[#2D4A36] text-white rounded-2xl p-4 shadow-sm flex flex-col justify-between border border-[#223829]">
            <div className="flex items-center justify-between text-[#D9E4DC]">
              <span className="text-[11px] font-bold uppercase tracking-wide">Extra Profit</span>
              <ArrowUpRight className="w-4 h-4 text-[#FDE68A]" />
            </div>
            <p className="text-lg font-black text-[#FDE68A] mt-2">
              {poolingLoading
                ? "Calculating..."
                : extraProfit > 0
                ? `+₹${extraProfit.toLocaleString("en-IN")} (${extraPct}%)`
                : "—"}
            </p>
          </div>
        </div>

        {/* Responsive Grid: Side-by-side on Desktop, Tabbed on Mobile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className={`lg:col-span-5 ${activeTab === "grade" ? "block" : "hidden lg:block"}`}>
            <CropGraderModule onGraded={handleGraded} lang={lang} />
          </div>

          <div className={`lg:col-span-7 ${activeTab === "pool" ? "block" : "hidden lg:block"}`}>
            <PoolingOptimizerModule
              poolData={poolData}
              lang={lang}
              onPoolUpdated={() => runPoolingCalculation(lastGrade)}
            />
          </div>

          <div className={`lg:col-span-12 ${activeTab === "demand" ? "block" : "hidden lg:block"}`}>
            <DemandForecasterModule lang={lang} />
          </div>
        </div>
      </main>

      {/* Mobile Floating Pill Navigation */}
      <nav className="lg:hidden fixed bottom-4 left-4 right-4 bg-[#FFFDF9]/95 backdrop-blur-md border border-[#DFD4B8] rounded-2xl shadow-xl z-40 p-1.5">
        <div className="grid grid-cols-3 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("grade")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === "grade"
                ? "bg-[#2D4A36] text-[#FDE68A] shadow-sm"
                : "text-[#6B6257] hover:bg-[#F3ECD8]"
            }`}
          >
            <Camera className="w-4 h-4 mb-0.5" />
            Grade
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("pool")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === "pool"
                ? "bg-[#2D4A36] text-[#FDE68A] shadow-sm"
                : "text-[#6B6257] hover:bg-[#F3ECD8]"
            }`}
          >
            <Users className="w-4 h-4 mb-0.5" />
            Pool
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("demand")}
            className={`flex flex-col items-center justify-center py-2.5 rounded-xl text-xs font-extrabold transition ${
              activeTab === "demand"
                ? "bg-[#2D4A36] text-[#FDE68A] shadow-sm"
                : "text-[#6B6257] hover:bg-[#F3ECD8]"
            }`}
          >
            <TrendingUp className="w-4 h-4 mb-0.5" />
            Demand
          </button>
        </div>
      </nav>
    </div>
  );
}