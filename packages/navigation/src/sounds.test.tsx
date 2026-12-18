import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { SoundProvider, type SoundEngine } from "@tibeb-ui/sound";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { Pagination } from "./pagination/pagination.js";
import { Stepper } from "./stepper/stepper.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs/tabs.js";

function setup(ui: ReactNode) {
  const engine = {
    play: vi.fn(),
    setVolume: vi.fn(),
    setSounds: vi.fn(),
    supported: true,
  } satisfies SoundEngine;
  render(
    <SoundProvider engine={engine} storageKey={null}>
      {ui}
    </SoundProvider>,
  );
  return { user: userEvent.setup(), played: () => engine.play.mock.calls.map(([name]) => name) };
}

describe("navigation sounds", () => {
  it("tabs and pagination play a select tick; stepper steps play a step", async () => {
    const { user, played } = setup(
      <>
        <Tabs defaultValue="overview">
          <TabsList aria-label="Invoice">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">Total ETB 12,400</TabsContent>
          <TabsContent value="payments">2 payments</TabsContent>
        </Tabs>
        <Pagination totalPages={5} />
        <Stepper
          steps={[{ title: "Business" }, { title: "Contact" }]}
          current={1}
          onStepSelect={() => {}}
        />
      </>,
    );
    await user.click(screen.getByRole("tab", { name: "Payments" }));
    await user.click(screen.getByRole("button", { name: /next/i }));
    await user.click(screen.getByRole("button", { name: /Business/ }));
    expect(played()).toEqual(["select", "select", "step"]);
  });
});
