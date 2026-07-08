export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "cisai_theme";

export const DARK_CLASS = "dark";

// Custom DOM event fired whenever the theme is changed by any instance of the
// theme toggler in the current tab. Other instances listen for this and sync
// their internal state so all togglers stay visually in sync.
export const THEME_CHANGE_EVENT = "cisai:theme-change";

export interface ThemeChangeEventDetail {
  theme: ThemeMode;
}

function isThemeMode(value: string | null): value is ThemeMode {
  return value === "light" || value === "dark";
}

export function readStoredTheme(): ThemeMode | null {
  if (typeof window === "undefined") return null;
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isThemeMode(stored) ? stored : null;
}

export function writeStoredTheme(theme: ThemeMode): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(THEME_STORAGE_KEY, theme);
}

export function getSystemTheme(): ThemeMode {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  ) {
    return "light";
  }
  return "dark";
}

export function getInitialTheme(): ThemeMode {
  return readStoredTheme() ?? getSystemTheme();
}

export function applyTheme(theme: ThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (theme === "dark") {
    root.classList.add(DARK_CLASS);
  } else {
    root.classList.remove(DARK_CLASS);
  }
  root.setAttribute("data-theme", theme);
  root.style.colorScheme = theme;
}

/**
 * Apply the theme to the DOM, persist it to storage, and dispatch a
 * `THEME_CHANGE_EVENT` so every other theme toggler instance in this tab
 * updates its visual state to match.
 */
export function setTheme(theme: ThemeMode): void {
  applyTheme(theme);
  writeStoredTheme(theme);
  if (typeof window !== "undefined") {
    const detail: ThemeChangeEventDetail = { theme };
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail }));
  }
}
