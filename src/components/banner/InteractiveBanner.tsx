"use client";

import { useEffect, useRef, useState } from "react";
import { usePortfolioTheme } from "@/lib/themes";
import { AuroraLayer } from "./AuroraLayer";
import { BannerOverlay, WallPoster } from "./BannerOverlay";
import { CelestialBody } from "./CelestialBody";
import { CloudLayer, type WeatherMode } from "./CloudLayer";
import { calculateSolarState, formatLocalDate, useSolarClock } from "./useSolarClock";
import { WeatherCanvas } from "./WeatherCanvas";

export interface InteractiveBannerProps {
  /** Optional simulated hour (0..24) for previewing time-of-day; null/undefined uses real local time */
  simulatedHour?: number | null;
  /** Optional callback fired when the user updates the time on the orbit */
  onHourChange?: (hour: number) => void;
  /** Optional forced weather mode; "auto" cycles ambiently */
  weatherMode?: WeatherMode | "auto";
  /** Optional forced aurora state for testing; undefined lets aurora appear occasionally at night */
  forceAurora?: boolean;
  /** Whether to auto-sync theme to local time on initial mount */
  autoSyncTheme?: boolean;
  /** Whether to show the top-right time indicator (hide when spider-web easter egg is active) */
  showTime?: boolean;
  /** Optional callback to report current clock & weather info to a preview panel */
  onStateChange?: (info: {
    formattedTime: string;
    weather: WeatherMode;
    isDaytime: boolean;
    skyPhase: "midnight" | "dawn" | "day" | "dusk";
    auroraActive: boolean;
  }) => void;
}

const WEATHER_CYCLE: WeatherMode[] = ["clear", "breezy", "rain", "storm"];

