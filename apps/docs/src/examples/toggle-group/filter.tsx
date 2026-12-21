import { ToggleGroup, ToggleGroupItem } from "@tibeb-ui/ui";
import { useState } from "react";

const categories = ["All", "Coffee", "Tea", "Pastries"] as const;
type Category = (typeof categories)[number];

const menu: { name: string; category: Exclude<Category, "All">; price: number }[] = [
  { name: "Macchiato", category: "Coffee", price: 60 },
  { name: "Jebena buna", category: "Coffee", price: 45 },
  { name: "Spiced shai", category: "Tea", price: 35 },
  { name: "Tena adam tea", category: "Tea", price: 40 },
  { name: "Honey dabo", category: "Pastries", price: 55 },
  { name: "Sambusa", category: "Pastries", price: 30 },
];

export default function ToggleGroupFilter() {
  const [category, setCategory] = useState<Category>("All");
  const items = menu.filter((item) => category === "All" || item.category === category);

  return (
    <div className="grid w-full max-w-sm gap-4">
      <ToggleGroup
        type="single"
        variant="outline"
        size="sm"
        spacing={1.5}
        className="flex-wrap"
        aria-label="Menu category"
        value={category}
        onValueChange={(next) => next && setCategory(next as Category)}
      >
        {categories.map((name) => (
          <ToggleGroupItem key={name} value={name} className="rounded-full">
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ul aria-label={`${category} items`} className="divide-y rounded-xl border bg-surface">
        {items.map((item) => (
          <li key={item.name} className="flex items-center justify-between px-4 py-2.5 text-sm">
            <span>
              {item.name}
              <span className="ms-2 text-xs text-muted-foreground">{item.category}</span>
            </span>
            <span className="font-medium tabular-nums">{item.price} ETB</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
