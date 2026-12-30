"use client";

import React from "react";

export interface WeatherSkyAnimationProps {
  condition?: "clear" | "cloudy" | "rain" | "storm";
}

export function WeatherSkyAnimation({
  condition = "clear",
}: WeatherSkyAnimationProps) {
  const tintByCondition: Record<string, string> = {
    clear: "bg-gradient-to-b from-sky-900/20 via-transparent to-emerald-950/30",
    cloudy: "bg-gradient-to-b from-slate-700/35 via-slate-800/20 to-slate-950/35",
    rain: "bg-gradient-to-b from-slate-900/45 via-sky-950/30 to-slate-950/45",
    storm: "bg-gradient-to-b from-indigo-950/55 via-slate-900/35 to-black/50",
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[1] ${
        tintByCondition[condition] ?? tintByCondition.clear
      }`}
    />
  );
}

export default WeatherSkyAnimation;