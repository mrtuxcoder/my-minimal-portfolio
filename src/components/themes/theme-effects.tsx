"use client";

/**
 * Ambient dotted grain background layer shared across both light and dark modes.
 */
export function ThemeEffects() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 dotted-grain-bg"
    />
  );
}
