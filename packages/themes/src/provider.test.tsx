import { act, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { createTheme } from "./create-theme.js";
import { ThemeProvider, ThemeScope, useTheme } from "./provider.js";

function ModeControls() {
  const { mode, resolvedMode, setMode, theme } = useTheme();
  return (
    <div>
      <output aria-label="mode">{mode}</output>
      <output aria-label="resolved">{resolvedMode}</output>
      <output aria-label="theme">{theme.name}</output>
      <button onClick={() => setMode("dark")}>Dark</button>
      <button onClick={() => setMode("light")}>Light</button>
      <button onClick={() => setMode("system")}>System</button>
    </div>
  );
}

function stubPrefersDark(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return query.includes("dark") ? matches : false;
    },
    media: query,
    addEventListener: (_: string, l: () => void) => listeners.add(l),
    removeEventListener: (_: string, l: () => void) => listeners.delete(l),
  }));
  return (next: boolean) => {
    matches = next;
    listeners.forEach((l) => l());
  };
}

describe("ThemeProvider", () => {
  it("writes theme variables and applies the resolved mode to <html>", () => {
    stubPrefersDark(false);
    const { container } = render(
      <ThemeProvider defaultMode="dark">
        <ModeControls />
      </ThemeProvider>,
    );
    const style = container.querySelector("style[data-tibeb-theme]");
    expect(style?.textContent).toContain("--tb-primary");
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.dataset.theme).toBe("modern-saas");
    expect(screen.getByLabelText("resolved")).toHaveTextContent("dark");
  });

  it("switches mode, persists it and follows the system preference", async () => {
    const setSystemDark = stubPrefersDark(false);
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ModeControls />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("mode")).toHaveTextContent("system");
    expect(screen.getByLabelText("resolved")).toHaveTextContent("light");

    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(localStorage.getItem("tibeb-theme-mode")).toBe("dark");
    expect(document.documentElement).toHaveClass("dark");

    await user.click(screen.getByRole("button", { name: "System" }));
    act(() => setSystemDark(true));
    expect(screen.getByLabelText("resolved")).toHaveTextContent("dark");
    act(() => setSystemDark(false));
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("restores the stored preference", () => {
    stubPrefersDark(false);
    localStorage.setItem("tibeb-theme-mode", "dark");
    render(
      <ThemeProvider defaultMode="light">
        <ModeControls />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("mode")).toHaveTextContent("dark");
  });

  it("supports controlled mode without touching storage", async () => {
    stubPrefersDark(false);
    const onModeChange = vi.fn();
    const user = userEvent.setup();
    render(
      <ThemeProvider mode="light" onModeChange={onModeChange}>
        <ModeControls />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole("button", { name: "Dark" }));
    expect(onModeChange).toHaveBeenCalledWith("dark");
    expect(screen.getByLabelText("mode")).toHaveTextContent("light");
    expect(localStorage.getItem("tibeb-theme-mode")).toBeNull();
  });

  it("uses the provided theme", () => {
    stubPrefersDark(false);
    render(
      <ThemeProvider theme={createTheme({ preset: "luxury" })}>
        <ModeControls />
      </ThemeProvider>,
    );
    expect(screen.getByLabelText("theme")).toHaveTextContent("luxury");
    expect(document.documentElement.dataset.theme).toBe("luxury");
  });

  it("renders unescaped CSS on the server", () => {
    const html = renderToString(
      <ThemeProvider theme={createTheme({ typography: { fontFamily: "Inter" } })}>
        <p>content</p>
      </ThemeProvider>,
    );
    expect(html).toContain('--tb-font-sans: "Inter"');
    expect(html).not.toContain("&quot;Inter&quot;");
  });

  it("throws a helpful error when useTheme is used outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<ModeControls />)).toThrow(/useTheme must be used within <ThemeProvider>/);
  });
});

describe("ThemeScope", () => {
  it("applies a theme and mode to a region with inline variables", () => {
    const theme = createTheme({ preset: "creative" });
    render(
      <ThemeScope theme={theme} mode="dark" data-testid="scope" className="p-4">
        content
      </ThemeScope>,
    );
    const scope = screen.getByTestId("scope");
    expect(scope).toHaveClass("dark", "p-4");
    expect(scope.style.getPropertyValue("--tb-primary")).toBe(theme.dark.colors.primary);
    expect(scope.dataset.theme).toBe("creative");
  });
});
