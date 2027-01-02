"use client";

import { useEffect, useState } from "react";

export interface UnifiedCelestialState {
  /** Which orb is currently in the sky */
  body: "sun" | "moon";
  /** Horizontal position across banner (6% left to 94% right) */
  xPercent: number;
  /** Vertical position from top (26% at zenith, ~84% at 5:30, 102% below horizon at 6:00) */
  yPercent: number;
  /** Smooth fade at the horizon (0 at exact 6:00 AM/PM wrap, 1 above horizon) */
  opacity: number;
  /** 0..1 progress along the current 12h arc */
  progress: number;
}

export interface SolarClockState {
  hour: number;
  formattedTime: string;
  formattedDate: string;
  baseDateMs: number | null;
  isDaytime: boolean;
  isReady: boolean;
  skyPhase: "midnight" | "dawn" | "day" | "dusk";
  celestial: UnifiedCelestialState;
}

export function getOrbitPoint(progress: number): { xPercent: number; yPercent: number } {
  const clamped = Math.max(0, Math.min(1, progress));
  const arcHeight = Math.sin(Math.PI * clamped);
  // Centered symmetrically: 24% left to 76% right (center 50%), clearing the bottom-left avatar on mobile & desktop
  const xPercent = 24 + 52 * clamped;
  const yPercent = 98 - 70 * arcHeight;
  return { xPercent, yPercent };
}

function computeUnifiedOrb(hour: number): UnifiedCelestialState {
  const isDaytime = hour >= 6 && hour < 18;
  const body: "sun" | "moon" = isDaytime ? "sun" : "moon";

  // 12-hour cycle:
  // Sun:  06:00 (t=0) -> 12:00 PM (t=0.5) -> 18:00 (t=1)
  // Moon: 18:00 (t=0) -> 12:00 AM (t=0.5) -> 06:00 (t=1)
  const progress = isDaytime ? (hour - 6) / 12 : ((hour + 6) % 24) / 12;
  const clamped = Math.max(0, Math.min(1, progress));
  const { xPercent, yPercent } = getOrbitPoint(clamped);

  return {
    body,
    xPercent,
    yPercent,
    opacity: 1,
    progress: clamped,
  };
}

export function formatLocalDate(baseTimestampMs: number | null, dayOffset = 0): string {
  if (baseTimestampMs === null) return "";
  const d = new Date(baseTimestampMs);
  d.setDate(d.getDate() + dayOffset);
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function calculateSolarState(
  hourValue: number,
  isReady = true,
  formattedDate = "",
  baseDateMs: number | null = null
): SolarClockState {
  const hour = ((hourValue % 24) + 24) % 24;
  // Floor to the current minute with a tiny epsilon so IEEE-754 drift does not
  // skip a minute (e.g. 7.2h -> 7:12), while the readout never rounds into the next minute early.
  const totalMinutes = Math.floor(hour * 60 + 1e-6) % (24 * 60);
  const wholeHours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = wholeHours >= 12 ? "PM" : "AM";
  const displayHour = wholeHours % 12 === 0 ? 12 : wholeHours % 12;
  const formattedTime = `${displayHour}:${minutes.toString().padStart(2, "0")} ${period}`;

  const isDaytime = hour >= 6 && hour < 18;

  let skyPhase: SolarClockState["skyPhase"] = "midnight";
  if (hour >= 5 && hour < 7) skyPhase = "dawn";
  else if (hour >= 7 && hour < 17) skyPhase = "day";
  else if (hour >= 17 && hour < 19) skyPhase = "dusk";

  return {
    hour,
    formattedTime,
    formattedDate,
    baseDateMs,
    isDaytime,
    isReady,
    skyPhase,
    celestial: computeUnifiedOrb(hour),
  };
}

export function useSolarClock(simulatedHour?: number | null, dayOffset = 0): SolarClockState {
  const [liveHour, setLiveHour] = useState<number>(12);
  const [baseDateMs, setBaseDateMs] = useState<number | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setLiveHour(now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600);
      setBaseDateMs(now.getTime());
      setIsReady(true);
    };
    update();
    // Update every 10s so real-time motion is smooth pixel-by-pixel
    const timer = setInterval(update, 10_000);
    return () => clearInterval(timer);
  }, []);

  const isSimulated = simulatedHour !== null && simulatedHour !== undefined;
  const activeHour = isSimulated ? simulatedHour : liveHour;
  const formattedDate = formatLocalDate(baseDateMs, dayOffset);
  return calculateSolarState(activeHour, isSimulated || isReady, formattedDate, baseDateMs);
}
