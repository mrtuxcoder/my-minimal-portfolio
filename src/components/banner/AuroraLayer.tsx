"use client";

import { useEffect, useRef } from "react";

interface AuroraLayerProps {
  /** Whether the aurora event is currently visible (dark mode + occasional event or forced test) */
  active: boolean;
  /** Time-lapse speed multiplier */
  timeScale?: number;
}

interface CurtainSpec {
  baseY: number;
  amplitude: number;
  freq1: number;
  freq2: number;
  speed: number;
  height: number;
  colors: [string, string, string];
}

const CURTAINS: CurtainSpec[] = [
  {
    baseY: 0.44,
    amplitude: 11,
    freq1: 0.012,
    freq2: 0.023,
    speed: 0.016,
    height: 52,
    colors: ["rgba(52, 211, 153, 0.55)", "rgba(45, 212, 191, 0.28)", "rgba(56, 189, 248, 0)"],
  },
  {
    baseY: 0.36,
    amplitude: 14,
    freq1: 0.009,
    freq2: 0.019,
    speed: -0.012,
    height: 58,
    colors: ["rgba(56, 189, 248, 0.45)", "rgba(167, 139, 250, 0.26)", "rgba(168, 85, 247, 0)"],
  },
  {
    baseY: 0.52,
    amplitude: 9,
    freq1: 0.015,
    freq2: 0.028,
    speed: 0.021,
    height: 44,
    colors: ["rgba(110, 231, 183, 0.48)", "rgba(34, 211, 238, 0.24)", "rgba(129, 140, 248, 0)"],
  },
];

export function AuroraLayer({ active, timeScale = 1 }: AuroraLayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timeScaleRef = useRef(timeScale);
  timeScaleRef.current = timeScale;

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let phase = 0;
    let rafId = 0;
    let drawCurtains = () => {};

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // resize() clears the canvas; redraw immediately when no animation loop runs
      if (prefersReducedMotion) drawCurtains();
    };

    drawCurtains = () => {
      ctx.clearRect(0, 0, width, height);
      if (width <= 0 || height <= 0) return;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Draw wavy vertical plasma columns along each rippling curtain
      const stepX = 5;
      for (const curtain of CURTAINS) {
        const t = phase * curtain.speed;
        for (let x = 0; x <= width; x += stepX) {
          const wave =
            Math.sin(x * curtain.freq1 + t) * curtain.amplitude +
            Math.sin(x * curtain.freq2 - t * 1.35) * (curtain.amplitude * 0.55);

          // Shimmer intensity varies smoothly along the ribbon
          const shimmer =
            0.45 +
            0.55 *
              Math.max(
                0,
                Math.sin(x * 0.017 + t * 0.9) * Math.cos(x * 0.008 - t * 0.5)
              );

          const bottomY = height * curtain.baseY + wave;
          const ribbonHeight = curtain.height * (0.75 + 0.35 * shimmer);
          const topY = bottomY - ribbonHeight;

          const grad = ctx.createLinearGradient(x, bottomY, x, topY);
          grad.addColorStop(0, "rgba(0, 0, 0, 0)");
          grad.addColorStop(0.18, curtain.colors[0]);
          grad.addColorStop(0.55, curtain.colors[1]);
          grad.addColorStop(1, curtain.colors[2]);

          ctx.globalAlpha = shimmer * 0.72;
          ctx.fillStyle = grad;
          ctx.fillRect(x, topY, stepX + 1.5, ribbonHeight);
        }
      }

      ctx.restore();
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    if (prefersReducedMotion) {
      return () => observer.disconnect();
    }

    const render = () => {
      if (document.visibilityState === "hidden") {
        rafId = 0;
        return;
      }

      phase += Math.max(1, timeScaleRef.current);
      drawCurtains();
      rafId = requestAnimationFrame(render);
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
  }, [active]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full blur-[2.5px] transition-opacity duration-[2000ms] ease-in-out ${
        active ? "opacity-100" : "opacity-0"
      }`}
    />
  );
}
