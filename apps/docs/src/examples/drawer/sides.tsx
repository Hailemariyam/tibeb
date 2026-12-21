import {
  Drawer,
  DrawerBody,
  DrawerContent,
  type DrawerContentProps,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@tibeb-ui/overlays";
import { Button } from "@tibeb-ui/ui";

const sides: { side: NonNullable<DrawerContentProps["side"]>; label: string }[] = [
  { side: "start", label: "Start" },
  { side: "end", label: "End" },
  { side: "top", label: "Top" },
  { side: "bottom", label: "Bottom" },
];

const details = [
  ["From", "Bole distribution center"],
  ["To", "Adama, Kebele 04"],
  ["Left at", "09:40"],
  ["Due by", "13:00"],
];

export default function DrawerSides() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {sides.map(({ side, label }) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant="outline">{label}</Button>
          </DrawerTrigger>
          <DrawerContent side={side}>
            <DrawerHeader>
              <DrawerTitle>Delivery DLV-3307</DrawerTitle>
              <DrawerDescription>
                {side === "start" || side === "end"
                  ? `side="${side}" follows the reading direction, so it swaps edges in right-to-left layouts.`
                  : `side="${side}" sizes to its content, up to 85% of the screen height.`}
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                {details.map(([term, value]) => (
                  <div key={term} className="col-span-2 grid grid-cols-subgrid">
                    <dt className="text-muted-foreground">{term}</dt>
                    <dd className="font-medium">{value}</dd>
                  </div>
                ))}
              </dl>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </div>
  );
}
