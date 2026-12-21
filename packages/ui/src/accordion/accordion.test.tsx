import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "./accordion.js";

const questions = [
  { value: "delivery", question: "How long does delivery take?", answer: "Same day in Bole." },
  { value: "payment", question: "Can I pay in birr?", answer: "Yes, every price is in ETB." },
  { value: "returns", question: "Can I return an item?", answer: "Within 14 days." },
];

function Items({ disabled }: { disabled?: string }) {
  return questions.map((item) => (
    <AccordionItem key={item.value} value={item.value} disabled={item.value === disabled}>
      <AccordionTrigger>{item.question}</AccordionTrigger>
      <AccordionContent>{item.answer}</AccordionContent>
    </AccordionItem>
  ));
}

describe("Accordion", () => {
  it("opens one item at a time and lets a collapsible accordion close it", async () => {
    const user = userEvent.setup();
    render(
      <Accordion type="single" collapsible defaultValue="delivery">
        <Items />
      </Accordion>,
    );
    const delivery = screen.getByRole("button", { name: "How long does delivery take?" });
    const payment = screen.getByRole("button", { name: "Can I pay in birr?" });
    expect(delivery).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("region", { name: "How long does delivery take?" })).toHaveTextContent(
      "Same day in Bole.",
    );

    await user.click(payment);
    expect(payment).toHaveAttribute("aria-expanded", "true");
    expect(delivery).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByText("Same day in Bole.")).not.toBeInTheDocument();

    await user.click(payment);
    expect(payment).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps several items open with type multiple and moves between triggers with arrow keys", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <Accordion
        type="multiple"
        defaultValue={["delivery", "payment"]}
        onValueChange={onValueChange}
      >
        <Items />
      </Accordion>,
    );
    expect(screen.getAllByRole("region")).toHaveLength(2);

    screen.getByRole("button", { name: "How long does delivery take?" }).focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const returns = screen.getByRole("button", { name: "Can I return an item?" });
    expect(returns).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(returns).toHaveAttribute("aria-expanded", "true");
    expect(onValueChange).toHaveBeenLastCalledWith(["delivery", "payment", "returns"]);
  });

  it("follows a controlled value and skips disabled items", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <Accordion type="single" value="delivery" onValueChange={onValueChange}>
        <Items disabled="returns" />
      </Accordion>,
    );
    await user.click(screen.getByRole("button", { name: "Can I pay in birr?" }));
    expect(onValueChange).toHaveBeenCalledWith("payment");
    expect(screen.getByRole("button", { name: "Can I pay in birr?" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    rerender(
      <Accordion type="single" value="payment" onValueChange={onValueChange}>
        <Items disabled="returns" />
      </Accordion>,
    );
    expect(screen.getByRole("region", { name: "Can I pay in birr?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Can I return an item?" })).toBeDisabled();
  });

  it("wraps triggers in the chosen heading level and shares the variant with its parts", () => {
    render(
      <Accordion type="single" defaultValue="delivery" variant="contained" headingLevel={4}>
        <AccordionItem value="delivery" className="custom-item">
          <AccordionTrigger>How long does delivery take?</AccordionTrigger>
          <AccordionContent className="custom-inner">Same day in Bole.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="payment">
          <AccordionTrigger headingLevel={2}>Can I pay in birr?</AccordionTrigger>
          <AccordionContent>Yes.</AccordionContent>
        </AccordionItem>
      </Accordion>,
    );
    expect(
      screen.getByRole("heading", { level: 4, name: "How long does delivery take?" }),
    ).toHaveAttribute("data-slot", "accordion-header");
    expect(screen.getByRole("heading", { level: 2, name: "Can I pay in birr?" })).toBeVisible();

    const item = screen.getByText("Same day in Bole.").closest("[data-slot=accordion-item]");
    expect(item).toHaveAttribute("data-variant", "contained");
    expect(item).toHaveClass("custom-item", "rounded-lg", "border");
    expect(screen.getByText("Same day in Bole.")).toHaveClass("custom-inner", "px-4", "pb-4");
    expect(screen.getByText("Same day in Bole.")).toHaveAttribute(
      "data-slot",
      "accordion-content-inner",
    );
  });
});
