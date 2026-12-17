import { render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../dialog/dialog.js";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../tooltip/tooltip.js";
import { PortalContainerProvider } from "./portal-container.js";

function Scoped({ own }: { own?: boolean }) {
  const [region, setRegion] = useState<HTMLDivElement | null>(null);
  const [other, setOther] = useState<HTMLDivElement | null>(null);
  return (
    <>
      <div ref={setRegion} data-testid="region" />
      <div ref={setOther} data-testid="other" />
      <PortalContainerProvider container={region}>
        <Dialog open>
          <DialogContent {...(own && other ? { container: other } : {})}>
            <DialogTitle>Refund AA-10482</DialogTitle>
          </DialogContent>
        </Dialog>
        <TooltipProvider>
          <Tooltip open>
            <TooltipTrigger>Help</TooltipTrigger>
            <TooltipContent>Refunds return to the original payment method.</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </PortalContainerProvider>
    </>
  );
}

describe("PortalContainerProvider", () => {
  it("renders overlays into the provided container", () => {
    render(<Scoped />);
    const region = screen.getByTestId("region");
    expect(region).toContainElement(screen.getByRole("dialog", { name: "Refund AA-10482" }));
    // The open modal dialog hides everything else from the accessibility tree.
    expect(region).toContainElement(screen.getByRole("tooltip", { hidden: true }));
  });

  it("lets an overlay's own container prop win", () => {
    render(<Scoped own />);
    expect(screen.getByTestId("other")).toContainElement(
      screen.getByRole("dialog", { name: "Refund AA-10482" }),
    );
  });
});
