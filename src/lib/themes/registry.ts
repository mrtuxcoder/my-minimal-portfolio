export type ThemeId = "light" | "dark";

export type ThemeTransitionType = "circular" | "none";

export interface ThemeDefinition {
  id: ThemeId;
  label: string;
  description: string;
  /** Underlying color-scheme for browser UI (scrollbars, form controls) */
  colorScheme: "light" | "dark";
  /** Transition style used when switching into this theme */
  transition: ThemeTransitionType;
}

export const THEME_STORAGE_KEY = "theme";
export const DEFAULT_THEME: ThemeId = "dark";

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: "light",
    label: "Light",
    description: "Clean minimal daylight palette",
    colorScheme: "light",
    transition: "circular",
  },
  {
    id: "dark",
    label: "Dark",
    description: "Low-glare obsidian workspace",
    colorScheme: "dark",
    transition: "circular",
  },
] as const;

export const THEME_IDS: ThemeId[] = THEMES.map((t) => t.id);

export function isValidTheme(value: unknown): value is ThemeId {
  return typeof value === "string" && THEME_IDS.includes(value as ThemeId);
}

export function getThemeDefinition(id: string | undefined): ThemeDefinition {
  return THEMES.find((t) => t.id === id) ?? THEMES[1];
}

export function getNextTheme(currentId: string | undefined): ThemeId {
  const index = THEMES.findIndex((t) => t.id === currentId);
  const nextIndex = index === -1 ? 0 : (index + 1) % THEMES.length;
  return THEMES[nextIndex].id;
}

/**
 * Synchronously updates theme classes on <html> so View Transitions
 * capture the exact before/after DOM snapshot.
 */
export function applyThemeClass(themeId: ThemeId): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  for (const id of THEME_IDS) {
    root.classList.remove(id);
  }
  root.classList.add(themeId);
  root.style.colorScheme = getThemeDefinition(themeId).colorScheme;
}
