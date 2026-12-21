import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@tibeb-ui/layouts";
import { Button } from "@tibeb-ui/ui";
import { Archive, File, Forward, Inbox, Reply, Send, Trash2 } from "lucide-react";
import { useState } from "react";

const folders = [
  { name: "Inbox", icon: Inbox, count: 12 },
  { name: "Drafts", icon: File, count: 3 },
  { name: "Sent", icon: Send },
  { name: "Archive", icon: Archive },
  { name: "Trash", icon: Trash2 },
];

const messages = [
  {
    from: "Selam Bekele",
    time: "09:12",
    subject: "Hawassa workshop venue",
    body: "The lakeside hall is free on the 14th. It seats forty, and lunch is ETB 650 a head. Shall I book it before Friday?",
  },
  {
    from: "Dawit Alemu",
    time: "Yesterday",
    subject: "Invoice INV-2041",
    body: "Attached is the invoice for the Bole office fit-out, ETB 18,500, due at the end of the month.",
  },
  {
    from: "Meron Tadesse",
    time: "Mon",
    subject: "Notes from the design review",
    body: "We agreed on the tibeb border for the header and a calmer palette for tables. Slides are in the shared folder.",
  },
  {
    from: "Yonas Girma",
    time: "Sun",
    subject: "Coffee ceremony on Friday",
    body: "Bring your own sini if you have one. We start at three, on the terrace if it stays dry.",
  },
];

export default function ResizableMail() {
  const [folder, setFolder] = useState("Inbox");
  const [open, setOpen] = useState(0);
  const message = messages[open] ?? messages[0]!;

  return (
    <ResizablePanelGroup className="h-[26rem] w-full rounded-xl border bg-surface text-sm shadow-xs">
      <ResizablePanel id="folders" defaultSize="22%" minSize="12%" maxSize="32%">
        {/* A container query turns the folders into an icon rail when the panel is narrow. */}
        <nav aria-label="Folders" className="@container grid gap-0.5 p-2">
          {folders.map(({ name, icon: Icon, count }) => (
            <button
              key={name}
              type="button"
              aria-current={folder === name || undefined}
              onClick={() => setFolder(name)}
              className="flex h-control-sm min-w-0 items-center justify-center gap-2 rounded-md px-2 text-start @[8rem]:justify-start text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring aria-[current=true]:bg-muted aria-[current=true]:font-medium aria-[current=true]:text-foreground [&_svg]:size-4 [&_svg]:shrink-0"
            >
              <Icon aria-hidden="true" />
              <span className="sr-only @[8rem]:not-sr-only @[8rem]:flex-1 @[8rem]:truncate">
                {name}
              </span>
              {count ? (
                <span className="hidden text-xs tabular-nums @[8rem]:inline">{count}</span>
              ) : null}
            </button>
          ))}
        </nav>
      </ResizablePanel>
      <ResizableHandle aria-label="Resize folders" />
      <ResizablePanel id="messages" defaultSize="34%" minSize="22%">
        <ul aria-label={folder} className="divide-y">
          {messages.map((item, index) => (
            <li key={item.subject}>
              <button
                type="button"
                aria-current={open === index || undefined}
                onClick={() => setOpen(index)}
                className="grid w-full gap-0.5 px-4 py-3 text-start outline-none hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring aria-[current=true]:bg-muted"
              >
                <span className="flex items-baseline gap-2">
                  <span className="flex-1 truncate font-medium">{item.from}</span>
                  <span className="shrink-0 text-xs text-muted-foreground">{item.time}</span>
                </span>
                <span className="truncate">{item.subject}</span>
                <span className="line-clamp-1 text-muted-foreground">{item.body}</span>
              </button>
            </li>
          ))}
        </ul>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label="Resize message list" />
      <ResizablePanel id="reading" defaultSize="44%" minSize="25%">
        <article className="grid gap-4 p-4 sm:p-5">
          <header className="grid gap-1">
            <h3 className="text-base font-semibold">{message.subject}</h3>
            <p className="text-muted-foreground">
              {message.from} · {message.time}
            </p>
          </header>
          <p className="leading-6">{message.body}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" startIcon={<Reply aria-hidden="true" />}>
              Reply
            </Button>
            <Button size="sm" variant="ghost" startIcon={<Forward aria-hidden="true" />}>
              Forward
            </Button>
          </div>
        </article>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
