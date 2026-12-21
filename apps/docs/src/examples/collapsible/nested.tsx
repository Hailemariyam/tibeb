import { Collapsible, CollapsibleContent, CollapsibleTrigger, Label, Switch } from "@tibeb-ui/ui";
import { ChevronRight } from "lucide-react";
import { useId, type ReactNode } from "react";

interface GroupProps {
  title: string;
  description: string;
  defaultOpen?: boolean;
  children: ReactNode;
}

function Group({ title, description, defaultOpen, children }: GroupProps) {
  return (
    <Collapsible defaultOpen={defaultOpen}>
      {/* The trigger has no styles of its own, so it can be a full-width row. */}
      <CollapsibleTrigger className="group/trigger flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-start outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid">
        <ChevronRight
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-data-[state=open]/trigger:rotate-90 motion-reduce:transition-none rtl:rotate-180"
        />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium">{title}</span>
          <span className="block text-xs text-muted-foreground">{description}</span>
        </span>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="grid ps-10 pe-3 pb-2">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function Setting({ label, defaultChecked }: { label: string; defaultChecked?: boolean }) {
  const id = useId();
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
      <Switch id={id} size="sm" defaultChecked={defaultChecked} />
    </div>
  );
}

export default function CollapsibleNested() {
  return (
    <div className="w-full max-w-md rounded-xl border bg-surface p-1.5 text-surface-foreground shadow-xs">
      <Group title="Notifications" description="New orders, stock and reviews" defaultOpen>
        <Setting label="New orders" defaultChecked />
        <Setting label="Low stock" defaultChecked />
        <Group title="Quiet hours" description="10 PM to 6 AM, Addis Ababa time">
          <Setting label="Mute at night" />
          <p className="pb-2 text-xs text-muted-foreground">
            Problems with a payout still come through.
          </p>
        </Group>
      </Group>
      <Group title="Payouts" description="Every Friday to the account ending 4821">
        <Setting label="Email a weekly statement" defaultChecked />
        <Setting label="Statements in Amharic" />
      </Group>
    </div>
  );
}
