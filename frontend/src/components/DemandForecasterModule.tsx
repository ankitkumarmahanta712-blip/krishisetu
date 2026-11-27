"use client";
import { TrendingUp, Calendar } from "lucide-react";

export default function DemandForecasterModule({ forecastData }: { forecastData: any }) {
  if (!forecastData) {
    return <div className="bg-white rounded-2xl p-6 text-center text-slate-600">Loading 14-day Odisha forecast...</div>;
  }

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-100">
        <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-lg">
          <Calendar className="w-5 h-5" /> 14-Day Crop Demand Forecast
        </div>
        <p className="text-xs text-slate-600 mt-0.5">{forecastData.region}</p>
      </div>

      {forecastData.forecasts.map((item: any) => {
        const isUp = item.trend_pct.startsWith("+");
        const maxP = Math.max(...item.daily_prices);

        return (
          <div key={item.crop_en} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">{item.crop_en}</h3>
                <p className="text-xs text-slate-600 mt-0.5">{item.driver}</p>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-xs font-extrabold flex items-center gap-1 ${
                  isUp ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-700"
                }`}
              >
                <TrendingUp className="w-3.5 h-3.5" /> {item.trend_pct}
              </span>
            </div>

            <div className="flex items-end gap-1 h-14 pt-2">
              {item.daily_prices.map((p: number, idx: number) => (
                <div
                  key={idx}
                  title={`Day ${idx + 1}: ₹${p}/kg`}
                  className={`flex-1 rounded-t ${isUp ? "bg-emerald-500" : "bg-amber-400"}`} style={{ height: `${Math.max((p / maxP) * 100, 20)}%` }}
                />
              ))}
            </div>

            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Today: ₹{item.current_price}/kg</span>
              <span className="text-emerald-800">Day 14: ₹{item.projected_price_14d}/kg</span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs font-bold text-emerald-950">
              {item.advice_en}
            </div>
          </div>
        );
      })}
    </section>
  );
}