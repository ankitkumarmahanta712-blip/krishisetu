"use client";
import Link from "next/link";
import { Sprout, ArrowDown } from "lucide-react";
import { Lang } from "@/lib/i18n";

interface Props {
  lang: Lang;
  setLang: (l: Lang) => void;
  demoMode: boolean;
  setDemoMode: (d: boolean) => void;
}

const NAV_TEXT: Record<Lang, any> = {
  en: {
    home: "Home",
    ecosystem: "Ecosystem",
    opportunities: "Opportunities",
    ai: "FasalPool AI",
    workspace: "Grader & Pool",
    demo: "Demo Mode",
    live: "Live Mode",
    cta: "Grade & Pool",
  },
  or: {
    home: "ହୋମ୍",
    ecosystem: "ବ୍ୟବସ୍ଥା",
    opportunities: "ବଜାର ସୁଯୋଗ",
    ai: "ଫସଲପୁଲ୍ AI",
    workspace: "ଗ୍ରେଡର୍ ଓ ପୁଲ୍",
    demo: "ଡେମୋ ମୋଡ୍",
    live: "ଲାଇଭ୍ ମୋଡ୍",
    cta: "ଗ୍ରେଡ୍ ଓ ପୁଲ୍",
  },
  hi: {
    home: "होम",
    ecosystem: "इकोसिस्टम",
    opportunities: "बाज़ार अवसर",
    ai: "फसलपूल AI",
    workspace: "ग्रेडर व पूल",
    demo: "डेमो मोड",
    live: "लाइव मोड",
    cta: "ग्रेड व पूल",
  },
};

export default function Header({ lang, setLang, demoMode, setDemoMode }: Props) {
  const t = NAV_TEXT[lang] || NAV_TEXT.en;

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
            <Sprout className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-black tracking-tight text-slate-900">
              Fasal<span className="text-emerald-700">Pool</span>
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
              {lang === "or" ? "ଓଡ଼ିଶା" : lang === "hi" ? "ओडिशा" : "Odisha"}
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7 text-xs font-bold text-slate-600">
          <a href="#top" className="hover:text-emerald-700 transition">
            {t.home}
          </a>
          <a href="#ecosystem" className="hover:text-emerald-700 transition">
            {t.ecosystem}
          </a>
          <a href="#opportunities" className="hover:text-emerald-700 transition">
            {t.opportunities}
          </a>
          <a href="#ai-assistant" className="hover:text-emerald-700 transition">
            {t.ai}
          </a>
          <a href="#workspace" className="hover:text-emerald-700 transition">
            {t.workspace}
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-extrabold">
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
                onClick={() => setLang(item.code)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  lang === item.code
                    ? "bg-emerald-700 text-white shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDemoMode(!demoMode)}
            className="hidden sm:inline-flex items-center px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 transition"
          >
            {demoMode ? t.demo : t.live}
          </button>

          <a
            href="#workspace"
            className="inline-flex items-center gap-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-extrabold px-4 py-2 rounded-xl shadow-xs transition"
          >
            {t.cta} <ArrowDown className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </header>
  );
}