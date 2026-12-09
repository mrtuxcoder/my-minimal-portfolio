"use client";

import { useCallback, useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  DEFAULT_THEME,
  THEMES,
  getNextTheme,
  getThemeDefinition,
  isValidTheme,
  type ThemeId,
} from "./registry";
import { runThemeTransition, type TransitionOrigin } from "./transitions";

export function usePortfolioTheme() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const rawTheme = resolvedTheme ?? theme;
  const activeTheme: ThemeId =
    mounted && isValidTheme(rawTheme) ? rawTheme : DEFAULT_THEME;

  const setThemeWithTransition = useCallback(
    (nextTheme: ThemeId, origin?: TransitionOrigin) => {
      const def = getThemeDefinition(nextTheme);
      runThemeTransition(def.transition, {
        nextTheme,
        origin,
        commit: () => setTheme(nextTheme),
      });
    },
    [setTheme]
  );

  const cycleTheme = useCallback(
    (origin?: TransitionOrigin) => {
      const next = getNextTheme(activeTheme);
      setThemeWithTransition(next, origin);
    },
    [activeTheme, setThemeWithTransition]
  );

  return {
    mounted,
    theme: activeTheme,
    themeDefinition: getThemeDefinition(activeTheme),
    themes: THEMES,
    setTheme: setThemeWithTransition,
    cycleTheme,
  };
}
