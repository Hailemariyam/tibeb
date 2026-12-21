import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Kbd,
  KbdGroup,
  KbdShortcut,
} from "@tibeb-ui/ui";
import type { ReactNode } from "react";

const sections: { title: string; rows: { action: string; keys: ReactNode }[] }[] = [
  {
    title: "General",
    rows: [
      { action: "Search everything", keys: <KbdShortcut shortcut="mod+k" /> },
      { action: "Show shortcuts", keys: <Kbd>?</Kbd> },
      { action: "Close panel", keys: <Kbd>Esc</Kbd> },
    ],
  },
  {
    title: "Invoices",
    rows: [
      { action: "New invoice", keys: <Kbd>C</Kbd> },
      { action: "Save draft", keys: <KbdShortcut shortcut="mod+s" /> },
      { action: "Send invoice", keys: <KbdShortcut shortcut="mod+shift+enter" /> },
    ],
  },
  {
    title: "Go to",
    rows: [
      {
        action: "Dashboard",
        keys: (
          <KbdGroup>
            <Kbd>G</Kbd>
            <span className="text-xs text-muted-foreground">then</span>
            <Kbd>D</Kbd>
          </KbdGroup>
        ),
      },
      {
        action: "Orders",
        keys: (
          <KbdGroup>
            <Kbd>G</Kbd>
            <span className="text-xs text-muted-foreground">then</span>
            <Kbd>O</Kbd>
          </KbdGroup>
        ),
      },
    ],
  },
];

export default function KbdShortcuts() {
  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Keyboard shortcuts</CardTitle>
        <CardDescription>Work faster in the Buna Bet back office.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-2">
        {sections.map((section) => (
          <section key={section.title} className={section.title === "Go to" ? "sm:col-span-2" : ""}>
            <h4 className="mb-1 text-xs font-medium text-muted-foreground">{section.title}</h4>
            <ul className="divide-y">
              {section.rows.map((row) => (
                <li
                  key={row.action}
                  className="flex items-center justify-between gap-4 py-2 text-sm"
                >
                  {row.action}
                  {row.keys}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </CardContent>
    </Card>
  );
}
