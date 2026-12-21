import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@tibeb-ui/overlays";
import { Button, IconButton } from "@tibeb-ui/ui";
import { HandCoins, Minus, Plus } from "lucide-react";
import { useState } from "react";

const presets = [10, 20, 50, 100];

export default function DrawerBottomSheet() {
  const [amount, setAmount] = useState(20);
  const [tip, setTip] = useState<number | null>(null);

  return (
    <div className="grid justify-items-center gap-3">
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline" startIcon={<HandCoins />}>
            Tip your rider
          </Button>
        </DrawerTrigger>
        <DrawerContent side="bottom">
          <div className="mx-auto grid w-full max-w-sm">
            <DrawerHeader className="border-0 px-card pb-0 text-center">
              <DrawerTitle>Tip Dawit</DrawerTitle>
              <DrawerDescription>He delivered your order from Selam Kitchen.</DrawerDescription>
            </DrawerHeader>
            <div className="grid gap-5 p-card">
              <div className="flex items-center justify-center gap-6">
                <IconButton
                  label="Less"
                  variant="outline"
                  className="rounded-full"
                  disabled={amount <= 5}
                  onClick={() => setAmount((value) => value - 5)}
                >
                  <Minus />
                </IconButton>
                <p className="grid min-w-32 text-center">
                  <span className="text-5xl font-semibold tracking-tight tabular-nums">
                    {amount}
                  </span>
                  <span className="text-xs text-muted-foreground uppercase">Birr</span>
                </p>
                <IconButton
                  label="More"
                  variant="outline"
                  className="rounded-full"
                  onClick={() => setAmount((value) => value + 5)}
                >
                  <Plus />
                </IconButton>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {presets.map((preset) => (
                  <Button
                    key={preset}
                    size="sm"
                    variant={preset === amount ? "soft" : "outline"}
                    aria-pressed={preset === amount}
                    onClick={() => setAmount(preset)}
                  >
                    {preset}
                  </Button>
                ))}
              </div>
            </div>
            <DrawerFooter className="border-0 pt-0 sm:flex-col-reverse sm:justify-start">
              <DrawerClose asChild>
                <Button variant="ghost">Not now</Button>
              </DrawerClose>
              <DrawerClose asChild>
                <Button onClick={() => setTip(amount)}>Add ETB {amount} tip</Button>
              </DrawerClose>
            </DrawerFooter>
          </div>
        </DrawerContent>
      </Drawer>
      <p role="status" className="text-sm text-muted-foreground">
        {tip === null ? "No tip added." : `ETB ${tip} tip added. Thank you!`}
      </p>
    </div>
  );
}
