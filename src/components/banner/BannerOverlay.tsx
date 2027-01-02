"use client";

import { useState } from "react";

interface BannerOverlayProps {
  isDark: boolean;
  formattedTime: string;
  formattedDate: string;
  skyPhase: "midnight" | "dawn" | "day" | "dusk";
  showTime?: boolean;
}

export function WallPoster() {
  const [posterSnatched, setPosterSnatched] = useState(false);

  return (
    <button
      type="button"
      onClick={() => setPosterSnatched(true)}
      aria-label="Snatch wall poster"
      title="Click to snatch poster off"
      className={`pointer-events-auto relative cursor-pointer px-6 py-2 sm:px-8 sm:py-2.5 bg-[#f5efe0] text-slate-900 shadow-[0_8px_20px_rgba(0,0,0,0.38)] border border-stone-300/80 rounded-[2px] text-center transition-all duration-500 ease-in focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 ${
        posterSnatched
          ? "translate-y-36 rotate-[18deg] scale-90 opacity-0 pointer-events-none"
          : "-rotate-1 hover:scale-[1.03] active:scale-95"
      }`}
    >
      {/* Masking tape strips at top-left & top-right */}
      <span
        className={`absolute -top-2 left-3 h-3 w-8 -rotate-12 bg-amber-100/85 border border-amber-200/70 shadow-2xs transition-opacity duration-200 ${
          posterSnatched ? "opacity-0" : "opacity-100"
        }`}
      />
      <span
        className={`absolute -top-2 right-3 h-3 w-8 rotate-12 bg-amber-100/85 border border-amber-200/70 shadow-2xs transition-opacity duration-200 ${
          posterSnatched ? "opacity-0" : "opacity-100"
        }`}
      />
      <div
        className="text-xl sm:text-3xl italic leading-none text-slate-900"
        style={{ fontFamily: "var(--font-serif-display), serif" }}
      >
        @mrtuxcoder
      </div>
      <div
        className="mt-1 text-[8px] sm:text-[9px] tracking-[0.2em] text-stone-600 uppercase whitespace-nowrap"
        style={{ fontFamily: "var(--font-space), sans-serif" }}
      >
        Linux • DevOps • Infrastructure
      </div>
    </button>
  );
}

export function BannerOverlay({
  isDark,
  formattedTime,
  formattedDate,
  skyPhase,
  showTime = true,
}: BannerOverlayProps) {
  const titleClass = isDark ? "text-slate-100" : "text-slate-900";
  const subClass = isDark ? "text-slate-200/90" : "text-slate-800/90";
  const cornerTextClass = isDark
    ? "text-slate-300/75"
    : skyPhase === "midnight"
      ? "text-slate-100"
      : "text-slate-950";
  const titleShadow = isDark
    ? "0 4px 14px rgba(0, 0, 0, 0.85), 0 1px 3px rgba(0, 0, 0, 0.9)"
    : "0 4px 14px rgba(15, 23, 42, 0.22), 0 1px 2px rgba(255, 255, 255, 0.75)";

  return (
    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center select-none">
      {/* Soft seamless inner depth (no outer border or inner crease line) */}
      <div
        aria-hidden="true"
        className="absolute inset-0 rounded-2xl"
        style={{
          boxShadow: isDark
            ? [
                "inset 0 6px 14px -4px rgba(0, 0, 0, 0.45)",
                "inset 0 -6px 14px -4px rgba(0, 0, 0, 0.38)",
                "inset 8px 0 16px -4px rgba(0, 0, 0, 0.40)",
                "inset -8px 0 16px -4px rgba(0, 0, 0, 0.40)",
              ].join(", ")
            : [
                "inset 0 6px 12px -4px rgba(15, 23, 42, 0.12)",
                "inset 0 -6px 12px -4px rgba(15, 23, 42, 0.09)",
                "inset 8px 0 14px -4px rgba(15, 23, 42, 0.10)",
                "inset -8px 0 14px -4px rgba(15, 23, 42, 0.10)",
              ].join(", "),
        }}
      />

      {/* Subtle center readability scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background: isDark
            ? "radial-gradient(ellipse at center, rgba(2,6,23,0.30) 0%, transparent 64%)"
            : "radial-gradient(ellipse at center, rgba(255,255,255,0.48) 0%, transparent 72%)",
        }}
      />

      {/* Static Editorial Serif underneath */}
      <div className="relative z-10 text-center px-4">
        <div
          className={`text-2xl sm:text-3xl italic leading-none ${titleClass}`}
          style={{
            fontFamily: "var(--font-serif-display), serif",
            textShadow: titleShadow,
          }}
        >
          @mrtuxcoder
        </div>
        <div
          className={`mt-1 text-[9px] sm:text-[10px] tracking-[0.22em] uppercase ${subClass}`}
          style={{ fontFamily: "var(--font-space), sans-serif" }}
        >
          Linux • DevOps • Infrastructure
        </div>
      </div>

      {/* Subtle top-left corner date indicator (no background) */}
      {formattedDate && (
        <span
          className={`absolute top-2 left-3 z-10 font-mono text-[9px] tracking-wide ${cornerTextClass}`}
        >
          {formattedDate}
        </span>
      )}

      {/* Subtle top-right corner time indicator (no background) */}
      {showTime && (
        <span
          className={`absolute top-2 right-3 z-10 font-mono text-[9px] tracking-wide ${cornerTextClass}`}
        >
          ~ {formattedTime}
        </span>
      )}
    </div>
  );
}
