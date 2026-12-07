export type CropCategory = "vegetables" | "fruits" | "groceries";

export interface CropItem {
  id: string;
  category: CropCategory;
  en: string;
  or: string;
  hi: string;
}

export const CATEGORY_LABELS = {
  vegetables: { en: "Vegetables", or: "ପନିପରିବା", hi: "सब्जियां" },
  fruits: { en: "Fruits", or: "ଫଳ", hi: "फल" },
  groceries: { en: "Grains, Pulses & Spices", or: "ଶସ୍ୟ, ଡାଲି ଓ ମସଲା", hi: "अनाज, दालें और मसाले" },
};

export const ALL_CROPS: CropItem[] = [
  // Vegetables
  { id: "tomato", category: "vegetables", en: "Tomato", or: "ଟମାଟୋ", hi: "टमाटर" },
  { id: "potato", category: "vegetables", en: "Potato", or: "ଆଳୁ", hi: "आलू" },
  { id: "onion", category: "vegetables", en: "Onion", or: "ପିଆଜ", hi: "प्याज" },
  { id: "brinjal", category: "vegetables", en: "Brinjal", or: "ବାଇଗଣ", hi: "बैंगन" },
  { id: "cauliflower", category: "vegetables", en: "Cauliflower", or: "ଫୁଲକୋବି", hi: "फूलगोभी" },
  { id: "cabbage", category: "vegetables", en: "Cabbage", or: "ବନ୍ଧାକୋବି", hi: "पत्तागोभी" },
  { id: "okra", category: "vegetables", en: "Okra (Bhindi)", or: "ଭେଣ୍ଡି", hi: "भिंडी" },
  { id: "green_chilli", category: "vegetables", en: "Green Chilli", or: "କଞ୍ଚା ଲଙ୍କା", hi: "हरी मिर्च" },
  { id: "pointed_gourd", category: "vegetables", en: "Pointed Gourd (Potola)", or: "ପୋଟଳ", hi: "परवल" },
  { id: "bitter_gourd", category: "vegetables", en: "Bitter Gourd", or: "କଲରା", hi: "करेला" },
  { id: "carrot", category: "vegetables", en: "Carrot", or: "ଗାଜର", hi: "गाजर" },
  { id: "spinach", category: "vegetables", en: "Spinach / Saag", or: "ଶାଗ", hi: "पालक / साग" },

  // Fruits
  { id: "mango", category: "fruits", en: "Mango", or: "ଆମ୍ବ", hi: "आम" },
  { id: "banana", category: "fruits", en: "Banana", or: "କଦଳୀ", hi: "केला" },
  { id: "papaya", category: "fruits", en: "Papaya", or: "ଅମୃତଭଣ୍ଡା", hi: "पपीता" },
  { id: "guava", category: "fruits", en: "Guava", or: "ପିଜୁଳି", hi: "अमरूद" },
  { id: "watermelon", category: "fruits", en: "Watermelon", or: "ତରଭୁଜ", hi: "तरबूज" },
  { id: "pineapple", category: "fruits", en: "Pineapple", or: "ସପୁରୀ", hi: "अनानास" },
  { id: "coconut", category: "fruits", en: "Coconut", or: "ନଡ଼ିଆ", hi: "नारियल" },
  { id: "lemon", category: "fruits", en: "Lemon", or: "ଲେମ୍ବୁ", hi: "नींबू" },

  // Groceries (Grains, Pulses, Spices)
  { id: "paddy", category: "groceries", en: "Paddy / Rice", or: "ଧାନ / ଚାଉଳ", hi: "धान / चावल" },
  { id: "wheat", category: "groceries", en: "Wheat", or: "ଗହମ", hi: "गेहूं" },
  { id: "moong_dal", category: "groceries", en: "Moong Dal", or: "ମୁଗ ଡାଲି", hi: "मूंग दाल" },
  { id: "toor_dal", category: "groceries", en: "Toor / Arhar Dal", or: "ହରଡ଼ ଡାଲି", hi: "अरहर दाल" },
  { id: "chana_dal", category: "groceries", en: "Chana / Gram", or: "ବୁଟ ଡାଲି", hi: "चना दाल" },
  { id: "turmeric", category: "groceries", en: "Turmeric (Kandhamal)", or: "ହଳଦୀ", hi: "हल्दी" },
  { id: "ginger", category: "groceries", en: "Ginger", or: "ଅଦା", hi: "अदरक" },
  { id: "garlic", category: "groceries", en: "Garlic", or: "ରସୁଣ", hi: "लहसुन" },
  { id: "mustard", category: "groceries", en: "Mustard Seeds", or: "ସୋରିଷ", hi: "सरसों" },
  { id: "groundnut", category: "groceries", en: "Groundnut", or: "ଚିନାବାଦାମ", hi: "मूंगफली" },
];