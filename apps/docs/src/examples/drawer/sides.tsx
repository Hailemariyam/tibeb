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

export default function DrawerSides() {
  return (
    <>
      {sides.map(({ side, label }) => (
        <Drawer key={side}>
          <DrawerTrigger asChild>
            <Button variant="outline">{label}</Button>
          </DrawerTrigger>
          <DrawerContent side={side}>
            <DrawerHeader>
              <DrawerTitle>{label} drawer</DrawerTitle>
              <DrawerDescription>
                {side === "start" || side === "end"
                  ? "Start and end follow the reading direction, so they swap in right-to-left layouts."
                  : "Top and bottom drawers size to their content, up to most of the screen."}
              </DrawerDescription>
            </DrawerHeader>
            <DrawerBody>
              <p className="text-sm">
                Delivery DLV-3307 left Bole distribution center at 09:40 and is due in Adama by
                13:00.
              </p>
            </DrawerBody>
          </DrawerContent>
        </Drawer>
      ))}
    </>
  );
}
