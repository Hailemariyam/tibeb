import {
  Badge,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemSeparator,
  ItemTitle,
  Switch,
} from "@tibeb-ui/ui";
import { Bell, ChevronRight, Languages, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { useId, useState } from "react";

function Chevron() {
  return (
    <ChevronRight aria-hidden="true" className="size-4 text-muted-foreground rtl:rotate-180" />
  );
}

export default function ItemSettings() {
  const [notify, setNotify] = useState(true);
  const id = useId();

  return (
    <div className="w-full max-w-md rounded-xl border bg-surface p-1.5 shadow-xs">
      <ItemGroup aria-label="Account settings">
        <Item asChild size="sm">
          <a href="#/components/item?setting=security">
            <ItemMedia variant="icon">
              <ShieldCheck aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>
                Two-factor authentication
                <Badge tone="success" size="sm">
                  On
                </Badge>
              </ItemTitle>
              <ItemDescription>
                A code from your phone when you sign in on a new device.
              </ItemDescription>
            </ItemContent>
            <Chevron />
          </a>
        </Item>
        <ItemSeparator className="my-1" />
        <Item size="sm">
          <ItemMedia variant="icon">
            <Bell aria-hidden="true" />
          </ItemMedia>
          <ItemContent>
            <ItemTitle id={`${id}-title`}>Notifications</ItemTitle>
            <ItemDescription id={`${id}-description`}>
              New orders, payments and messages from customers.
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            <Switch
              aria-labelledby={`${id}-title`}
              aria-describedby={`${id}-description`}
              checked={notify}
              onCheckedChange={setNotify}
            />
          </ItemActions>
        </Item>
        <ItemSeparator className="my-1" />
        <Item asChild size="sm">
          <a href="#/components/item?setting=language">
            <ItemMedia variant="icon">
              <Languages aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Language</ItemTitle>
            </ItemContent>
            <ItemActions>
              <span lang="am" className="text-sm text-muted-foreground">
                አማርኛ
              </span>
              <Chevron />
            </ItemActions>
          </a>
        </Item>
        <ItemSeparator className="my-1" />
        <Item asChild size="sm">
          <a href="#/components/item?setting=devices">
            <ItemMedia variant="icon">
              <MonitorSmartphone aria-hidden="true" />
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Signed-in devices</ItemTitle>
              <ItemDescription>3 devices in Addis Ababa and Hawassa</ItemDescription>
            </ItemContent>
            <Chevron />
          </a>
        </Item>
      </ItemGroup>
    </div>
  );
}
