"use client";
import { useEffect, useState } from "react";
import { Camera, Users, TrendingUp } from "lucide-react";
import Header from "@/components/Header";
import CropGraderModule from "@/components/CropGraderModule";
import PoolingOptimizerModule from "@/components/PoolingOptimizerModule";
import DemandForecasterModule from "@/components/DemandForecasterModule";
import { fetchDemandForecastAPI, gradeCropAPI, optimizePoolAPI } from "@/lib/api";
import { Lang, TRANSLATIONS } from "@/lib/i18n";

type Tab = "grade" | "pool" | "forecast";

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<Tab>("grade");
  const [demoMode, setDemoMode] = useState<boolean>(true);
  const [lang, setLang] = useState<Lang>("en");
  const [gradeResult, setGradeResult] = useState<any>(null);
  const [poolResult, setPoolResult] = useState<any>(null);
  const [poolLoading, setPoolLoading] = useState<boolean>(false);
  const [forecastData, setForecastData] = useState<any>(null);

  const t = TRANSLATIONS[lang];

  useEffect(() => {
    fetchDemandForecastAPI().then(setForecastData).catch(() => {});
  }, []);

  const handleGraded = async (res: any) => {
    setGradeResult(res);
    const weights: Record<string, number> = {};
    res.grades.forEach((g: any) => {
      weights[g.grade] = g.weight_kg;
    });
    setPoolLoading(true);
    try {
      const pooled = await optimizePoolAPI("Suresh Nayak", weights);
      setPoolResult(pooled);
    } finally {
      setPoolLoading(false);
    }
  };

  const handleToggleDemo = async () => {
    const next = !demoMode;
    setDemoMode(next);
    if (next && !gradeResult) {
      const sample = await gradeCropAPI(null, 100, true);
      await handleGraded(sample);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f2] pb-24">
      <Header
        demoMode={demoMode}
        onToggleDemo={handleToggleDemo}
        lang={lang}
        onChangeLang={setLang}
      />

      <main className="max-w-3xl mx-auto px-4 pt-4">
        {activeTab === "grade" && (
          <CropGraderModule
            demoMode={demoMode}
            gradeResult={gradeResult}
            onGraded={handleGraded}
            onProceedToPool={() => setActiveTab("pool")}
          />
        )}

        {activeTab === "pool" && (
          <PoolingOptimizerModule poolResult={poolResult} loading={poolLoading} />
        )}

        {activeTab === "forecast" && (
          <DemandForecasterModule forecastData={forecastData} />
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 shadow-lg">
        <div className="max-w-3xl mx-auto grid grid-cols-3">
          <button
            onClick={() => setActiveTab("grade")}
            className={`py-3 flex flex-col items-center gap-1 text-xs font-extrabold ${
              activeTab === "grade" ? "text-emerald-800 bg-emerald-50" : "text-slate-500"
            }`}
          >
            <Camera className="w-5 h-5" />
            <span>{t.navGrade}</span>
          </button>

          <button
            onClick={() => setActiveTab("pool")}
            className={`py-3 flex flex-col items-center gap-1 text-xs font-extrabold ${
              activeTab === "pool" ? "text-emerald-800 bg-emerald-50" : "text-slate-500"
            }`}
          >
            <Users className="w-5 h-5" />
            <span>{t.navPool}</span>
          </button>

          <button
            onClick={() => setActiveTab("forecast")}
            className={`py-3 flex flex-col items-center gap-1 text-xs font-extrabold ${
              activeTab === "forecast" ? "text-emerald-800 bg-emerald-50" : "text-slate-500"
            }`}
          >
            <TrendingUp className="w-5 h-5" />
            <span>{t.navDemand}</span>
          </button>
        </div>
      </nav>
    </div>
  );
}