const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "https://krishisetu-1.onrender.com"
).replace(/\/$/, "");

export async function gradeCrop(params: {
  file?: File | null;
  weightKg: number;
  demoMode: boolean;
  cropType: string;
}) {
  const formData = new FormData();
  if (params.file) {
    formData.append("file", params.file);
  }
  formData.append("weight_kg", String(params.weightKg));
  formData.append("demo_mode", String(params.demoMode));
  formData.append("crop_type", params.cropType);

  const res = await fetch(`${API_BASE}/grade-crop`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) {
    throw new Error(`Grading failed (${res.status})`);
  }
  return res.json();
}

export async function optimizeAndPool(params: {
  farmerName?: string;
  cropType: string;
  gradeWeights: Record<string, number>;
  maxRadiusKm?: number;
}) {
  const res = await fetch(`${API_BASE}/optimize-and-pool`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      farmer_name: params.farmerName || "You",
      crop_type: params.cropType,
      grade_weights: params.gradeWeights,
      max_radius_km: params.maxRadiusKm ?? 15,
    }),
  });
  if (!res.ok) {
    throw new Error(`Optimization failed (${res.status})`);
  }
  return res.json();
}

export async function fetchDemandForecast(location: string, crop?: string) {
  const query = new URLSearchParams({ location });
  if (crop && crop.trim()) {
    query.set("crop", crop.trim());
  }
  const res = await fetch(`${API_BASE}/demand-forecast?${query.toString()}`);
  if (!res.ok) {
    throw new Error(`Forecast failed (${res.status})`);
  }
  return res.json();
}

export const gradeCropAPI = gradeCrop;
export const optimizeAndPoolAPI = optimizeAndPool;
export const fetchDemandForecastAPI = fetchDemandForecast;