export function InteractiveBanner({
  simulatedHour = null,
  onHourChange,
  weatherMode = "auto",
  forceAurora,
  autoSyncTheme = true,
  showTime = true,
  onStateChange,
}: InteractiveBannerProps) {
  const { mounted: themeMounted, theme, setTheme } = usePortfolioTheme();
  const [mounted, setMounted] = useState(false);
  const [ambientWeather, setAmbientWeather] = useState<WeatherMode>("breezy");
  const [ambientAurora, setAmbientAurora] = useState(false);
  const [internalHour, setInternalHour] = useState<number | null>(null);
  const [dayOffset, setDayOffset] = useState(0);
  const [timeScale, setTimeScale] = useState(1);
  const bannerRef = useRef<HTMLDivElement | null>(null);
  const autoSyncedRef = useRef(false);
  const animFrameRef = useRef<number>(0);
  const themeSyncDayRef = useRef<boolean | null>(null);

  const effectiveHour = simulatedHour !== null && simulatedHour !== undefined ? simulatedHour : internalHour;
  const rawSolar = useSolarClock(effectiveHour, dayOffset);
  const isDark = mounted && themeMounted ? theme === "dark" : true;
  // Moving +12h forward on theme toggle keeps orb position identical and advances date (+1) if crossing midnight (PM -> AM)
  const needsTwelveHourShift = mounted && isDark === rawSolar.isDaytime;
  const shiftedDayOffset = dayOffset + (needsTwelveHourShift && rawSolar.hour >= 12 ? 1 : 0);
  const solar = needsTwelveHourShift
    ? calculateSolarState(
        (rawSolar.hour + 12) % 24,
        rawSolar.isReady,
        formatLocalDate(rawSolar.baseDateMs, shiftedDayOffset),
        rawSolar.baseDateMs
      )
    : rawSolar;

  useEffect(() => {
    setMounted(true);
  }, []);

  // Auto-sync theme to local time once real clock is ready if user hasn't manually overridden
  useEffect(() => {
    if (!autoSyncTheme || !mounted || !rawSolar.isReady || autoSyncedRef.current) return;
    autoSyncedRef.current = true;

    const manualOverride = sessionStorage.getItem("banner:theme-override");
    if (!manualOverride) {
      setTheme(rawSolar.isDaytime ? "light" : "dark");
    }
  }, [autoSyncTheme, mounted, rawSolar.isReady, rawSolar.isDaytime, setTheme]);

  // Ambient weather cycle (slow, calm transitions)
  useEffect(() => {
    if (weatherMode !== "auto") return;
    const interval = setInterval(() => {
      setAmbientWeather((prev) => {
        const nextIdx = (WEATHER_CYCLE.indexOf(prev) + 1) % WEATHER_CYCLE.length;
        return WEATHER_CYCLE[nextIdx];
      });
    }, 45_000);
    return () => clearInterval(interval);
  }, [weatherMode]);

  const activeWeather: WeatherMode = weatherMode === "auto" ? ambientWeather : weatherMode;

  // Occasional Aurora Borealis special event at night when not storming
  useEffect(() => {
    if (forceAurora !== undefined) return;
    if (!isDark || activeWeather === "storm") {
      setAmbientAurora(false);
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    const scheduleCycle = () => {
      // Wait 20-35s, then shimmer for 16-22s
      const waitMs = 20_000 + Math.random() * 15_000;
      timeoutId = setTimeout(() => {
        setAmbientAurora(true);
        timeoutId = setTimeout(() => {
          setAmbientAurora(false);
          scheduleCycle();
        }, 16_000 + Math.random() * 6_000);
      }, waitMs);
    };

    scheduleCycle();
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [forceAurora, isDark, activeWeather]);

  const auroraActive = forceAurora !== undefined ? forceAurora && isDark : ambientAurora && isDark;

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("portfolio:sky-phase", {
        detail: { skyPhase: solar.skyPhase, isDark },
      })
    );
    onStateChange?.({
      formattedTime: solar.formattedTime,
      weather: activeWeather,
      isDaytime: solar.isDaytime,
      skyPhase: solar.skyPhase,
      auroraActive,
    });
  }, [solar.formattedTime, solar.isDaytime, solar.skyPhase, isDark, activeWeather, auroraActive, onStateChange]);

  const getSkyGradient = () => {
    if (isDark) {
      if (activeWeather === "storm") {
        return "linear-gradient(180deg, #0c1018 0%, #141b29 55%, #222b3d 100%)";
      }
      if (solar.skyPhase === "dawn") {
        return "linear-gradient(180deg, #111625 0%, #22273a 48%, #3c2a38 82%, #523935 100%)";
      }
      if (solar.skyPhase === "dusk") {
        return "linear-gradient(180deg, #101524 0%, #212538 46%, #3d2936 80%, #543934 100%)";
      }
      if (solar.skyPhase === "day") {
        return "linear-gradient(180deg, #0d1729 0%, #162642 55%, #23385a 100%)";
      }
      return "linear-gradient(180deg, #0b101b 0%, #131c2e 58%, #1d283d 100%)";
    }

    // Soft pastel Light mode gradients
    if (activeWeather === "storm") {
      return "linear-gradient(180deg, #94a3b8 0%, #cbd5e1 55%, #e2e8f0 100%)";
    }
    if (solar.skyPhase === "dawn") {
      return "linear-gradient(180deg, #bae6fd 0%, #e0f2fe 45%, #fed7aa 80%, #fef3c7 100%)";
    }
    if (solar.skyPhase === "dusk") {
      return "linear-gradient(180deg, #93c5fd 0%, #bfdbfe 42%, #fed7aa 78%, #fef3c7 100%)";
    }
    if (solar.skyPhase === "midnight") {
      return "linear-gradient(180deg, #3b60a8 0%, #6b8fd4 58%, #bfdbfe 100%)";
    }
    return "linear-gradient(180deg, #7dd3fc 0%, #bae6fd 55%, #e0f2fe 100%)";
  };

  // Smoothly decay time-lapse speed back to 1x using a single interval while active
  const isDecaying = timeScale > 1;
  useEffect(() => {
    if (!isDecaying) return;
    const timer = setInterval(() => {
      setTimeScale((prev) => {
        const next = 1 + (prev - 1) * 0.72;
        return next < 1.05 ? 1 : next;
      });
    }, 60);
    return () => clearInterval(timer);
  }, [isDecaying]);

  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const mod24 = (value: number) => ((value % 24) + 24) % 24;

  // Animate from a continuous hour in [6..30] (or any linear hour for keyboard steps)
  // to a target linear hour. Signed delta lets ArrowLeft step back without a 23h jump.
  const animateCycle = (
    fromHour24: number,
    toLinearHour: number,
    finalHour: number,
    finalIsDay: boolean,
    origin?: { x: number; y: number }
  ) => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const rawDelta = toLinearHour - fromHour24;
    const absDelta = Math.abs(rawDelta);

    let themeCommitted = false;
    const applyThemeWithRipple = (targetIsDay: boolean) => {
      if (themeCommitted) return;
      const nextTheme = targetIsDay ? "light" : "dark";
      const fallbackOrigin = bannerRef.current
        ? (() => {
            const r = bannerRef.current!.getBoundingClientRect();
            return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
          })()
        : undefined;
      if (theme !== nextTheme) {
        themeCommitted = true;
        setTheme(nextTheme, origin ?? fallbackOrigin);
      }
    };

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || absDelta < 0.08) {
      const crossings = Math.floor(toLinearHour / 24) - Math.floor(fromHour24 / 24);
      if (crossings !== 0) setDayOffset((d) => d + crossings);
      sessionStorage.removeItem("banner:theme-override");
      applyThemeWithRipple(finalIsDay);
      setInternalHour(finalHour);
      onHourChange?.(finalHour);
      return;
    }

    setTimeScale(1 + Math.min(23, absDelta * 1.4));
    const willFlipTheme = theme !== (finalIsDay ? "light" : "dark");
    // Keep orb glide crisp (320ms) when flipping themes so both the orbital glide and the circular ripple play cleanly back-to-back
    const duration = willFlipTheme ? 320 : Math.max(300, Math.min(950, 260 + absDelta * 55));
    const startTime = performance.now();
    themeSyncDayRef.current = fromHour24 >= 6 && fromHour24 < 18;
    let prevLinear = fromHour24;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 2.3);
      const linear = fromHour24 + rawDelta * eased;

      // Advance or rewind calendar date whenever a midnight boundary is crossed
      const midnightCrossings = Math.floor(linear / 24) - Math.floor(prevLinear / 24);
      if (midnightCrossings !== 0) {
        setDayOffset((d) => d + midnightCrossings);
      }
      prevLinear = linear;

      const cur = mod24(linear);
      setInternalHour(cur);

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = 0;
        setInternalHour(finalHour);
        onHourChange?.(finalHour);
        if (willFlipTheme) {
          sessionStorage.removeItem("banner:theme-override");
          applyThemeWithRipple(finalIsDay);
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  };

  // Touch/tap anywhere on the banner: move forward along the orbit loop, never reverse,
  // and never travel more than one 12h arc. Works from the real clock time, not the theme.
  const assignOrbitFromTap = (clientX: number, clientY: number) => {
    const el = bannerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const rawPercent = (clientX - rect.left) / rect.width;
    const progress = (rawPercent - 0.24) / 0.52;
    const currentIsDay = solar.isDaytime;
    const currentProgress = solar.celestial.progress;
    const halfStart = currentIsDay ? 6 : 18;
    const nextHalfStart = currentIsDay ? 18 : 30;
    const currentLinear = halfStart + currentProgress * 12;
    const EPS = 1e-6;
    // Right edge lands at 5:57 (progress ~0.9958), matching the original near-horizon look.
    const RIGHT_EDGE_HOURS = 11.95;

    let targetLinear: number;
    let finalIsDay: boolean;

    if (progress <= 0.05) {
      // Left edge: finish current arc at 6:00 AM/PM, next body rises on the left edge.
      targetLinear = nextHalfStart;
      finalIsDay = !currentIsDay;
    } else if (progress >= 0.95) {
      // Right edge: finish current arc to the right edge. Flip to the next body only
      // when the orb is already on the right edge, so the move stays <= 12h.
      if (currentProgress >= 0.9958333333333333 - EPS) {
        targetLinear = nextHalfStart + RIGHT_EDGE_HOURS;
        finalIsDay = !currentIsDay;
      } else {
        targetLinear = halfStart + RIGHT_EDGE_HOURS;
        finalIsDay = currentIsDay;
      }
    } else if (progress > currentProgress + EPS) {
      // Ahead on the current arc
      targetLinear = halfStart + progress * 12;
      finalIsDay = currentIsDay;
    } else if (progress < currentProgress - EPS) {
      // Behind the orb: complete this arc and land at the same progress on the next arc
      targetLinear = nextHalfStart + progress * 12;
      finalIsDay = !currentIsDay;
    } else {
      // Tapped the orb itself: keep the same instant (no-op)
      targetLinear = currentLinear;
      finalIsDay = currentIsDay;
    }

    const finalHour = mod24(targetLinear);
    animateCycle(currentLinear, targetLinear, finalHour, finalIsDay, {
      x: clientX,
      y: clientY,
    });
  };

  return (
    <div className="relative h-24 sm:h-28 w-full rounded-2xl">
      <div
        ref={bannerRef}
        role="slider"
        tabIndex={0}
        aria-label="Interactive weather and time-of-day portfolio banner"
        aria-valuemin={0}
        aria-valuemax={24}
        aria-valuenow={Number(solar.hour.toFixed(1))}
        aria-valuetext={solar.formattedTime}
        onClick={(e) => {
          assignOrbitFromTap(e.clientX, e.clientY);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            const delta = e.key === "ArrowRight" ? 1 : -1;
            const toLinear = solar.hour + delta;
            const next = mod24(toLinear);
            animateCycle(solar.hour, toLinear, next, next >= 6 && next < 18);
          }
        }}
        aria-orientation="horizontal"
        className="relative h-full w-full overflow-hidden rounded-2xl transition-colors duration-700 select-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:focus-visible:ring-slate-100"
        style={{ background: getSkyGradient() }}
      >
        {/* 1. Background Sky + Aurora -> 2. Clouds (z-10) */}
        <div className="pointer-events-none absolute inset-0 z-0">
          <AuroraLayer active={auroraActive} timeScale={timeScale} />
        </div>

        <div className="pointer-events-none absolute inset-0 z-10">
          <CloudLayer isDark={isDark} weather={activeWeather} timeScale={timeScale} />
        </div>

        {/* 3. Sun or Moon (z-20) */}
        <div className="pointer-events-none absolute inset-0 z-20">
          <CelestialBody isDark={isDark} celestial={solar.celestial} />
        </div>

        {/* 4. Weather & Texts (z-30) */}
        <div className="pointer-events-none absolute inset-0 z-30">
          <WeatherCanvas isDark={isDark} weather={activeWeather} burstSignal={null} timeScale={timeScale} />
          <BannerOverlay
            isDark={isDark}
            formattedTime={solar.formattedTime}
            formattedDate={solar.formattedDate}
            skyPhase={solar.skyPhase}
            showTime={showTime}
          />
        </div>
      </div>

      {/* Sibling Wall Poster outside role="slider" for valid accessibility nesting */}
      <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center overflow-hidden rounded-2xl">
        <WallPoster />
      </div>
    </div>
  );
}
