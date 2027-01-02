"use client";

import { useEffect, useId, useRef } from "react";

export type WeatherMode = "clear" | "breezy" | "rain" | "storm";

interface CloudLayerProps {
  isDark: boolean;
  weather: WeatherMode;
  /** Time-lapse playback multiplier (1 = real-time, >1 = fast-forward on tap) */
  timeScale?: number;
}

interface PuffSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

interface CloudSpec {
  id: string;
  top: string;
  width: number;
  height: number;
  depth: 1 | 2 | 3;
  direction: "ltr" | "rtl";
  durationSec: number;
  delaySec: number;
  opacity: number;
  variant: 0 | 1 | 2;
}

// Organic cumulus puff clusters for fluffy, spongy silhouettes
const PUFF_VARIANTS: Record<0 | 1 | 2, PuffSpec[]> = {
  0: [
    { cx: 30, cy: 31, rx: 18, ry: 11 },
    { cx: 48, cy: 23, rx: 22, ry: 16 },
    { cx: 70, cy: 26, rx: 20, ry: 14 },
    { cx: 89, cy: 32, rx: 16, ry: 10 },
    { cx: 60, cy: 33, rx: 32, ry: 10 },
  ],
  1: [
    { cx: 26, cy: 32, rx: 16, ry: 10 },
    { cx: 44, cy: 25, rx: 19, ry: 14 },
    { cx: 66, cy: 21, rx: 23, ry: 16 },
    { cx: 88, cy: 29, rx: 18, ry: 12 },
    { cx: 58, cy: 33, rx: 34, ry: 10 },
  ],
  2: [
    { cx: 28, cy: 30, rx: 17, ry: 11 },
    { cx: 52, cy: 22, rx: 24, ry: 16 },
    { cx: 78, cy: 25, rx: 20, ry: 14 },
    { cx: 94, cy: 32, rx: 14, ry: 9 },
    { cx: 62, cy: 33, rx: 34, ry: 10 },
  ],
};

// Deterministic, well-separated cloud lanes with independent directions sweeping across the full banner
const CLOUDS: CloudSpec[] = [
  { id: "c1", top: "10%", width: 84, height: 34, depth: 1, direction: "ltr", durationSec: 120, delaySec: -15, opacity: 0.52, variant: 0 },
  { id: "c2", top: "24%", width: 104, height: 40, depth: 2, direction: "rtl", durationSec: 96, delaySec: -38, opacity: 0.68, variant: 1 },
  { id: "c3", top: "40%", width: 96, height: 36, depth: 2, direction: "ltr", durationSec: 108, delaySec: -68, opacity: 0.64, variant: 2 },
  { id: "c4", top: "58%", width: 116, height: 44, depth: 3, direction: "rtl", durationSec: 86, delaySec: -12, opacity: 0.76, variant: 1 },
  { id: "c5", top: "18%", width: 88, height: 34, depth: 1, direction: "rtl", durationSec: 134, delaySec: -88, opacity: 0.5, variant: 2 },
  { id: "c6", top: "52%", width: 102, height: 38, depth: 3, direction: "ltr", durationSec: 92, delaySec: -48, opacity: 0.74, variant: 0 },
  { id: "c7", top: "32%", width: 80, height: 32, depth: 1, direction: "ltr", durationSec: 114, delaySec: -96, opacity: 0.54, variant: 1 },
  { id: "c8", top: "64%", width: 106, height: 40, depth: 3, direction: "rtl", durationSec: 90, delaySec: -64, opacity: 0.72, variant: 2 },
];

const WIND_STREAKS = [
  { id: "w1", top: "22%", width: 56, duration: "15s", delay: "-2s" },
  { id: "w2", top: "45%", width: 80, duration: "12.5s", delay: "-7s" },
  { id: "w3", top: "70%", width: 64, duration: "17s", delay: "-4.5s" },
  { id: "w4", top: "32%", width: 48, duration: "14s", delay: "-10s" },
];

