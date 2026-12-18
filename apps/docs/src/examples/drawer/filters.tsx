import {
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@tibeb-ui/overlays";
import {
  Badge,
  Button,
  Checkbox,
  Field,
  FieldLabel,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Slider,
} from "@tibeb-ui/ui";
import { SlidersHorizontal } from "lucide-react";
import { useState, type FormEvent } from "react";

const statuses = ["Pending", "In transit", "Delivered", "Returned"] as const;

interface Filters {
  origin: string;
  statuses: string[];
  maxWeight: number;
}

const initial: Filters = { origin: "any", statuses: ["Pending", "In transit"], maxWeight: 500 };

export default function DrawerFilters() {
  const [open, setOpen] = useState(false);
  const [applied, setApplied] = useState<Filters>(initial);

  function apply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setApplied({
      origin: String(data.get("origin") ?? "any"),
      statuses: data.getAll("status").map(String),
      maxWeight: Number(data.get("maxWeight") ?? 500),
    });
    setOpen(false);
  }

  const count = applied.statuses.length + (applied.origin === "any" ? 0 : 1);

  return (
    <div className="grid justify-items-center gap-3">
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="outline" startIcon={<SlidersHorizontal />}>
            Filters
            <Badge size="sm" tone="primary">
              {count}
            </Badge>
          </Button>
        </DrawerTrigger>
        <DrawerContent size="sm">
          <form onSubmit={apply} className="contents">
            <DrawerHeader>
              <DrawerTitle>Filter shipments</DrawerTitle>
              <DrawerDescription>Narrow the list by origin, status and weight.</DrawerDescription>
            </DrawerHeader>
            <DrawerBody className="grid content-start gap-6">
              <Field>
                <FieldLabel>Origin warehouse</FieldLabel>
                <Select name="origin" defaultValue={applied.origin}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any warehouse</SelectItem>
                    <SelectItem value="bole">Bole, Addis Ababa</SelectItem>
                    <SelectItem value="adama">Adama</SelectItem>
                    <SelectItem value="hawassa">Hawassa</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <fieldset className="grid gap-3">
                <legend className="mb-3 text-sm font-medium">Status</legend>
                {statuses.map((status) => (
                  <Field key={status} orientation="horizontal">
                    <Checkbox
                      name="status"
                      value={status}
                      defaultChecked={applied.statuses.includes(status)}
                    />
                    <FieldLabel>{status}</FieldLabel>
                  </Field>
                ))}
              </fieldset>
              <Field>
                <FieldLabel>Maximum weight (kg)</FieldLabel>
                <Slider name="maxWeight" defaultValue={[applied.maxWeight]} max={1000} step={50} />
              </Field>
            </DrawerBody>
            <DrawerFooter>
              <DrawerClose asChild>
                <Button variant="outline">Cancel</Button>
              </DrawerClose>
              <Button type="submit">Show results</Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <p role="status" className="text-sm text-muted-foreground">
        {applied.origin === "any" ? "All warehouses" : `From ${applied.origin}`} ·{" "}
        {applied.statuses.join(", ") || "any status"} · up to {applied.maxWeight} kg
      </p>
    </div>
  );
}
