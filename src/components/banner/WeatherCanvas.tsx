"use client";

import { useCallback, useEffect, useRef } from "react";
import type { WeatherMode } from "./CloudLayer";

interface WeatherCanvasProps {
  isDark: boolean;
  weather: WeatherMode;
  /** Incrementing counter + xPercent to trigger an on-demand lightning + rain burst */
  burstSignal: { id: number; xPercent: number } | null;
  /** Time-lapse playback multiplier (1 = real-time, >1 = fast-forward while dragging) */
  timeScale?: number;
}

interface Drop {
  x: number;
  y: number;
  len: number;
  speed: number;
  opacity: number;
}

interface Bolt {
  points: Array<{ x: number; y: number }>;
  alpha: number;
}

export function WeatherCanvas({
  isDark,
  weather,
  burstSignal,
  timeScale = 1,
}: WeatherCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const flashAlphaRef = useRef(0);
  const boltsRef = useRef<Bolt[]>([]);
  const burstFramesRef = useRef(0);
  const timeScaleRef = useRef(timeScale);
  timeScaleRef.current = timeScale;

  const spawnLightning = useCallback(
    (width: number, height: number, xPercent?: number) => {
      const startX =
        xPercent !== undefined
          ? (xPercent / 100) * width
          : width * (0.18 + Math.random() * 0.64);
      const points: Array<{ x: number; y: number }> = [{ x: startX, y: 8 }];
      const segments = 5;
      let curX = startX;
      let curY = 8;

      for (let i = 1; i <= segments; i++) {
        curX += (Math.random() - 0.5) * 26;
        curY = (i / segments) * (height * 0.92);
        points.push({ x: curX, y: curY });
      }

      boltsRef.current.push({ points, alpha: 1 });
      flashAlphaRef.current = isDark ? 0.28 : 0.18;
    },
    [isDark]
  );

  useEffect(() => {
    if (!burstSignal) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    spawnLightning(rect.width, rect.height, burstSignal.xPercent);
    burstFramesRef.current = 140; // ~2.3s localized rain burst
  }, [burstSignal, spawnLightning]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const drops: Drop[] = Array.from({ length: 48 }, () => ({
      x: Math.random() * (width || 768),
      y: Math.random() * (height || 112),
      len: 5 + Math.random() * 6,
      speed: 1.6 + Math.random() * 1.4,
      opacity: 0.22 + Math.random() * 0.32,
    }));

    let rafId = 0;
    let stormTick = 0;

    const render = () => {
      if (document.visibilityState === "hidden") {
        rafId = 0;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      if (burstFramesRef.current > 0) {
        burstFramesRef.current -= 1;
      }

      const isRaining =
        weather === "rain" || weather === "storm" || burstFramesRef.current > 0;
      const activeDropCount =
        weather === "storm" ? 44 : weather === "rain" ? 26 : burstFramesRef.current > 0 ? 22 : 0;

      // Rain particles
      const scale = Math.max(1, timeScaleRef.current);
      if (isRaining && width > 0 && height > 0) {
        ctx.lineWidth = 1;
        for (let i = 0; i < activeDropCount; i++) {
          const d = drops[i];
          d.x -= 0.45 * scale;
          d.y += d.speed * scale;
          if (d.y > height) {
            d.y = -d.len;
            d.x = Math.random() * (width + 30);
          }
          if (d.x < -10) d.x = width + 10;

          ctx.strokeStyle = isDark
            ? `rgba(148, 197, 255, ${d.opacity})`
            : `rgba(59, 130, 246, ${d.opacity * 0.75})`;
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x - 1.1, d.y + d.len);
          ctx.stroke();
        }
      }

      // Ambient storm lightning (calm, occasional)
      if (weather === "storm") {
        stormTick += Math.round(scale);
        if (stormTick >= 420) {
          stormTick = 0;
          if (Math.random() < 0.75) {
            spawnLightning(width, height);
          }
        }
      }

      // Sky flash
      if (flashAlphaRef.current > 0.005) {
        ctx.fillStyle = `rgba(226, 232, 240, ${flashAlphaRef.current})`;
        ctx.fillRect(0, 0, width, height);
        flashAlphaRef.current *= 0.84;
      }

      // Forked lightning bolts
      if (boltsRef.current.length > 0) {
        for (let i = boltsRef.current.length - 1; i >= 0; i--) {
          const bolt = boltsRef.current[i];
          ctx.save();
          ctx.strokeStyle = `rgba(224, 242, 254, ${bolt.alpha})`;
          ctx.shadowColor = "rgba(125, 211, 252, 0.9)";
          ctx.shadowBlur = 10;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          bolt.points.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();
          ctx.restore();

          bolt.alpha -= 0.07;
          if (bolt.alpha <= 0) {
            boltsRef.current.splice(i, 1);
          }
        }
      }

      const keepRunning =
        weather !== "clear" ||
        burstFramesRef.current > 0 ||
        boltsRef.current.length > 0 ||
        flashAlphaRef.current > 0.005;
      rafId = keepRunning ? requestAnimationFrame(render) : 0;
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && rafId === 0) {
        rafId = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      observer.disconnect();
    };
  }, [isDark, weather, burstSignal, spawnLightning]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
