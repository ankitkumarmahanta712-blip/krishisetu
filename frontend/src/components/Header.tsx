"use client";

import React from "react";

export type HeaderLangCode = "en" | "or" | "hi";

interface HeaderProps {
  lang: HeaderLangCode;
  onChangeLang: (lang: HeaderLangCode) => void;
  districtLabel: string;
  voiceActive: boolean;
  onToggleVoice: () => void;
}

export default function Header({
  lang,
  onChangeLang,
  districtLabel,
  voiceActive,
  onToggleVoice,
}: HeaderProps) {
  return (
    <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 rounded-full bg-white/90 px-4 py-2.5 shadow-md backdrop-blur-md">
      <div className="flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-700 font-bold text-white">
          🌱
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-extrabold tracking-tight text-slate-900">
            KrishiSetu
          </span>
          <span className="text-slate-300">|</span>
          <span className="text-base font-bold text-emerald-700">
            FasalPool
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1 rounded-full bg-slate-100 p-1">
        {(
          [
            { code: "en", label: "EN" },
            { code: "or", label: "ଓଡ଼ିଆ" },
            { code: "hi", label: "हिन्दी" },
          ] as const
        ).map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => onChangeLang(item.code)}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              lang === item.code
                ? "bg-emerald-700 text-white shadow-sm"
                : "text-slate-700 hover:bg-white"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <span className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-bold text-slate-800">
        {districtLabel}
      </span>

      <button
        type="button"
        onClick={onToggleVoice}
        className={`rounded-full px-4 py-1.5 text-xs font-bold shadow-sm transition ${
          voiceActive
            ? "bg-emerald-700 text-white"
            : "border border-slate-200 bg-white text-slate-900 hover:bg-slate-50"
        }`}
      >
        💬 {voiceActive ? "AI Assistant Open" : "AI Voice Assistant"}
      </button>
    </header>
  );
}