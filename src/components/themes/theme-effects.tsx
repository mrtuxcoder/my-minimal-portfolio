"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Reusable corner spider web SVG anchored to top-left (0, 0).
 * Rotate/flip with Tailwind classes for other corners or element edges.
 */
export function CornerWeb({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Radial spokes */}
      <path
        d="M0 0 L155 18 M0 0 L142 58 M0 0 L114 114 M0 0 L58 142 M0 0 L18 155"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      {/* Concentric scalloped web strands */}
      <path
        d="M34 4 Q28 18 31 13 Q23 23 24 24 Q18 28 13 31 Q8 32 4 34"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path
        d="M66 8 Q54 22 60 25 Q46 39 48 48 Q39 46 25 60 Q22 54 8 66"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path
        d="M100 12 Q82 32 91 37 Q70 57 72 72 Q57 70 37 91 Q32 82 12 100"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path
        d="M134 16 Q110 43 122 50 Q94 76 97 97 Q76 94 50 122 Q43 110 16 134"
        stroke="currentColor"
        strokeWidth="1.05"
      />
    </svg>
  );
}

/**
 * Minimalist geometric spider SVG.
 */
export function Spider({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Body */}
      <ellipse cx="18" cy="21" rx="4.2" ry="5.5" fill="currentColor" />
      <circle cx="18" cy="13.5" r="2.7" fill="currentColor" />
      {/* Left legs */}
      <path
        d="M15.5 13 L10 8 L6 11 M15 15.5 L8 14 L4 18 M15 18 L8.5 20 L5.5 25 M15.5 20.5 L10 26 L8 31"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Right legs */}
      <path
        d="M20.5 13 L26 8 L30 11 M21 15.5 L28 14 L32 18 M21 18 L27.5 20 L30.5 25 M20.5 20.5 L26 26 L28 31"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Hook that subscribes to the avatar mask easter-egg toggle event.
 */
export function useMaskActive() {
  const [maskActive, setMaskActive] = useState(false);

  useEffect(() => {
    const onMaskToggle = (e: Event) => {
      const detail = (e as CustomEvent<{ active?: boolean }>).detail;
      setMaskActive(Boolean(detail?.active));
    };
    window.addEventListener("portfolio:mask-toggle", onMaskToggle);
    return () =>
      window.removeEventListener("portfolio:mask-toggle", onMaskToggle);
  }, []);

  return maskActive;
}

export function useSkyPhase() {
  const [sky, setSky] = useState<{
    skyPhase: "midnight" | "dawn" | "day" | "dusk";
    isDark: boolean;
  } | null>(null);

  useEffect(() => {
    const onSkyPhase = (e: Event) => {
      const detail = (
        e as CustomEvent<{
          skyPhase?: "midnight" | "dawn" | "day" | "dusk";
          isDark?: boolean;
        }>
      ).detail;
      if (detail?.skyPhase !== undefined && detail?.isDark !== undefined) {
        setSky({ skyPhase: detail.skyPhase, isDark: detail.isDark });
      }
    };
    window.addEventListener("portfolio:sky-phase", onSkyPhase);
    return () => window.removeEventListener("portfolio:sky-phase", onSkyPhase);
  }, []);

  return sky;
}

/**
 * Ambient dotted grain background layer shared across both light and dark modes,
 * soft time-of-day atmospheric top aura, plus the centered Spider-Verse background logo.
 */
export function ThemeEffects() {
  const maskActive = useMaskActive();
  const sky = useSkyPhase();

  const getOutsideTint = () => {
    if (!sky) return "none";
    const { skyPhase, isDark } = sky;
    if (isDark) {
      if (skyPhase === "dawn") {
        return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(234, 88, 12, 0.10), rgba(220, 38, 38, 0.05) 42%, rgba(30, 58, 138, 0.08) 74%, transparent 100%)";
      }
      if (skyPhase === "dusk") {
        return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(249, 115, 22, 0.10), rgba(239, 68, 68, 0.06) 40%, rgba(234, 179, 8, 0.05) 68%, transparent 100%)";
      }
      if (skyPhase === "day") {
        return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(56, 189, 248, 0.12), rgba(30, 64, 175, 0.10) 55%, transparent 100%)";
      }
      return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(30, 58, 138, 0.18), rgba(15, 23, 42, 0.10) 60%, transparent 100%)";
    }
    if (skyPhase === "dawn" || skyPhase === "dusk") {
      return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(251, 146, 60, 0.14), rgba(248, 113, 113, 0.08) 40%, rgba(253, 224, 71, 0.08) 70%, transparent 100%)";
    }
    if (skyPhase === "midnight") {
      return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(30, 58, 138, 0.16), rgba(56, 189, 248, 0.10) 58%, transparent 100%)";
    }
    return "radial-gradient(ellipse 90% 55% at 50% 0%, rgba(56, 189, 248, 0.20), rgba(14, 165, 233, 0.08) 58%, transparent 100%)";
  };

  return (
    <>
      {/* Soft Time-of-Day Top Atmospheric Tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80 transition-[background-image] duration-700"
        style={{ backgroundImage: getOutsideTint() }}
      />

      {/* Centered Spider-Verse Logo */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 flex h-lvh items-center justify-center overflow-hidden"
      >
        <Image
          src="/images/hero-sec/spider-logo.png"
          alt=""
          width={1080}
          height={800}
          priority={false}
          className={`h-auto max-w-none w-[min(115vw,680px)] sm:w-[min(86vw,800px)] select-none transition-[opacity,transform] duration-300 ease-out ${
            maskActive
              ? "opacity-[0.16] dark:opacity-[0.2] scale-100"
              : "opacity-0 scale-90"
          }`}
        />
      </div>

      {/* Dotted Grain Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 dotted-grain-bg"
      />
    </>
  );
}
