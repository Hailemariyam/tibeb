import {
  Field,
  FieldDescription,
  FieldLabel,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@tibeb-ui/ui";
import { Check, Copy } from "lucide-react";
import { useState } from "react";

export default function InputGroupUrl() {
  const [shop, setShop] = useState("selam-coffee");
  const [copied, setCopied] = useState(false);

  const copy = () => {
    void navigator.clipboard?.writeText(`https://${shop}.et`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="grid w-full max-w-md gap-6">
      <Field>
        <FieldLabel>Shop address</FieldLabel>
        <InputGroup>
          <InputGroupAddon>
            <InputGroupText>https://</InputGroupText>
          </InputGroupAddon>
          <InputGroupInput
            value={shop}
            onChange={(event) => setShop(event.target.value)}
            spellCheck={false}
            autoComplete="off"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupText>.et</InputGroupText>
            <InputGroupButton
              size="icon-xs"
              aria-label={copied ? "Copied" : "Copy address"}
              onClick={copy}
            >
              {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
        <FieldDescription>Customers find you at https://{shop || "your-shop"}.et</FieldDescription>
      </Field>
      <Field>
        <FieldLabel>Staff email</FieldLabel>
        <InputGroup size="sm">
          <InputGroupInput placeholder="hanna" spellCheck={false} autoComplete="off" />
          <InputGroupAddon align="inline-end">
            <InputGroupText>@selam-coffee.et</InputGroupText>
          </InputGroupAddon>
        </InputGroup>
      </Field>
    </div>
  );
}
