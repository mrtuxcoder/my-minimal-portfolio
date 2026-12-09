"use client";

import React from "react";
import { Moon, Sun } from "lucide-react";
import { usePortfolioTheme, type ThemeId } from "@/lib/themes";

const THEME_BUTTONS: {
  id: ThemeId;
  label: string;
  icon: (active: boolean) => React.ReactNode;
}[] = [
  {
    id: "light",
    label: "Light theme",
    icon: (active) => (
      <Sun
        className={`h-3.5 w-3.5 transition-transform ${
          active ? "text-amber-500 rotate-12" : "text-secondary"
        }`}
      />
    ),
  },
  {
    id: "dark",
    label: "Dark theme",
    icon: (active) => (
      <Moon
        className={`h-3.5 w-3.5 transition-transform ${
          active ? "text-primary -rotate-12" : "text-secondary"
        }`}
      />
    ),
  },
];

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { mounted, theme, setTheme } = usePortfolioTheme();

  const handleSelect = (
    id: ThemeId,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    setTheme(id, { x, y });
  };

  return (
    <div
      role="group"
      aria-label="Theme selector"
      className={`inline-flex h-8 items-center gap-0.5 rounded-lg border border-border bg-card p-0.5 select-none ${className}`}
    >
      {THEME_BUTTONS.map((btn) => {
        const active = mounted && theme === btn.id;
        return (
          <button
            key={btn.id}
            type="button"
            onClick={(e) => handleSelect(btn.id, e)}
            aria-label={btn.label}
            aria-pressed={active}
            title={btn.label}
            className={`group flex h-6.5 w-6.5 items-center justify-center rounded-md transition-colors cursor-pointer ${
              active
                ? "bg-muted text-primary shadow-xs"
                : "hover:bg-muted/60 text-secondary"
            }`}
          >
            {btn.icon(active)}
          </button>
        );
      })}
    </div>
  );
}
