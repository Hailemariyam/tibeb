import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoundToggle } from "./sound-toggle.js";

const mockEngine = () =>
  ({
    play: vi.fn(),
    setVolume: vi.fn(),
    setSounds: vi.fn(),
    supported: true,
  }) satisfies SoundEngine;

afterEach(() => window.localStorage.clear());

describe("SoundToggle", () => {
  it("is a toggle button that reports and switches the sound preference", async () => {
    const user = userEvent.setup();
    const engine = mockEngine();
    render(
      <SoundProvider engine={engine}>
        <SoundToggle label="የድምፅ ውጤቶች" />
      </SoundProvider>,
    );
    const toggle = screen.getByRole("button", { name: "የድምፅ ውጤቶች" });
    expect(toggle).toHaveAttribute("aria-pressed", "true");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "false");
    expect(engine.play).not.toHaveBeenCalled();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-pressed", "true");
    expect(engine.play).toHaveBeenCalledWith("toggleOn");
  });

  it("renders nothing outside a SoundProvider", () => {
    const { container } = render(<SoundToggle />);
    expect(container).toBeEmptyDOMElement();
  });
});
