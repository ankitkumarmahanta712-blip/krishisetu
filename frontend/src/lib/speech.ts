import { Lang } from "./i18n";

export function speakText(text: string, lang: Lang = "en") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    alert("Voice output is not supported in this browser.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);

  const langMap: Record<Lang, string> = {
    en: "en-IN",
    hi: "hi-IN",
    or: "or-IN",
  };

  utterance.lang = langMap[lang] || "en-IN";
  utterance.rate = 0.95;

  const voices = window.speechSynthesis.getVoices();
  const matchedVoice =
    voices.find((v) => v.lang.toLowerCase().startsWith(utterance.lang.toLowerCase())) ||
    voices.find((v) => v.lang.toLowerCase().startsWith("en-in"));

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  window.speechSynthesis.speak(utterance);
}