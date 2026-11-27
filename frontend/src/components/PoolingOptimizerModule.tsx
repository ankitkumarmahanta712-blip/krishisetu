"use client";
import { Users, Truck, TrendingUp, MapPin } from "lucide-react";

interface Props {
  poolResult: any;
  loading: boolean;
}

export default function PoolingOptimizerModule({ poolResult, loading }: Props) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center font-bold text-emerald-800">
        Matching nearby farmers & Bhubaneswar/Cuttack/Puri buyers...
      </div>
    );
  }

  if (!poolResult) {
    return (
      <div className="bg-white rounded-2xl p-6 text-center text-slate-600">
        Grade your crop first to unlock farmer pooling & net profit optimization.
      </div>
    );
  }

  const cmp = poolResult.middleman_comparison;

  return (
    <section className="space-y-4">
      <div className="bg-emerald-900 text-white rounded-2xl p-4 shadow-md space-y-3">
        <div>
          <p className="text-xs uppercase tracking-wide text-emerald-200 font-bold">Extra Farmer Profit</p>
          <h2 className="text-3xl font-black text-amber-300">
            +₹{cmp.extra_farmer_profit.toLocaleString("en-IN")} ({cmp.extra_profit_pct}%)
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-sm">
          <div className="bg-emerald-950/60 p-3 rounded-xl border border-emerald-700">
            <p className="text-xs text-emerald-200">Traditional Middleman</p>
            <p className="text-lg font-extrabold line-through text-red-300">
              ₹{cmp.traditional_total.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-emerald-300">Flat ₹{cmp.flat_rate_per_kg}/kg</p>
          </div>
          <div className="bg-emerald-800 p-3 rounded-xl border-2 border-amber-400">
            <p className="text-xs text-amber-200 font-bold">AI Direct + Pooled Net</p>
            <p className="text-xl font-black text-white">
              ₹{cmp.ai_direct_net.toLocaleString("en-IN")}
            </p>
            <p className="text-[11px] text-emerald-100">
              After ₹{cmp.shared_transport_cost} shared transport
            </p>
          </div>
        </div>

        <div className="bg-emerald-950/50 rounded-xl p-2.5 text-xs text-emerald-100 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{cmp.consumer_price_drop_info}</span>
        </div>
      </div>

      {poolResult.allocations.map((alloc: any) => (
        <div key={alloc.grade} className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-100 space-y-3">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">
                Grade {alloc.grade} • {alloc.buyer.buyer_type}
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1">{alloc.buyer.name}</h3>
              <p className="text-xs text-slate-600 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {alloc.buyer.city} ({alloc.buyer.distance_km} km) • MOQ: {alloc.buyer.moq_kg} kg
              </p>
            </div>
            <div className="text-right">
              <div className="text-lg font-black text-emerald-700">₹{alloc.buyer.offered_price_per_kg}/kg</div>
              <div className="text-[11px] text-slate-500 flex items-center justify-end gap-1">
                <Truck className="w-3 h-3" /> ₹{alloc.total_transport_cost} total
              </div>
            </div>
          </div>

          {alloc.pooling_triggered && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs font-semibold text-amber-950 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-700 shrink-0" />
              Auto-Pooled +{alloc.pooled_extra_kg} kg from nearby farmers (within 10 km) to hit {alloc.buyer.moq_kg} kg MOQ!
            </div>
          )}

          <div className="divide-y divide-slate-100 border rounded-xl overflow-hidden">
            {alloc.pool_members.map((m: any, idx: number) => (
              <div
                key={idx}
                className={`p-2.5 flex items-center justify-between text-xs ${ m.is_current_farmer ? "bg-emerald-50 font-bold" : "bg-white" }`} > <div> <span className="text-slate-900">{m.farmer_name}</span> <span className="text-slate-500 ml-1"> ({m.village}{m.distance_km > 0 ? ` • ${m.distance_km} km` : ""})
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-slate-800">{m.contributed_kg} kg ({m.share_pct}%)</div>
                  <div className="text-emerald-700 font-extrabold">Net: ₹{m.net_payout}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}