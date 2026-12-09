"use client";
import { useEffect, useState } from "react";
import { Calendar, MapPin, TrendingUp, Loader2, LocateFixed, Mic, MicOff, Radio } from "lucide-react";
import { fetchDemandForecastAPI } from "@/lib/api";
import { Lang } from "@/lib/i18n";

const ODISHA_DISTRICTS = [
  "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh",
  "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur",
  "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Keonjhar",
  "Khordha (Bhubaneswar)", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur",
  "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh",
];

const LABELS: Record<string, any> = {
  en: {
    title: "14-Day Crop Demand Forecast",
    useGps: "GPS",
    speakDistrict: "Speak",
    listening: "Listening...",
    chooseDistrict: "-- Or choose any of the 30 Odisha Districts --",
    loading: "Loading 14-day market stats...",
    demand: "Demand",
    advice: "Farmer Advice:",
    liveBadge: "Live Mandi Price",
    refBadge: "Reference Data",
    blocked: "Location access was blocked. Allow GPS or pick any Odisha district above.",
  },
  or: {
    title: "୧୪-ଦିନିଆ ଫସଲ ଚାହିଦା ପୂର୍ବାନୁମାନ",
    useGps: "GPS",
    speakDistrict: "କୁହନ୍ତୁ",
    listening: "ଶୁଣୁଛି...",
    chooseDistrict: "-- ଓଡ଼ିଶାର ୩୦ଟି ଜିଲ୍ଲାରୁ ବାଛନ୍ତୁ --",
    loading: "ବଜାର ତଥ୍ୟ ଲୋଡ୍ ହେଉଛି...",
    demand: "ଚାହିଦା",
    advice: "କୃଷକ ପରାମର୍ଶ:",
    liveBadge: "ଲାଇଭ୍ ମଣ୍ଡି ଦର",
    refBadge: "ସନ୍ଦର୍ଭ ତଥ୍ୟ",
    blocked: "ଲୋକେସନ୍ ବନ୍ଦ ଅଛି। GPS ଅନୁମତି ଦିଅନ୍ତୁ କିମ୍ବା ଜିଲ୍ଲା ବାଛନ୍ତୁ।",
  },
  hi: {
    title: "14-दिन का फसल मांग पूर्वानुमान",
    useGps: "GPS",
    speakDistrict: "बोलें",
    listening: "सुन रहा हूँ...",
    chooseDistrict: "-- ओडिशा के 30 जिलों में से चुनें --",
    loading: "बाजार डेटा लोड हो रहा है...",
    demand: "मांग",
    advice: "किसान सलाह:",
    liveBadge: "लाइव मंडी भाव",
    refBadge: "अनुमानित डेटा",
    blocked: "लोकेशन अनुमति बंद है। GPS चालू करें या ऊपर से जिला चुनें।",
  },
};

interface Props {
  lang?: Lang;
  forecastData?: any;
}

