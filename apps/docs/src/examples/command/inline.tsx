import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@tibeb-ui/overlays";
import { Avatar, AvatarFallback, getInitials } from "@tibeb-ui/ui";
import { Check } from "lucide-react";
import { useState } from "react";

const drivers: { name: string; area: string; lang?: string }[] = [
  { name: "Abebe Kebede", area: "Bole" },
  { name: "Hana Girma", area: "Piassa" },
  { name: "Yonas Alemu", area: "Megenagna" },
  { name: "Meron Tadesse", area: "Kality" },
  { name: "ሰላም ተስፋዬ", area: "Sarbet", lang: "am" },
];

export default function CommandInline() {
  const [assigned, setAssigned] = useState("Hana Girma");

  return (
    <div className="grid w-full max-w-sm gap-2">
      <Command label="Assign driver" className="rounded-lg border shadow-xs">
        <CommandInput placeholder="Search drivers or areas…" />
        <CommandList>
          <CommandEmpty>No drivers match.</CommandEmpty>
          <CommandGroup heading="Available now">
            {drivers.map((driver) => (
              <CommandItem
                key={driver.name}
                value={driver.name}
                keywords={[driver.area]}
                onSelect={setAssigned}
              >
                <Avatar size="sm">
                  <AvatarFallback>{getInitials(driver.name)}</AvatarFallback>
                </Avatar>
                <span className="grid">
                  <span lang={driver.lang}>{driver.name}</span>
                  <span className="text-xs text-muted-foreground">{driver.area}</span>
                </span>
                {assigned === driver.name ? (
                  <Check aria-label="Assigned" className="ms-auto text-primary-emphasis" />
                ) : null}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </Command>
      <p role="status" className="text-sm text-muted-foreground">
        Delivery DLV-3307 is assigned to {assigned}.
      </p>
    </div>
  );
}
