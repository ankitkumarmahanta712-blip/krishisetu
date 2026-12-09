"use client";
import { useState, useRef, useEffect } from "react";
import { Camera, Sparkles, Mic, MicOff, Loader2, Radio, Scale, Sprout, Search, X } from "lucide-react";
import { gradeCropAPI } from "@/lib/api";
import { Lang } from "@/lib/i18n";

interface Props {
  onGraded?: (result: any) => void;
  lang?: Lang;
}

const CROP_LIST = [
  { key: "tomato", label: "Tomato (Bilati / Tamatar)", category: "Vegetables" },
  { key: "potato", label: "Potato (Alu / Aloo)", category: "Vegetables" },
  { key: "onion", label: "Onion (Piaja / Pyaj)", category: "Vegetables" },
  { key: "brinjal", label: "Brinjal (Baigana / Baingan)", category: "Vegetables" },
  { key: "cauliflower", label: "Cauliflower (Phulakobi)", category: "Vegetables" },
  { key: "cabbage", label: "Cabbage (Bandhakobi)", category: "Vegetables" },
  { key: "okra", label: "Okra / Lady Finger (Bhendi)", category: "Vegetables" },
  { key: "carrot", label: "Carrot (Gajara)", category: "Vegetables" },
  { key: "cucumber", label: "Cucumber (Kakudi)", category: "Vegetables" },
  { key: "capsicum", label: "Capsicum (Shimla Mirch)", category: "Vegetables" },
  { key: "broccoli", label: "Broccoli", category: "Vegetables" },
  { key: "spinach", label: "Spinach (Palanga)", category: "Vegetables" },
  { key: "pumpkin", label: "Pumpkin (Kakharu)", category: "Vegetables" },
  { key: "bitter_gourd", label: "Bitter Gourd (Kalara / Karela)", category: "Vegetables" },
  { key: "pointed_gourd", label: "Pointed Gourd (Potola / Parwal)", category: "Vegetables" },
  { key: "drumstick", label: "Drumstick (Sajana Chhuin)", category: "Vegetables" },
  { key: "mushroom", label: "Mushroom (Chhatu)", category: "Vegetables" },
  { key: "sweet_potato", label: "Sweet Potato (Kandamula)", category: "Vegetables" },
  { key: "mango", label: "Mango (Amba / Aam)", category: "Fruits" },
  { key: "banana", label: "Banana (Kadali / Kela)", category: "Fruits" },
  { key: "apple", label: "Apple (Seo)", category: "Fruits" },
  { key: "orange", label: "Orange (Kamala)", category: "Fruits" },
  { key: "grapes", label: "Grapes (Angura)", category: "Fruits" },
  { key: "pomegranate", label: "Pomegranate (Dalimba)", category: "Fruits" },
  { key: "papaya", label: "Papaya (Amrutabhanda)", category: "Fruits" },
  { key: "guava", label: "Guava (Pijuli)", category: "Fruits" },
  { key: "watermelon", label: "Watermelon (Tarabhuja)", category: "Fruits" },
  { key: "pineapple", label: "Pineapple (Sapuri)", category: "Fruits" },
  { key: "avocado", label: "Avocado", category: "Fruits" },
  { key: "strawberry", label: "Strawberry", category: "Fruits" },
  { key: "dragon_fruit", label: "Dragon Fruit", category: "Fruits" },
  { key: "coconut", label: "Coconut (Nadia / Nariyal)", category: "Fruits" },
  { key: "lemon", label: "Lemon (Lembu / Nimbu)", category: "Fruits" },
  { key: "paddy", label: "Paddy (Dhana / Dhan)", category: "Grains & Millets" },
  { key: "basmati_rice", label: "Basmati Rice", category: "Grains & Millets" },
  { key: "wheat", label: "Wheat (Gahama)", category: "Grains & Millets" },
  { key: "maize", label: "Maize / Corn (Maka)", category: "Grains & Millets" },
  { key: "ragi", label: "Ragi / Finger Millet (Mandia)", category: "Grains & Millets" },
  { key: "bajra", label: "Bajra / Pearl Millet", category: "Grains & Millets" },
  { key: "jowar", label: "Jowar / Sorghum", category: "Grains & Millets" },
  { key: "oats", label: "Oats", category: "Grains & Millets" },
  { key: "barley", label: "Barley", category: "Grains & Millets" },
  { key: "quinoa", label: "Quinoa", category: "Grains & Millets" },
  { key: "moong_dal", label: "Moong Dal (Muga)", category: "Pulses" },
  { key: "toor_dal", label: "Toor Dal (Harada)", category: "Pulses" },
  { key: "chana_dal", label: "Chana Dal (Buta)", category: "Pulses" },
  { key: "urad_dal", label: "Urad Dal (Biri)", category: "Pulses" },
  { key: "masoor_dal", label: "Masoor Dal", category: "Pulses" },
  { key: "rajma", label: "Rajma", category: "Pulses" },
  { key: "soybean", label: "Soybean", category: "Pulses" },
  { key: "peas", label: "Peas (Matar)", category: "Pulses" },
  { key: "turmeric", label: "Turmeric (Haladi / Haldi)", category: "Spices" },
  { key: "ginger", label: "Ginger (Ada / Adrak)", category: "Spices" },
  { key: "garlic", label: "Garlic (Rasuna / Lahsun)", category: "Spices" },
  { key: "green_chilli", label: "Green Chilli (Kancha Lanka)", category: "Spices" },
  { key: "black_pepper", label: "Black Pepper (Golamaricha)", category: "Spices" },
  { key: "cardamom", label: "Cardamom (Alaicha)", category: "Spices" },
  { key: "cumin", label: "Cumin (Jeera)", category: "Spices" },
  { key: "coriander", label: "Coriander (Dhania)", category: "Spices" },
  { key: "clove", label: "Clove (Labanga)", category: "Spices" },
  { key: "cinnamon", label: "Cinnamon (Dalchini)", category: "Spices" },
  { key: "saffron", label: "Saffron (Kesar)", category: "Spices" },
  { key: "groundnut", label: "Groundnut (Chinabadam)", category: "Nuts & Oilseeds" },
  { key: "cashew", label: "Cashew (Kaju)", category: "Nuts & Oilseeds" },
  { key: "almond", label: "Almond (Badam)", category: "Nuts & Oilseeds" },
  { key: "mustard", label: "Mustard (Sorisha)", category: "Nuts & Oilseeds" },
  { key: "sesame", label: "Sesame (Rasi / Til)", category: "Nuts & Oilseeds" },
  { key: "sunflower", label: "Sunflower", category: "Nuts & Oilseeds" },
  { key: "coffee", label: "Coffee", category: "Cash Crops" },
  { key: "tea", label: "Tea", category: "Cash Crops" },
  { key: "cocoa", label: "Cocoa", category: "Cash Crops" },
  { key: "sugarcane", label: "Sugarcane (Akhu)", category: "Cash Crops" },
  { key: "cotton", label: "Cotton (Kapa)", category: "Cash Crops" },
  { key: "honey", label: "Honey (Mahu)", category: "Cash Crops" },
];

