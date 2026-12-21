import {
  Button,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
  type ItemSize,
  type ItemVariant,
} from "@tibeb-ui/ui";
import { Banknote } from "lucide-react";

const rows: { variant: ItemVariant; size: ItemSize; title: string }[] = [
  { variant: "default", size: "default", title: "Default" },
  { variant: "outline", size: "default", title: "Outline" },
  { variant: "muted", size: "default", title: "Muted" },
  { variant: "outline", size: "sm", title: "Outline, small" },
];

export default function ItemVariants() {
  return (
    <div className="grid w-full max-w-lg gap-3">
      {rows.map((row) => (
        <Item key={row.title} variant={row.variant} size={row.size}>
          <ItemMedia variant="icon">
            <Banknote aria-hidden="true" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle>{row.title}</ItemTitle>
            <ItemDescription>Payout of ETB 18,450.00 to your Hawassa account.</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Button size="sm" variant="outline">
              Details
            </Button>
          </ItemActions>
        </Item>
      ))}
    </div>
  );
}
