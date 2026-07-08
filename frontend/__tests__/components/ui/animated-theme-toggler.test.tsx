import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AnimatedThemeToggler } from "#/components/ui/animated-theme-toggler";
import { DARK_CLASS, THEME_STORAGE_KEY } from "#/utils/theme";

describe("AnimatedThemeToggler", () => {
  afterEach(() => {
    window.localStorage.clear();
    document.documentElement.className = "";
    document.documentElement.removeAttribute("data-theme");
    document.documentElement.style.colorScheme = "";
    vi.unstubAllGlobals();
  });

  const stubMatchMedia = () =>
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }),
    );

  it("switches from dark to light and persists the selection", async () => {
    document.documentElement.classList.add(DARK_CLASS);
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.style.colorScheme = "dark";
    stubMatchMedia();

    render(<AnimatedThemeToggler sound={false} />);

    await userEvent.click(screen.getByRole("button"));

    expect(document.documentElement).not.toHaveClass(DARK_CLASS);
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
  });

  it("keeps multiple toggler instances in sync within the same tab", async () => {
    document.documentElement.classList.add(DARK_CLASS);
    document.documentElement.setAttribute("data-theme", "dark");
    document.documentElement.style.colorScheme = "dark";
    stubMatchMedia();

    render(
      <>
        <AnimatedThemeToggler sound={false} />
        <AnimatedThemeToggler sound={false} />
      </>,
    );

    const buttons = screen.getAllByRole("button");

    // Both start in dark mode (aria-pressed=true)
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "true");

    // Toggle the first instance
    await userEvent.click(buttons[0]);

    // The DOM has flipped to light
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

    // Both togglers must reflect the new state visually
    expect(buttons[0]).toHaveAttribute("aria-pressed", "false");
    expect(buttons[1]).toHaveAttribute("aria-pressed", "false");
  });
});