const LABELS: Record<string, any> = {
  en: {
    title: "AI Crop Grader",
    subtitle: "Search any crop, enter weight, and tap Check Price & Grade.",
    cropLabel: "Search Crop / Ingredient",
    cropPlaceholder: "Search tomato, potato, paddy, turmeric...",
    weightLabel: "Total Weight (kg)",
    weightPlaceholder: "Enter weight (e.g. 100)",
    uploadBtn: "Upload Photo",
    sampleBtn: "Check Price & Grade",
    grading: "Grading...",
    voiceBtn: "Speak Crop",
    listening: "Listening...",
    voiceHint: 'Try saying: "Tomato 150 kg" or "Potato 80"',
    estRevenue: "Estimated Gross Revenue",
    liveBadge: "Live Mandi Price",
    refBadge: "Reference Rate",
    noMatch: "Use custom crop:",
    selectFirst: "Please search and select a crop first.",
    weightFirst: "Please enter a valid weight in kg.",
  },
  or: {
    title: "AI ଫସଲ ଗ୍ରେଡର୍",
    subtitle: "ଫସଲ ଖୋଜନ୍ତୁ, ଓଜନ ଲେଖନ୍ତୁ ଏବଂ ଦର ଓ ଗ୍ରେଡ୍ ଦେଖନ୍ତୁ ଦବାନ୍ତୁ।",
    cropLabel: "ଫସଲ ଖୋଜନ୍ତୁ",
    cropPlaceholder: "tomato, alu, dhana, haladi ଖୋଜନ୍ତୁ...",
    weightLabel: "ମୋଟ ଓଜନ (କିଲୋ)",
    weightPlaceholder: "ଓଜନ ଲେଖନ୍ତୁ (ଯଥା 100)",
    uploadBtn: "ଫଟୋ ଅପଲୋଡ୍",
    sampleBtn: "ଦର ଓ ଗ୍ରେଡ୍ ଦେଖନ୍ତୁ",
    grading: "ଗ୍ରେଡିଂ ଚାଲିଛି...",
    voiceBtn: "କହିକି ଲେଖନ୍ତୁ",
    listening: "ଶୁଣୁଛି...",
    voiceHint: 'କୁହନ୍ତୁ: "Tomato 150" କିମ୍ବା "Aloo 80"',
    estRevenue: "ଆନୁମାନିକ ମୋଟ ଆୟ",
    liveBadge: "ଲାଇଭ୍ ମଣ୍ଡି ଦର",
    refBadge: "ସନ୍ଦର୍ଭ ଦର",
    noMatch: "କଷ୍ଟମ୍ ଫସଲ ବ୍ୟବହାର କରନ୍ତୁ:",
    selectFirst: "ଦୟାକରି ପ୍ରଥମେ ଏକ ଫସଲ ଖୋଜନ୍ତୁ ଏବଂ ବାଛନ୍ତୁ।",
    weightFirst: "ଦୟାକରି କିଲୋରେ ସଠିକ୍ ଓଜନ ଲେଖନ୍ତୁ।",
  },
  hi: {
    title: "AI फसल ग्रेडर",
    subtitle: "फसल खोजें, वजन लिखें और भाव और ग्रेड देखें दबाएं।",
    cropLabel: "फसल खोजें",
    cropPlaceholder: "tomato, aloo, dhan, haldi खोजें...",
    weightLabel: "कुल वजन (किलो)",
    weightPlaceholder: "वजन लिखें (जैसे 100)",
    uploadBtn: "फोटो अपलोड",
    sampleBtn: "भाव और ग्रेड देखें",
    grading: "ग्रेडिंग हो रही है...",
    voiceBtn: "बोलकर लिखें",
    listening: "सुन रहा हूँ...",
    voiceHint: 'बोलें: "Tamatar 150 kg" या "Aloo 80"',
    estRevenue: "अनुमानित कुल आय",
    liveBadge: "लाइव मंडी भाव",
    refBadge: "अनुमानित दर",
    noMatch: "कस्टम फसल उपयोग करें:",
    selectFirst: "कृपया पहले कोई फसल खोजें और चुनें।",
    weightFirst: "कृपया किलो में सही वजन लिखें।",
  },
};

