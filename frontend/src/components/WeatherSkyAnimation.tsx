"use client";
import React, { useEffect, useRef, useState } from "react";

export type TimePeriod = "morning" | "afternoon" | "evening" | "night";
export type WeatherCondition = "clear" | "cloudy" | "rain";

export interface WeatherSkyAnimationProps {
  period: TimePeriod;
  weather: WeatherCondition;
}

export default function WeatherSkyAnimation({
  period,
  weather,
}: WeatherSkyAnimationProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const rainCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [videoFailed, setVideoFailed] = useState(false);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 12;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 6;
      setOffset({ x: nx, y: ny });
    };
    window.addEventListener("mousemove", onMove, { passive: true });
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate =
      weather === "rain" ? 1.2 : weather === "cloudy" ? 1.0 : 0.9;
    vid.play().catch(() => {});
  }, [weather, videoFailed]);

  useEffect(() => {
    const canvas = rainCanvasRef.current;
    if (!canvas || weather !== "rain") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      if (!canvas) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drops = Array.from({ length: 120 }, (_, i) => ({
      x: (i * 97) % Math.max(400, width),
      y: (i * 151) % Math.max(400, height),
      speed: 11 + (i % 5) * 2.5,
      len: 18 + (i % 4) * 5,
    }));

    let rafId = 0;
    const drawRain = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
      ctx.lineWidth = 1.3;
      ctx.lineCap = "round";

      for (const r of drops) {
        r.y += r.speed;
        r.x -= r.speed * 0.22;
        if (r.y > height) {
          r.y = -24;
          r.x = Math.random() * (width + 120);
        }
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
        ctx.stroke();
      }
      rafId = requestAnimationFrame(drawRain);
    };

    rafId = requestAnimationFrame(drawRain);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [weather]);

  const atmosphereFilter =
    weather === "rain"
      ? "brightness(0.76) saturate(0.84) contrast(1.08)"
      : weather === "cloudy"
      ? "brightness(0.94) saturate(0.95) contrast(1.05)"
      : period === "evening"
      ? "brightness(0.96) saturate(1.12) contrast(1.05)"
      : "brightness(1.01) saturate(1.08) contrast(1.06)";

  const mediaStyle: React.CSSProperties = {
    filter: atmosphereFilter,
    transform: `translate3d(${-offset.x * 0.25}px, ${
      -offset.y * 0.25
    }px, 0) scale(1.01)`,
    backfaceVisibility: "hidden",
    WebkitBackfaceVisibility: "hidden",
  };

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-sky-200"
    >
      {!videoFailed ? (
        <video
          ref={videoRef}
          src="/fasalpool-bg.mp4"
          poster="/fasalpool-bg.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          onError={() => setVideoFailed(true)}
          style={mediaStyle}
          className="w-full h-full object-cover object-center transition-transform duration-200 ease-out"
        />
      ) : (
        <img
          src="/fasalpool-bg.jpg"
          alt=""
          style={mediaStyle}
          className="w-full h-full object-cover object-center transition-transform duration-200 ease-out"
        />
      )}

      {weather === "rain" && (
        <canvas
          ref={rainCanvasRef}
          className="pointer-events-none absolute inset-0 w-full h-full"
        />
      )}
    </div>
  );
}