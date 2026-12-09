"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

/**
 * Ambient dotted grain background layer shared across both light and dark modes,
 * plus the centered Spider-Verse background logo toggled with the avatar mask.
 */
export function ThemeEffects() {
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

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
      >
        <Image
          src="/images/hero-sec/spider-logo.png"
          alt=""
          width={1080}
          height={800}
          priority={false}
          className={`h-auto max-w-none w-[min(115vw,680px)] sm:w-[min(86vw,800px)] select-none transition-all duration-300 ease-out ${
            maskActive
              ? "opacity-[0.16] dark:opacity-[0.2] scale-100"
              : "opacity-0 scale-90"
          }`}
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 dotted-grain-bg"
      />
    </>
  );
}
