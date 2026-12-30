"use client";

import React from "react";

export type TimePeriod = "morning" | "afternoon" | "evening" | "night";
export type WeatherCondition = "clear" | "cloudy" | "rain";

interface WeatherSkyAnimationProps {
  period?: TimePeriod;
  weather?: WeatherCondition;
}

export default function WeatherSkyAnimation({
  period = "morning",
  weather = "clear",
}: WeatherSkyAnimationProps) {
  if (weather === "rain") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] opacity-35 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.75)_1px,transparent_0)] [background-size:18px_28px]"
      />
    );
  }

  if (period === "night") {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] bg-indigo-950/25"
      />
    );
  }

  return null;
}