"use client";
import { useState } from "react";
import { Camera, Upload, ArrowRight, CheckCircle2 } from "lucide-react";
import { gradeCropAPI } from "@/lib/api";

interface Props {
  demoMode: boolean;
  onGraded: (result: any) => void;
  gradeResult: any;
  onProceedToPool: () => void;
}

export default function CropGraderModule({
  demoMode,
  onGraded,
  gradeResult,
  onProceedToPool,
}: Props) {
  const [weightKg, setWeightKg] = useState<number>(100);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  };

  const handleGrade = async (useDemoSample = false) => {
    setLoading(true);
    try {
      const res = await gradeCropAPI(useDemoSample ? null : file, weightKg, useDemoSample || demoMode);
      onGraded(res);
    } catch {
      alert("Could not reach FastAPI backend on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-emerald-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-lg font-extrabold text-emerald-950">1. AI Crop Grading</h2>
            <p className="text-xs text-slate-600">
              Capture or upload a tomato harvest photo for Grade A / B / C split
            </p>
          </div>
          <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-full">
            Tomato
          </span>
        </div>

        <label className="block text-sm font-bold text-slate-800 mb-1">
          Total Harvest Weight (kg)
        </label>
        <input
          type="number"
          min={10}
          max={2000}
          value={weightKg}
          onChange={(e) => setWeightKg(Number(e.target.value) || 0)}
          className="w-full text-2xl font-extrabold p-3 rounded-xl border-2 border-emerald-300 focus:border-emerald-600 outline-none mb-4 text-slate-900"
        />

        <div className="grid grid-cols-2 gap-3 mb-3">
          <label className="flex flex-col items-center justify-center gap-1.5 bg-emerald-50 border-2 border-dashed border-emerald-400 rounded-xl p-4 cursor-pointer active:scale-95 transition">
            <Camera className="w-7 h-7 text-emerald-700" />
            <span className="text-sm font-bold text-emerald-900">Camera</span>
            <input type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
          </label>

          <label className="flex flex-col items-center justify-center gap-1.5 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-4 cursor-pointer active:scale-95 transition">
            <Upload className="w-7 h-7 text-slate-700" />
            <span className="text-sm font-bold text-slate-800">Upload Photo</span>
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        {previewUrl && (
          <img src={previewUrl} alt="Harvest preview" className="w-full h-44 object-cover rounded-xl mb-3 border" />
        )}

        <div className="flex gap-2">
          <button
            onClick={() => handleGrade(false)}
            disabled={loading}
            className="flex-1 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold py-3.5 rounded-xl text-base shadow"
          >
            {loading ? "Analyzing Crop..." : "Grade My Harvest"}
          </button>

          {demoMode && (
            <button
              onClick={() => handleGrade(true)}
              disabled={loading}
              className="bg-amber-400 hover:bg-amber-500 text-emerald-950 font-extrabold px-4 py-3.5 rounded-xl text-sm shadow"
            >
              Sample
            </button>
          )}
        </div>
      </div>

      {gradeResult && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border-2 border-emerald-500 space-y-4">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> {gradeResult.engine} ({Math.round(gradeResult.confidence * 100)}%)
            </span>
            <h3 className="text-lg font-extrabold mt-1 text-slate-900">
              Estimated Value: ₹{gradeResult.estimated_gross_revenue.toLocaleString("en-IN")}
            </h3>
          </div>

          <div className="space-y-3">
            {gradeResult.grades.map((g: any) => {
              const barColor =
                g.grade === "A" ? "bg-emerald-600" : g.grade === "B" ? "bg-amber-500" : "bg-orange-600";
              return (
                <div key={g.grade} className="p-3 rounded-xl border border-slate-200 bg-slate-50">
                  <div className="flex justify-between items-center mb-1">
                    <div>
                      <span className="font-extrabold text-sm text-slate-900">{g.label || g.label_en}</span>
                      <p className="text-xs text-slate-600">{g.buyer_segment}</p>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-base text-emerald-900">
                        {g.weight_kg} kg × ₹{g.price_per_kg}
                      </div>
                      <div className="text-xs font-bold text-emerald-700">
                        = ₹{g.gross_value.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
                    <div className={`${barColor} h-2.5`} style={{ width: `${g.percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>

          <button
            onClick={onProceedToPool}
            className="w-full flex items-center justify-center gap-2 bg-emerald-800 text-white font-extrabold py-3.5 rounded-xl text-base shadow"
          >
            Find Bulk Buyers & Pool Produce <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </section>
  );
}