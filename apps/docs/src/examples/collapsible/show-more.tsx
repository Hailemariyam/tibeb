import { Badge, Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from "@tibeb-ui/ui";
import { ChevronDown, MapPin } from "lucide-react";
import { useState } from "react";

const branches = [
  { name: "Bole Medhanialem", hours: "6:30 AM – 10 PM", open: true },
  { name: "Kazanchis", hours: "7 AM – 9 PM", open: true },
  { name: "Piassa", hours: "6 AM – 8 PM", open: true },
  { name: "Sarbet", hours: "7 AM – 9 PM", open: true },
  { name: "Megenagna", hours: "Opens 7 AM tomorrow", open: false },
  { name: "Arat Kilo", hours: "6:30 AM – 9 PM", open: true },
];

function Branch({ branch }: { branch: (typeof branches)[number] }) {
  return (
    <li className="flex items-center gap-3 border-t px-4 py-3">
      <MapPin aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{branch.name}</p>
        <p className="text-xs text-muted-foreground">{branch.hours}</p>
      </div>
      <Badge tone={branch.open ? "success" : "neutral"} size="sm">
        {branch.open ? "Open" : "Closed"}
      </Badge>
    </li>
  );
}

export default function CollapsibleShowMore() {
  const [open, setOpen] = useState(false);
  const hidden = branches.length - 3;

  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className="w-full max-w-sm rounded-xl border bg-surface text-surface-foreground shadow-xs"
    >
      <div className="px-4 py-3">
        <h3 className="text-sm font-semibold">Abol Coffee branches</h3>
        <p className="text-xs text-muted-foreground">{branches.length} in Addis Ababa</p>
      </div>
      <ul>
        {branches.slice(0, 3).map((branch) => (
          <Branch key={branch.name} branch={branch} />
        ))}
      </ul>
      <CollapsibleContent>
        <ul>
          {branches.slice(3).map((branch) => (
            <Branch key={branch.name} branch={branch} />
          ))}
        </ul>
      </CollapsibleContent>
      <div className="border-t p-1.5">
        <CollapsibleTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            fullWidth
            endIcon={
              <ChevronDown className="transition-transform duration-200 group-data-[state=open]/button:rotate-180 motion-reduce:transition-none" />
            }
          >
            {open ? "Show fewer" : `Show ${hidden} more`}
          </Button>
        </CollapsibleTrigger>
      </div>
    </Collapsible>
  );
}