export default function DemandForecasterModule({ lang = "en" }: Props) {
  const t = LABELS[lang] || LABELS.en;
  const [locationLabel, setLocationLabel] = useState<string>("Detecting your district...");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
  const [locating, setLocating] = useState<boolean>(false);
  const [listening, setListening] = useState<boolean>(false);
  const [permissionDenied, setPermissionDenied] = useState<boolean>(false);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const loadForecastFor = async (loc: string) => {
    setLoading(true);
    try {
      const res = await fetchDemandForecastAPI(loc);
      setData(res);
      setLocationLabel(res.region || loc);
    } catch {
      console.warn("Could not load demand forecast from backend.");
    } finally {
      setLoading(false);
    }
  };

  const detectUserLocation = () => {
    if (!navigator.geolocation) {
      setPermissionDenied(true);
      loadForecastFor("Odisha");
      return;
    }

    setLocating(true);
    setPermissionDenied(false);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const geo = await geoRes.json();
          const addr = geo.address || {};
          const district =
            addr.state_district || addr.city || addr.town || addr.county || "Odisha";
          const state = addr.state || "Odisha";
          await loadForecastFor(`${district}, ${state}`);
        } catch {
          await loadForecastFor("Odisha");
        } finally {
          setLocating(false);
        }
      },
      () => {
        setPermissionDenied(true);
        setLocating(false);
        setLocationLabel("Select any district in Odisha below");
        loadForecastFor("Odisha");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const startVoiceDistrict = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input works best in Google Chrome or Microsoft Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "hi" ? "hi-IN" : lang === "or" ? "or-IN" : "en-IN";
    recognition.interimResults = false;
    setListening(true);

    recognition.onresult = (event: any) => {
      const spoken = String(event.results[0][0].transcript || "").toLowerCase();
      const matched = ODISHA_DISTRICTS.find((d) =>
        spoken.includes(d.toLowerCase().split(" ")[0])
      );
      if (matched) {
        setSelectedDistrict(matched);
        loadForecastFor(`${matched}, Odisha`);
      } else {
        loadForecastFor(`${spoken}, Odisha`);
      }
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  useEffect(() => {
    detectUserLocation();
  }, []);

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    if (district) loadForecastFor(`${district}, Odisha`);
  };

  return (
    <section className="space-y-4">
      <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3.5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-700" />
              {t.title}
            </h2>
            <p className="text-xs text-slate-600 flex items-center gap-1 mt-1 font-medium">
              <MapPin className="w-3.5 h-3.5 text-emerald-700" />
              <span>{locating ? "Asking for location permission..." : locationLabel}</span>
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={startVoiceDistrict}
              className={`flex items-center gap-1 text-xs font-extrabold px-3 py-2 rounded-xl border transition ${
                listening
                  ? "bg-red-100 text-red-700 border-red-200 animate-pulse"
                  : "bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200"
              }`}
            >
              {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
              {listening ? t.listening : t.speakDistrict}
            </button>

            <button
              type="button"
              onClick={detectUserLocation}
              disabled={locating}
              className="flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold px-3 py-2 rounded-xl transition"
            >
              {locating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <LocateFixed className="w-3.5 h-3.5" />}
              {t.useGps}
            </button>
          </div>
        </div>

        <select
          value={selectedDistrict}
          onChange={(e) => handleDistrictChange(e.target.value)}
          className="w-full text-xs font-extrabold bg-slate-50 text-slate-900 border border-slate-200 px-3.5 py-2.5 rounded-xl outline-none focus:border-emerald-700 cursor-pointer"
        >
          <option value="">{t.chooseDistrict}</option>
          {ODISHA_DISTRICTS.map((d) => (
            <option key={d} value={d}>
              {d}, Odisha
            </option>
          ))}
        </select>

        {permissionDenied && (
          <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 font-medium">
            {t.blocked}
          </p>
        )}
      </div>

      {loading && (
        <div className="bg-white rounded-3xl p-6 text-center text-sm font-bold text-emerald-800 border border-slate-200">
          {t.loading}
        </div>
      )}

      {!loading && data?.forecasts?.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.forecasts.map((item: any, idx: number) => {
            const maxPrice = Math.max(...(item.daily_prices || [item.predicted_price_14d]));
            const isLive = String(item.price_source || "").toLowerCase().includes("live agmarknet");

            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 flex flex-col justify-between space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-black text-slate-900">{item.crop}</h3>
                    <div className="flex items-center gap-1.5 flex-wrap mt-1">
                      <span className="inline-block text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                        {t.demand}: {item.demand_level}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                          isLive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-100 text-slate-600"
                        }`}
                        title={item.price_source}
                      >
                        <Radio className={`w-2.5 h-2.5 ${isLive ? "text-emerald-600 animate-pulse" : "text-slate-400"}`} />
                        {isLive ? t.liveBadge : t.refBadge}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-emerald-700 flex items-center justify-end gap-1">
                      <TrendingUp className="w-4 h-4" /> +{item.change_pct}%
                    </div>
                    <div className="text-xs text-slate-600 font-semibold">
                      ₹{item.current_price}/kg → <strong className="text-slate-900">₹{item.predicted_price_14d}/kg</strong>
                    </div>
                  </div>
                </div>

                {item.daily_prices && (
                  <div className="flex items-end gap-1 h-14 pt-2">
                    {item.daily_prices.map((p: number, dayIdx: number) => (
                      <div key={dayIdx} className="flex-1 flex flex-col items-center">
                        <div
                          className="w-full bg-emerald-600 rounded-t-sm"
                          style={{ height: `${Math.max(20, Math.round((p / maxPrice) * 48))}px` }}
                          title={`Day ${dayIdx + 1}: ₹${p}/kg`}
                        />
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 leading-relaxed">
                  <strong>{t.advice}</strong> {item.advice}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}