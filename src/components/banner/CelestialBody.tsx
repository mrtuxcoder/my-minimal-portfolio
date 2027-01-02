"use client";

import { useMemo } from "react";
import { getOrbitPoint, type UnifiedCelestialState } from "./useSolarClock";

interface CelestialBodyProps {
  isDark: boolean;
  celestial: UnifiedCelestialState;
}

const STARS = [
  { id: 1, x: 12, y: 20, size: 1.5, duration: "3.1s", delay: "0s" },
  { id: 2, x: 22, y: 38, size: 1, duration: "4.2s", delay: "0.8s" },
  { id: 3, x: 31, y: 16, size: 2, duration: "2.8s", delay: "1.4s" },
  { id: 4, x: 42, y: 28, size: 1.2, duration: "3.9s", delay: "0.4s" },
  { id: 5, x: 58, y: 18, size: 1.8, duration: "3.3s", delay: "1.1s" },
  { id: 6, x: 67, y: 34, size: 1, duration: "4.6s", delay: "0.2s" },
  { id: 7, x: 76, y: 22, size: 1.6, duration: "2.9s", delay: "1.9s" },
  { id: 8, x: 85, y: 40, size: 1.2, duration: "3.7s", delay: "0.7s" },
  { id: 9, x: 91, y: 17, size: 1.5, duration: "4.1s", delay: "1.5s" },
  { id: 10, x: 16, y: 60, size: 1, duration: "3.4s", delay: "2.1s" },
  { id: 11, x: 73, y: 58, size: 1.3, duration: "3.8s", delay: "1.2s" },
];

export function CelestialBody({
  isDark,
  celestial,
}: CelestialBodyProps) {
  // Dark mode always presents the Moon; Light mode always presents the Sun
  const showMoon = isDark;

  // Build exact SVG path matching getOrbitPoint so the orb rides dead-center on the orbit
  const orbitPath = useMemo(() => {
    const steps = 48;
    const pts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const { xPercent, yPercent } = getOrbitPoint(t);
      const x = (xPercent / 100) * 768;
      const y = (yPercent / 100) * 112;
      pts.push(`${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return pts.join(" ");
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Starfield (visible in dark mode) */}
      {isDark &&
        STARS.map((star) => (
          <span
            key={star.id}
            className="animate-star-twinkle absolute rounded-full bg-slate-100"
            style={
              {
                left: `${star.x}%`,
                top: `${star.y}%`,
                width: `${star.size * 1.5}px`,
                height: `${star.size * 1.5}px`,
                "--twinkle-duration": star.duration,
                "--twinkle-delay": star.delay,
              } as React.CSSProperties
            }
          />
        ))}

      {/* Centered Orbital Arc Guide */}
      <svg
        viewBox="0 0 768 112"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
      >
        <path
          d={orbitPath}
          fill="none"
          stroke={isDark ? "rgba(226, 232, 240, 0.16)" : "rgba(15, 23, 42, 0.14)"}
          strokeWidth="1.1"
          strokeDasharray="3 5"
        />
      </svg>

      {/* Single continuous Sun/Moon orb along the orbit */}
      <div
        className="pointer-events-none relative z-20 flex h-16 w-16 items-center justify-center rounded-full"
        style={{
          position: "absolute",
          left: `${celestial.xPercent}%`,
          top: `${celestial.yPercent}%`,
          opacity: celestial.opacity,
          transform: "translate(-50%, -50%)",
        }}
      >
        {showMoon ? (
          <div className="relative flex h-7 w-7 sm:h-8 sm:w-8 items-center justify-center">
            <span className="absolute -inset-3 rounded-full bg-slate-200/18 blur-md" />
            <span className="absolute -inset-1.5 rounded-full bg-sky-200/25 blur-sm" />
            <svg viewBox="0 0 36 36" className="relative h-full w-full drop-shadow-[0_0_8px_rgba(226,232,240,0.65)]">
              <defs>
                <radialGradient id="moonGrad" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#f8fafc" />
                  <stop offset="65%" stopColor="#cbd5e1" />
                  <stop offset="100%" stopColor="#94a3b8" />
                </radialGradient>
              </defs>
              <circle cx="18" cy="18" r="14" fill="url(#moonGrad)" />
              <circle cx="13" cy="13" r="2.2" fill="#94a3b8" opacity="0.45" />
              <circle cx="22" cy="15" r="1.4" fill="#94a3b8" opacity="0.35" />
              <circle cx="17" cy="23" r="2.6" fill="#94a3b8" opacity="0.4" />
            </svg>
          </div>
        ) : (
          <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center">
            <span className="animate-sun-pulse absolute -inset-3.5 rounded-full bg-amber-300/35 blur-md" />
            <span className="absolute -inset-2 rounded-full bg-yellow-200/50 blur-sm" />
            <svg viewBox="0 0 36 36" className="relative h-full w-full drop-shadow-[0_0_10px_rgba(251,191,36,0.75)]">
              <defs>
                <radialGradient id="sunGrad" cx="40%" cy="40%" r="60%">
                  <stop offset="0%" stopColor="#fef08a" />
                  <stop offset="60%" stopColor="#fbbf24" />
                  <stop offset="100%" stopColor="#f59e0b" />
                </radialGradient>
              </defs>
              <circle cx="18" cy="18" r="12" fill="url(#sunGrad)" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
