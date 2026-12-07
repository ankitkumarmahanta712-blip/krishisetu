"use client";
import { Sprout, Sparkles, MapPin } from "lucide-react";
import { Lang } from "@/lib/i18n";

interface HeaderProps {
  lang: Lang;
  setLang: (lang: Lang) => void;
  demoMode: boolean;
  setDemoMode: (val: boolean) => void;
}

export default function Header({ lang, setLang, demoMode, setDemoMode }: HeaderProps) {
  return (
    <header className="bg-[#FFFDF9]/95 backdrop-blur-md text-[#26211B] border-b border-[#E6DEC8] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#2D4A36] text-[#FDE68A] flex items-center justify-center shadow-sm">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-black leading-none tracking-tight text-[#2D4A36]">
                KrishiSetu
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-[#F3ECD8] text-[#785626] px-2.5 py-0.5 rounded-full border border-[#E6DEC8]">
                <MapPin className="w-2.5 h-2.5 text-[#C86432]" /> Odisha
              </span>
            </div>
            <p className="text-[11px] text-[#6B6257] font-semibold mt-0.5">
              AI Crop Grading &amp; Farmer Pooling
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="flex items-center bg-[#F3ECD8] border border-[#E6DEC8] p-1 rounded-xl text-xs font-extrabold">
            {(["en", "or", "hi"] as Lang[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  lang === code
                    ? "bg-[#2D4A36] text-white shadow-sm"
                    : "text-[#5C5346] hover:text-[#26211B]"
                }`}
              >
                {code === "en" ? "EN" : code === "or" ? "ଓଡ଼ିଆ" : "हिन्दी"}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDemoMode(!demoMode)}
            className={`flex items-center gap-1.5 text-xs font-extrabold px-3 py-2 rounded-xl transition shadow-sm ${
              demoMode
                ? "bg-[#C86432] hover:bg-[#B05427] text-white"
                : "bg-[#F3ECD8] hover:bg-[#E8DEC3] text-[#2D4A36] border border-[#DFD4B8]"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Demo:</span> {demoMode ? "ON" : "OFF"}
          </button>
        </div>
      </div>
    </header>
  );
}