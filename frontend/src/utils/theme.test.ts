import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DARK_CLASS,
  THEME_STORAGE_KEY,
  applyTheme,
  getSystemTheme,
  readStoredTheme,
  writeStoredTheme,
} from "./theme";

describe("theme utilities", () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";
    vi.unstubAllGlobals();
  });

  it("ignores invalid stored theme values", () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "sepia");

    expect(readStoredTheme()).toBeNull();
  });

  it("reads the system light preference", () => {
    vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }));

    expect(getSystemTheme()).toBe("light");
  });

  it("falls back to dark when matchMedia is unavailable", () => {
    vi.stubGlobal("matchMedia", undefined);

    expect(getSystemTheme()).toBe("dark");
  });

  it("applies dark theme to the document element", () => {
    applyTheme("dark");

    expect(document.documentElement).toHaveClass(DARK_CLASS);
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
    expect(document.documentElement.style.colorScheme).toBe("dark");
  });

  it("applies light theme to the document element", () => {
    document.documentElement.classList.add(DARK_CLASS);

    applyTheme("light");

    expect(document.documentElement).not.toHaveClass(DARK_CLASS);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.documentElement.style.colorScheme).toBe("light");
  });

  it("writes the selected theme to localStorage", () => {
    writeStoredTheme("dark");

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
