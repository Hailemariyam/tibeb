import {
  Button,
  ButtonGroup,
  ButtonGroupText,
  IconButton,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@tibeb-ui/ui";
import { Check, Copy, Search } from "lucide-react";
import { useState } from "react";

export default function ButtonGroupInput() {
  const [copied, setCopied] = useState(false);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <ButtonGroup className="w-full">
        <Input type="search" aria-label="Search orders" placeholder="Order number or customer" />
        <IconButton label="Search" variant="outline">
          <Search />
        </IconButton>
      </ButtonGroup>

      <ButtonGroup aria-label="Share invoice" className="w-full">
        <Input readOnly aria-label="Invoice link" value="https://pay.tibeb.example/i/INV-1042" />
        <Button
          variant="outline"
          startIcon={copied ? <Check /> : <Copy />}
          onClick={() => setCopied(true)}
        >
          {copied ? "Copied" : "Copy link"}
        </Button>
      </ButtonGroup>

      <ButtonGroup className="w-full">
        <ButtonGroupText asChild>
          <Label htmlFor="shop-address">tibeb.shop/</Label>
        </ButtonGroupText>
        <Input id="shop-address" defaultValue="buna-bet" />
      </ButtonGroup>

      <ButtonGroup aria-label="Amount" className="w-full">
        <Select defaultValue="ETB">
          <SelectTrigger aria-label="Currency" className="w-24 shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ETB">ETB</SelectItem>
            <SelectItem value="USD">USD</SelectItem>
            <SelectItem value="EUR">EUR</SelectItem>
          </SelectContent>
        </Select>
        <Input inputMode="decimal" aria-label="Amount" defaultValue="1,250.00" />
      </ButtonGroup>
    </div>
  );
}