export function CloudLayer({
  isDark,
  weather,
  timeScale = 1,
}: CloudLayerProps) {
  const layerRef = useRef<HTMLDivElement | null>(null);
  const uid = useId().replace(/:/g, "");
  const spongeFilterId = `cloud-sponge-${uid}`;
  const gradTopId = `cloud-top-${uid}`;
  const gradUnderId = `cloud-under-${uid}`;

  useEffect(() => {
    const el = layerRef.current;
    if (!el || typeof el.getAnimations !== "function") return;
    const animations = el.getAnimations({ subtree: true });
    for (const anim of animations) {
      anim.playbackRate = timeScale;
    }
  }, [timeScale]);

  const speedMultiplier =
    weather === "storm" ? 0.8 : weather === "breezy" || weather === "rain" ? 0.9 : 1;

  const windOpacity =
    weather === "storm"
      ? "opacity-65"
      : weather === "breezy" || weather === "rain"
        ? "opacity-45"
        : "opacity-25";

  // Volumetric colors: bright cottony top fading to soft shaded underside
  const topHighlight = isDark
    ? weather === "storm"
      ? "#334155"
      : "#475569"
    : weather === "storm"
      ? "#e2e8f0"
      : "#ffffff";

  const midBody = isDark
    ? weather === "storm"
      ? "#1e293b"
      : "#2a374c"
    : weather === "storm"
      ? "#cbd5e1"
      : "#f1f5f9";

  const underShadow = isDark
    ? weather === "storm"
      ? "#0b1220"
      : "#162032"
    : weather === "storm"
      ? "#94a3b8"
      : "#cbd5e1";

  return (
    <div ref={layerRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Shared SVG filter & volumetric gradients for soft, spongy clouds */}
      <svg className="absolute h-0 w-0" aria-hidden="true">
        <defs>
          <filter id={spongeFilterId} x="-15%" y="-20%" width="130%" height="145%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.065"
              numOctaves="3"
              seed="7"
              result="noise"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="noise"
              scale="3.8"
              xChannelSelector="R"
              yChannelSelector="G"
              result="organic"
            />
            <feGaussianBlur in="organic" stdDeviation="1.35" />
          </filter>

          <linearGradient id={gradTopId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={topHighlight} stopOpacity="0.98" />
            <stop offset="55%" stopColor={midBody} stopOpacity="0.92" />
            <stop offset="100%" stopColor={underShadow} stopOpacity="0.82" />
          </linearGradient>

          <linearGradient id={gradUnderId} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor={midBody} stopOpacity="0.35" />
            <stop offset="100%" stopColor={underShadow} stopOpacity="0.85" />
          </linearGradient>
        </defs>
      </svg>

      {/* Subtle drifting wind / air currents */}
      <div className={`absolute inset-0 transition-opacity duration-700 ${windOpacity}`}>
        {WIND_STREAKS.map((streak) => (
          <div
            key={streak.id}
            className="animate-wind-streak absolute inset-x-0"
            style={
              {
                top: streak.top,
                "--wind-duration": streak.duration,
                "--wind-delay": streak.delay,
              } as React.CSSProperties
            }
          >
            <div
              className="h-px rounded-full"
              style={{
                width: `${streak.width}px`,
                background: isDark
                  ? "linear-gradient(90deg, transparent, rgba(148,163,184,0.45), transparent)"
                  : "linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent)",
              }}
            />
          </div>
        ))}
      </div>

      {/* Independent, bidirectional drifting spongy clouds */}
      {CLOUDS.map((cloud) => {
        const effectiveDuration = `${(cloud.durationSec * speedMultiplier).toFixed(1)}s`;
        const effectiveDelay = `${(cloud.delaySec * speedMultiplier).toFixed(1)}s`;
        const driftClass = cloud.direction === "ltr" ? "animate-cloud-ltr" : "animate-cloud-rtl";
        const puffs = PUFF_VARIANTS[cloud.variant];
        const depthBlur = cloud.depth === 1 ? "blur-[0.9px]" : "";
        const depthOpacity = cloud.depth === 1 ? cloud.opacity * 0.78 : cloud.opacity;

        return (
          <div
            key={cloud.id}
            className={`${driftClass} pointer-events-none absolute inset-x-0`}
            style={
              {
                top: cloud.top,
                "--drift-duration": effectiveDuration,
                "--drift-delay": effectiveDelay,
              } as React.CSSProperties
            }
          >
            <div
              className={`pointer-events-none block ${depthBlur}`}
              style={{
                width: `${cloud.width}px`,
                height: `${cloud.height}px`,
                opacity: depthOpacity,
              }}
            >
              <svg viewBox="0 0 120 50" className="h-full w-full overflow-visible">
                {/* Soft shaded underside puffs */}
                <g filter={`url(#${spongeFilterId})`} transform="translate(0, 3.2)">
                  {puffs.map((p, idx) => (
                    <ellipse
                      key={`u-${idx}`}
                      cx={p.cx}
                      cy={p.cy}
                      rx={p.rx}
                      ry={p.ry}
                      fill={`url(#${gradUnderId})`}
                    />
                  ))}
                </g>

                {/* Main volumetric spongy cumulus puffs */}
                <g filter={`url(#${spongeFilterId})`}>
                  {puffs.map((p, idx) => (
                    <ellipse
                      key={`m-${idx}`}
                      cx={p.cx}
                      cy={p.cy}
                      rx={p.rx}
                      ry={p.ry}
                      fill={`url(#${gradTopId})`}
                    />
                  ))}
                </g>

                {/* Upper cottony crown highlights */}
                <g filter={`url(#${spongeFilterId})`} opacity={isDark ? 0.35 : 0.72}>
                  {puffs.slice(1, 3).map((p, idx) => (
                    <ellipse
                      key={`h-${idx}`}
                      cx={p.cx - 2}
                      cy={p.cy - 4}
                      rx={p.rx * 0.65}
                      ry={p.ry * 0.55}
                      fill={topHighlight}
                    />
                  ))}
                </g>
              </svg>
            </div>
          </div>
        );
      })}
    </div>
  );
}
