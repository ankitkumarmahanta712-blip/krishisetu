"use client";
import { Sprout, Sparkles } from "lucide-react";
import { Lang, TRANSLATIONS } from "@/lib/i18n";

interface HeaderProps {
  demoMode: boolean;
  onToggleDemo: () => void;
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
}

export default function Header({ demoMode, onToggleDemo, lang, onChangeLang }: HeaderProps) {
  const t = TRANSLATIONS[lang];

  return (
    <header className="sticky top-0 z-30 bg-emerald-800 text-white shadow-md">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="bg-amber-400 text-emerald-950 p-2 rounded-xl">
            <Sprout className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold leading-tight">{t.appTitle}</h1>
            <p className="text-[11px] text-emerald-100">{t.appSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Language Switcher */}
          <div className="flex bg-emerald-900/80 rounded-lg p-0.5 text-[11px] font-bold">
            {(["en", "or", "hi"] as Lang[]).map((code) => (
              <button
                key={code}
                onClick={() => onChangeLang(code)}
                className={`px-2 py-1 rounded-md transition ${
                  lang === code ? "bg-white text-emerald-950" : "text-emerald-200 hover:text-white"
                }`}
              >
                {code === "en" ? "EN" : code === "or" ? "ଓଡ଼ିଆ" : "हिन्दी"}
              </button>
            ))}
          </div>

          <button
            onClick={onToggleDemo}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
              demoMode ? "bg-amber-400 text-emerald-950" : "bg-emerald-700 text-emerald-100"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {demoMode ? t.demoOn : t.demoOff}
          </button>
        </div>
      </div>
    </header>
  );
}