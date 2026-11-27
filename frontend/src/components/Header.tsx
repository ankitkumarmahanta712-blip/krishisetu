"use client";
import { Sprout, Sparkles } from "lucide-react";

interface HeaderProps {
  demoMode: boolean;
  onToggleDemo: () => void;
}

export default function Header({ demoMode, onToggleDemo }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-emerald-800 text-white shadow-md">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl">
            <Sprout className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold leading-tight">KrishiSetu</h1>
            <p className="text-xs text-emerald-100">AI Crop Grading & Farmer Pooling</p>
          </div>
        </div>

        <button
          onClick={onToggleDemo}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
            demoMode
              ? "bg-amber-400 text-emerald-950 ring-2 ring-white"
              : "bg-emerald-700 text-emerald-100 hover:bg-emerald-600"
          }`}
        >
          <Sparkles className="w-4 h-4" />
          {demoMode ? "Demo Mode: ON" : "Demo Mode"}
        </button>
      </div>
    </header>
  );
}