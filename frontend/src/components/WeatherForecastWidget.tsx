"use client";
import { useEffect, useState } from "react";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudDrizzle,
  Droplets,
  Wind,
  Umbrella,
  MapPin,
  Sprout,
  RefreshCw,
} from "lucide-react";
import { WeatherCondition } from "@/components/WeatherSkyAnimation";
import { Lang } from "@/lib/i18n";

interface DistrictCoord {
  name: string;
  orName: string;
  hiName: string;
  lat: number;
  lon: number;
}

const ODISHA_DISTRICTS: DistrictCoord[] = [
  { name: "Bhubaneswar (Khordha)", orName: "ଭୁବନେଶ୍ୱର (ଖୋର୍ଦ୍ଧା)", hiName: "भुवनेश्वर (खुर्दा)", lat: 20.2961, lon: 85.8245 },
  { name: "Cuttack", orName: "କଟକ", hiName: "कटक", lat: 20.4625, lon: 85.8830 },
  { name: "Puri", orName: "ପୁରୀ", hiName: "पुरी", lat: 19.8135, lon: 85.8312 },
  { name: "Sambalpur", orName: "ସମ୍ବଲପୁର", hiName: "संबलपुर", lat: 21.4669, lon: 83.9812 },
  { name: "Berhampur (Ganjam)", orName: "ବ୍ରହ୍ମପୁର (ଗଞ୍ଜାମ)", hiName: "बरहमपुर (गंजाम)", lat: 19.3150, lon: 84.7941 },
  { name: "Balasore", orName: "ବାଲେଶ୍ୱର", hiName: "बालासोर", lat: 21.4934, lon: 86.9135 },
  { name: "Bargarh", orName: "ବରଗଡ଼", hiName: "बरगढ़", lat: 21.3350, lon: 83.6194 },
  { name: "Koraput", orName: "କୋରାପୁଟ", hiName: "कोरापुट", lat: 18.8135, lon: 82.7123 },
];

interface DailyForecast {
  date: string;
  code: number;
  maxTemp: number;
  minTemp: number;
  rainProb: number;
}

interface WeatherSnapshot {
  temp: number;
  feelsLike: number;
  humidity: number;
  windKmh: number;
  code: number;
  daily: DailyForecast[];
}

interface Props {
  lang: Lang;
  weather: WeatherCondition;
  setWeather: (w: WeatherCondition) => void;
}

const LABELS: Record<Lang, any> = {
  en: {
    badge: "Live Odisha Agromet Advisory",
    title: "Farm Weather & Spray Window",
    humidity: "Humidity",
    wind: "Wind Speed",
    rainChance: "Rain Chance",
    feelsLike: "Feels like",
    forecast5d: "5-Day Harvest & Spray Outlook",
    clear: "Clear Sky",
    cloudy: "Partly Cloudy",
    drizzle: "Light Drizzle",
    rain: "Rain / Showers",
    btnClear: "Clear",
    btnCloudy: "Cloudy",
    btnRain: "Rain",
    adviceDry: "Ideal dry window for pesticide/fungicide spraying, grain drying & morning harvest.",
    adviceHumid: "High humidity (>80%): Watch for Paddy Blast & Blight. Spray preventive bio-fungicide.",
    adviceRain: "Rain expected: Pause foliar spraying, clear field drainage channels & cover harvested crates.",
  },
  or: {
    badge: "ଲାଇଭ୍ ଓଡ଼ିଶା କୃଷି ପାଣିପାଗ ସୂଚନା",
    title: "ଚାଷ ପାଣିପାଗ ଏବଂ ସ୍ପ୍ରେ ସମୟ",
    humidity: "ଆର୍ଦ୍ରତା",
    wind: "ପବନ ବେଗ",
    rainChance: "ବର୍ଷା ସମ୍ଭାବନା",
    feelsLike: "ଅନୁଭୂତ ତାପମାତ୍ରା",
    forecast5d: "୫-ଦିନିଆ ଅମଳ ଓ ସ୍ପ୍ରେ ପୂର୍ବାନୁମାନ",
    clear: "ନିର୍ମଳ ଆକାଶ",
    cloudy: "ଆଂଶିକ ମେଘୁଆ",
    drizzle: "ଝିପିଝିପି ବର୍ଷା",
    rain: "ବର୍ଷା ସମ୍ଭାବନା",
    btnClear: "ନିର୍ମଳ",
    btnCloudy: "ମେଘୁଆ",
    btnRain: "ବର୍ଷା",
    adviceDry: "ଔଷଧ ସ୍ପ୍ରେ, ଧାନ ଶୁଖାଇବା ଏବଂ ସକାଳ ଅମଳ ପାଇଁ ଉପଯୁକ୍ତ ଶୁଖିଲା ପାଗ।",
    adviceHumid: "ଅଧିକ ଆର୍ଦ୍ରତା (>୮୦%): ଧାନ ବ୍ଲାଷ୍ଟ ଓ ପତ୍ରପୋଡ଼ା ପ୍ରତି ସତର୍କ ରୁହନ୍ତୁ।",
    adviceRain: "ବର୍ଷା ସମ୍ଭାବନା ଅଛି: ପତ୍ରରେ ସ୍ପ୍ରେ ବନ୍ଦ ରଖନ୍ତୁ, ଜଳ ନିଷ୍କାସନ ନାଳ ସଫା କରନ୍ତୁ ଓ ଅମଳ ଫସଲ ଘୋଡ଼ାଇ ରଖନ୍ତୁ।",
  },
  hi: {
    badge: "लाइव ओडिशा कृषि मौसम सलाह",
    title: "खेती मौसम और छिड़काव विंडो",
    humidity: "नमी",
    wind: "हवा की गति",
    rainChance: "बारिश की संभावना",
    feelsLike: "महसूस तापमान",
    forecast5d: "5-दिन का कटाई और छिड़काव पूर्वानुमान",
    clear: "साफ़ आसमान",
    cloudy: "आंशिक बादल",
    drizzle: "हल्की बूंदाबांदी",
    rain: "बारिश / बौछार",
    btnClear: "साफ़",
    btnCloudy: "बादल",
    btnRain: "बारिश",
    adviceDry: "कीटनाशक छिड़काव, अनाज सुखाने और सुबह की कटाई के लिए अनुकूल सूखा मौसम।",
    adviceHumid: "अधिक नमी (>80%): धान ब्लास्ट और झुलसा रोग से सावधान रहें, सुरक्षात्मक छिड़काव करें।",
    adviceRain: "बारिश की संभावना: पत्तियों पर छिड़काव रोकें, जल निकासी नालियां साफ़ करें और उपज ढक कर रखें।",
  },
};

