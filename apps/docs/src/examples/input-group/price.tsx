import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@tibeb-ui/ui";
import { Info } from "lucide-react";
import { useState } from "react";

const birr = new Intl.NumberFormat("en-ET", { style: "currency", currency: "ETB" });
const FEE = 0.05;

export default function InputGroupPrice() {
  const [price, setPrice] = useState("1250");
  const amount = Number(price.replace(/,/g, ""));
  const payout = Number.isFinite(amount) ? amount * (1 - FEE) : 0;

  return (
    <div className="grid w-full max-w-xs gap-6">
      <Field>
        <FieldLabel>Price</FieldLabel>
        <InputGroup>
          <InputGroupInput
            inputMode="decimal"
            placeholder="0.00"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="tabular-nums"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>ETB</InputGroupText>
            <Tooltip>
              <TooltipTrigger asChild>
                <InputGroupButton size="icon-xs" aria-label="How payouts work">
                  <Info aria-hidden="true" />
                </InputGroupButton>
              </TooltipTrigger>
              <TooltipContent side="top">
                Buyers pay this price, VAT included. We keep a 5% fee and pay the rest every Friday.
              </TooltipContent>
            </Tooltip>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>
          In Ethiopian birr. You receive <span className="tabular-nums">{birr.format(payout)}</span>
          .
        </FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Discount</FieldLabel>
        <InputGroup>
          <InputGroupInput inputMode="numeric" defaultValue="10" className="tabular-nums" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>% off</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}
