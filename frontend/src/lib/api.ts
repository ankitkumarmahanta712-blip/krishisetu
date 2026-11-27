const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function gradeCropAPI(file: File | null, totalWeightKg: number, demoMode: boolean) {
  const formData = new FormData();
  if (file) formData.append("file", file);
  formData.append("total_weight_kg", String(totalWeightKg));
  formData.append("demo_mode", String(demoMode));

  const res = await fetch(`${API_BASE}/grade-crop`, { method: "POST", body: formData });
  if (!res.ok) throw new Error("Failed to grade crop");
  return res.json();
}

export async function optimizePoolAPI(farmerName: string, gradeWeights: Record<string, number>) {
  const res = await fetch(`${API_BASE}/optimize-and-pool`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      farmer_name: farmerName,
      grade_weights: gradeWeights,
      max_radius_km: 10.0,
    }),
  });
  if (!res.ok) throw new Error("Failed to optimize pool");
  return res.json();
}

export async function fetchDemandForecastAPI() {
  const res = await fetch(`${API_BASE}/demand-forecast`);
  if (!res.ok) throw new Error("Failed to load forecast");
  return res.json();
}