function mapCodeToCondition(code: number): WeatherCondition {
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 99)) return "rain";
  if (code >= 2 && code <= 48) return "cloudy";
  return "clear";
}

function getWeatherVisual(code: number, t: any) {
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 99)) {
    return { label: t.rain, Icon: CloudRain, color: "text-sky-700 bg-sky-100" };
  }
  if (code >= 51 && code <= 57) {
    return { label: t.drizzle, Icon: CloudDrizzle, color: "text-blue-700 bg-blue-100" };
  }
  if (code >= 2 && code <= 48) {
    return { label: t.cloudy, Icon: Cloud, color: "text-slate-700 bg-slate-200/80" };
  }
  return { label: t.clear, Icon: Sun, color: "text-amber-600 bg-amber-100" };
}

export default function WeatherForecastWidget({ lang, weather: activeSky, setWeather }: Props) {
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [snapshot, setSnapshot] = useState<WeatherSnapshot>({
    temp: 28,
    feelsLike: 29,
    humidity: 64,
    windKmh: 11,
    code: 1,
    daily: [
      { date: "Today", code: 1, maxTemp: 29, minTemp: 18, rainProb: 10 },
      { date: "Wed", code: 2, maxTemp: 28, minTemp: 17, rainProb: 15 },
      { date: "Thu", code: 1, maxTemp: 29, minTemp: 18, rainProb: 5 },
      { date: "Fri", code: 3, maxTemp: 27, minTemp: 18, rainProb: 25 },
      { date: "Sat", code: 1, maxTemp: 28, minTemp: 17, rainProb: 10 },
    ],
  });

  const t = LABELS[lang] || LABELS.en;
  const district = ODISHA_DISTRICTS[selectedIdx];

  useEffect(() => {
    let cancelled = false;

    async function loadWeather() {
      setLoading(true);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${district.lat}&longitude=${district.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=5`;
        const res = await fetch(url);
        if (!res.ok) throw new Error("Weather fetch failed");
        const data = await res.json();
        if (cancelled) return;

        const cur = data?.current || {};
        const d = data?.daily || {};
        const liveCode = Number(cur.weather_code ?? 1);
        setWeather(mapCodeToCondition(liveCode));

        const days: DailyForecast[] = (d.time || []).slice(0, 5).map((iso: string, i: number) => {
          const dt = new Date(iso + "T00:00:00");
          const label =
            i === 0
              ? lang === "or"
                ? "ଆଜି"
                : lang === "hi"
                ? "आज"
                : "Today"
              : dt.toLocaleDateString(lang === "hi" ? "hi-IN" : "en-IN", { weekday: "short" });
          return {
            date: label,
            code: Number(d.weather_code?.[i] ?? 1),
            maxTemp: Math.round(Number(d.temperature_2m_max?.[i] ?? 29)),
            minTemp: Math.round(Number(d.temperature_2m_min?.[i] ?? 18)),
            rainProb: Number(d.precipitation_probability_max?.[i] ?? 10),
          };
        });

        setSnapshot({
          temp: Math.round(Number(cur.temperature_2m ?? 28)),
          feelsLike: Math.round(Number(cur.apparent_temperature ?? 29)),
          humidity: Math.round(Number(cur.relative_humidity_2m ?? 64)),
          windKmh: Math.round(Number(cur.wind_speed_10m ?? 11)),
          code: liveCode,
          daily: days.length ? days : snapshot.daily,
        });
      } catch {
        // Keep clean fallback
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadWeather();
    return () => {
      cancelled = true;
    };
  }, [selectedIdx, lang]);

  const effectiveCode =
    activeSky === "rain" ? 61 : activeSky === "cloudy" ? 2 : snapshot.code >= 51 ? 1 : snapshot.code;
  const currentVisual = getWeatherVisual(effectiveCode, t);
  const CurrentIcon = currentVisual.Icon;
  const todayRain = activeSky === "rain" ? Math.max(70, snapshot.daily[0]?.rainProb ?? 70) : snapshot.daily[0]?.rainProb ?? 10;

  const advisoryText =
    activeSky === "rain" || todayRain >= 45
      ? t.adviceRain
      : snapshot.humidity >= 80
      ? t.adviceHumid
      : t.adviceDry;

  return (
    <section
      id="weather"
      className="bg-white/90 backdrop-blur-md rounded-3xl p-6 border border-emerald-100 shadow-sm space-y-5"
    >
      {/* Header, Sky Condition Switcher & District Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-0.5 rounded-full">
            {t.badge}
            {loading && <RefreshCw className="w-3 h-3 animate-spin text-emerald-700" />}
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-1.5">{t.title}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-[11px] font-extrabold">
            {(
              [
                { key: "clear", label: t.btnClear },
                { key: "cloudy", label: t.btnCloudy },
                { key: "rain", label: t.btnRain },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setWeather(opt.key)}
                className={`px-2.5 py-1 rounded-lg transition ${
                  activeSky === opt.key
                    ? "bg-emerald-700 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2">
            <MapPin className="w-4 h-4 text-emerald-700 shrink-0" />
            <select
              value={selectedIdx}
              onChange={(e) => setSelectedIdx(Number(e.target.value))}
              className="text-xs font-extrabold text-slate-800 bg-transparent outline-none cursor-pointer"
            >
              {ODISHA_DISTRICTS.map((d, idx) => (
                <option key={d.name} value={idx}>
                  {lang === "or" ? d.orName : lang === "hi" ? d.hiName : d.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Current Conditions + Metrics + 5-Day Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-4 bg-gradient-to-br from-emerald-800 to-emerald-950 text-white rounded-2xl p-5 flex items-center justify-between shadow-sm">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold bg-white/15 px-2.5 py-0.5 rounded-full">
              {currentVisual.label}
            </span>
            <div className="text-4xl font-black text-amber-300 mt-2">{snapshot.temp}°C</div>
            <p className="text-xs text-emerald-100 font-medium mt-1">
              {t.feelsLike} {snapshot.feelsLike}°C
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center">
            <CurrentIcon className="w-8 h-8 text-amber-300" />
          </div>
        </div>

        <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-2.5 text-xs">
          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
            <span className="font-bold text-slate-600 flex items-center gap-1.5">
              <Droplets className="w-4 h-4 text-sky-600" /> {t.humidity}
            </span>
            <span className="font-black text-slate-900">{snapshot.humidity}%</span>
          </div>

          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
            <span className="font-bold text-slate-600 flex items-center gap-1.5">
              <Wind className="w-4 h-4 text-emerald-600" /> {t.wind}
            </span>
            <span className="font-black text-slate-900">{snapshot.windKmh} km/h</span>
          </div>

          <div className="bg-slate-50/90 border border-slate-200/80 rounded-2xl px-3.5 py-2.5 flex items-center justify-between">
            <span className="font-bold text-slate-600 flex items-center gap-1.5">
              <Umbrella className="w-4 h-4 text-indigo-600" /> {t.rainChance}
            </span>
            <span className="font-black text-slate-900">{todayRain}%</span>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 block">
            {t.forecast5d}
          </span>
          <div className="grid grid-cols-5 gap-2">
            {snapshot.daily.map((day, idx) => {
              const vis = getWeatherVisual(day.code, t);
              const DayIcon = vis.Icon;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl p-2.5 border text-center space-y-1.5 transition ${
                    idx === 0
                      ? "bg-emerald-50/85 border-emerald-300 shadow-2xs"
                      : "bg-slate-50/90 border-slate-200/80"
                  }`}
                >
                  <span className="text-[11px] font-black text-slate-800 block">{day.date}</span>
                  <div className={`w-7 h-7 mx-auto rounded-xl flex items-center justify-center ${vis.color}`}>
                    <DayIcon className="w-4 h-4" />
                  </div>
                  <div className="text-[11px] font-black text-slate-900">
                    {day.maxTemp}° <span className="text-slate-400 font-bold">{day.minTemp}°</span>
                  </div>
                  <span className="text-[10px] font-extrabold text-emerald-700 block">
                    {day.rainProb}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Spray & Harvest Advisory Banner */}
      <div className="bg-emerald-50/80 border border-emerald-200 rounded-2xl px-4 py-3 flex items-center gap-3 text-xs font-bold text-emerald-950">
        <div className="w-8 h-8 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0">
          <Sprout className="w-4 h-4" />
        </div>
        <p className="leading-relaxed">{advisoryText}</p>
      </div>
    </section>
  );
}