const SPOKEN_CROP_MAP: Record<string, string> = {
  tamatar: "tomato", bilati: "tomato", tomato: "tomato",
  aloo: "potato", alu: "potato", potato: "potato",
  pyaj: "onion", piaja: "onion", onion: "onion",
  baingan: "brinjal", baigana: "brinjal", brinjal: "brinjal",
  dhan: "paddy", dhana: "paddy", paddy: "paddy",
  haldi: "turmeric", haladi: "turmeric", turmeric: "turmeric",
  adrak: "ginger", ada: "ginger", ginger: "ginger",
  mirch: "green_chilli", lanka: "green_chilli", chilli: "green_chilli",
  aam: "mango", amba: "mango", mango: "mango",
  kela: "banana", kadali: "banana", banana: "banana",
  nariyal: "coconut", nadia: "coconut", coconut: "coconut",
  mandia: "ragi", ragi: "ragi",
};

export default function CropGraderModule({ onGraded, lang = "en" }: Props) {
  const t = LABELS[lang] || LABELS.en;
  const [cropType, setCropType] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [weightKg, setWeightKg] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState("");
  const [result, setResult] = useState<any>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredCrops = CROP_LIST.filter((c) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      c.label.toLowerCase().includes(q) ||
      c.key.toLowerCase().includes(q) ||
      c.category.toLowerCase().includes(q)
    );
  });

  const selectCrop = (key: string, label: string) => {
    setCropType(key);
    setSearchQuery(label);
    setShowDropdown(false);
  };

  const handleGrade = async (file: File | null, demoMode: boolean) => {
    if (!cropType.trim()) {
      alert(t.selectFirst);
      return;
    }
    const weight = Number(weightKg);
    if (!weight || weight <= 0) {
      alert(t.weightFirst);
      return;
    }
    setShowDropdown(false);
    setLoading(true);
    try {
      const crop = cropType.trim().toLowerCase().replace(/\s+/g, "_");
      const data = await gradeCropAPI({
        file,
        weightKg: weight,
        demoMode,
        cropType: crop,
      });
      setResult(data);
      if (onGraded) await onGraded(data);
    } catch (err) {
      console.error(err);
      alert("Could not connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice input works best in Google Chrome or Microsoft Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = lang === "hi" ? "hi-IN" : lang === "or" ? "or-IN" : "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    setListening(true);
    setVoiceNote("");

    recognition.onresult = (event: any) => {
      const transcript = String(event.results[0][0].transcript || "").toLowerCase();
      setVoiceNote(`"${transcript}"`);

      const numMatch = transcript.match(/\d+/);
      if (numMatch) setWeightKg(numMatch[0]);

      const words = transcript.replace(/[^a-z\s]/g, "").split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (SPOKEN_CROP_MAP[w]) {
          const matchedKey = SPOKEN_CROP_MAP[w];
          const found = CROP_LIST.find((c) => c.key === matchedKey);
          selectCrop(matchedKey, found ? found.label : matchedKey);
          return;
        }
      }
      const firstWord = words.find((w) => !["kg", "kilo", "kilogram", "of"].includes(w));
      if (firstWord) {
        const found = CROP_LIST.find(
          (c) => c.key.includes(firstWord) || c.label.toLowerCase().includes(firstWord)
        );
        if (found) selectCrop(found.key, found.label);
        else selectCrop(firstWord, firstWord);
      }
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognition.start();
  };

  const isLive = String(result?.price_source || "").toLowerCase().includes("live agmarknet");

  const gradeBadgeStyle = (grade: string) => {
    if (grade === "A") return "bg-emerald-700 text-amber-300";
    if (grade === "B") return "bg-amber-600 text-white";
    return "bg-slate-600 text-white";
  };

  return (
    <section className="space-y-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleGrade(null, true);
        }}
        className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-4"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
              <Sprout className="w-5 h-5 text-emerald-700" />
              {t.title}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">{t.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={startVoiceInput}
            className={`shrink-0 flex items-center gap-1.5 text-xs font-extrabold px-3.5 py-2 rounded-xl transition border ${
              listening
                ? "bg-red-100 text-red-700 border-red-200 animate-pulse"
                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border-emerald-200"
            }`}
          >
            {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {listening ? t.listening : t.voiceBtn}
          </button>
        </div>

        {voiceNote && (
          <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 font-semibold">
            Heard: {voiceNote}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Searchable Crop Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1">
              <Search className="w-3 h-3 text-emerald-700" /> {t.cropLabel}
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSearchQuery(val);
                  setCropType(val.trim().toLowerCase().replace(/\s+/g, "_"));
                  setShowDropdown(true);
                }}
                placeholder={t.cropPlaceholder}
                className="w-full text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl pl-3 pr-8 py-2.5 outline-none focus:border-emerald-700 focus:bg-white transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setCropType("");
                    setShowDropdown(true);
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {showDropdown && (
              <div className="absolute z-30 mt-1.5 w-full max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-2xl shadow-lg">
                {filteredCrops.length > 0 ? (
                  filteredCrops.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => selectCrop(item.key, item.label)}
                      className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between hover:bg-emerald-50/70 transition ${
                        cropType === item.key
                          ? "bg-emerald-50 font-extrabold text-emerald-800"
                          : "text-slate-800 font-semibold"
                      }`}
                    >
                      <span>{item.label}</span>
                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-100/70 px-2 py-0.5 rounded-full">
                        {item.category}
                      </span>
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      selectCrop(
                        searchQuery.trim().toLowerCase().replace(/\s+/g, "_"),
                        searchQuery.trim()
                      )
                    }
                    className="w-full text-left px-3.5 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
                  >
                    {t.noMatch} &ldquo;{searchQuery}&rdquo;
                  </button>
                )}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1.5 flex items-center gap-1">
              <Scale className="w-3 h-3 text-emerald-700" /> {t.weightLabel}
            </label>
            <input
              type="number"
              min="1"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              placeholder={t.weightPlaceholder}
              className="w-full text-sm font-bold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 outline-none focus:border-emerald-700 focus:bg-white transition"
            />
          </div>
        </div>

        <p className="text-[11px] text-slate-500">{t.voiceHint}</p>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-extrabold py-3 px-4 rounded-2xl cursor-pointer transition shadow-xs">
            <Camera className="w-4 h-4" />
            {loading ? t.grading : t.uploadBtn}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={loading}
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                if (file) handleGrade(file, false);
              }}
            />
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-extrabold py-3 px-4 rounded-2xl transition shadow-xs"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? t.grading : t.sampleBtn}
          </button>
        </div>
      </form>

      {/* Grading Results */}
      {result && (
        <div className="bg-white rounded-3xl p-5 shadow-2xs border border-slate-200 space-y-3.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-[11px] font-bold uppercase text-slate-500">{t.estRevenue}</p>
              <p className="text-2xl font-black text-emerald-700">
                ₹{Number(result.estimated_gross_revenue || 0).toLocaleString("en-IN")}
              </p>
            </div>

            <span
              className={`inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full ${
                isLive
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-amber-50 text-amber-800 border border-amber-200"
              }`}
              title={result.price_source}
            >
              <Radio className={`w-3 h-3 ${isLive ? "text-emerald-700 animate-pulse" : "text-amber-600"}`} />
              {isLive ? t.liveBadge : t.refBadge}
            </span>
          </div>

          {result.price_source && (
            <p className="text-[11px] text-slate-500 font-medium">{result.price_source}</p>
          )}

          <div className="space-y-2.5">
            {(result.grades || []).map((g: any, idx: number) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-slate-50 border border-slate-200/80 rounded-2xl px-3.5 py-3 text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs ${gradeBadgeStyle(
                      g.grade
                    )}`}
                  >
                    {g.grade}
                  </span>
                  <div>
                    <p className="font-extrabold text-slate-900">{g.label_en || `Grade ${g.grade}`}</p>
                    <p className="text-slate-500">
                      {g.weight_kg} kg • ₹{g.price_per_kg}/kg
                    </p>
                  </div>
                </div>
                <span className="font-black text-sm text-emerald-700">
                  ₹{Number(g.gross_value || 0).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}