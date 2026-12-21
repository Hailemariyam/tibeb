import {
  Menubar,
  MenubarCheckboxItem,
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarRadioGroup,
  MenubarRadioItem,
  MenubarSeparator,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@tibeb-ui/navigation";
import { useState } from "react";

const profiles = { hanna: "Hanna Tesfaye", dawit: "Dawit Alemu", selam: "Selam Bekele" };

export default function MenubarEditor() {
  const [ruler, setRuler] = useState(true);
  const [wordCount, setWordCount] = useState(false);
  const [profile, setProfile] = useState<keyof typeof profiles>("hanna");
  const [last, setLast] = useState("none yet");
  const item = (label: string, shortcut?: string) => (
    <MenubarItem onSelect={() => setLast(label)}>
      {label}
      {shortcut ? <MenubarShortcut aria-hidden="true">{shortcut}</MenubarShortcut> : null}
    </MenubarItem>
  );

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <Menubar aria-label="Document">
        <MenubarMenu>
          <MenubarTrigger>File</MenubarTrigger>
          <MenubarContent>
            {item("New document", "⌘N")}
            {item("Open…", "⌘O")}
            {item("Make a copy")}
            <MenubarSeparator />
            <MenubarSub>
              <MenubarSubTrigger>Share</MenubarSubTrigger>
              <MenubarSubContent>
                {item("Email collaborators")}
                {item("Copy link")}
                {item("Publish to the web")}
              </MenubarSubContent>
            </MenubarSub>
            <MenubarSeparator />
            {item("Print…", "⌘P")}
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Edit</MenubarTrigger>
          <MenubarContent>
            {item("Undo", "⌘Z")}
            {item("Redo", "⇧⌘Z")}
            <MenubarSeparator />
            {item("Cut", "⌘X")}
            {item("Copy", "⌘C")}
            {item("Paste", "⌘V")}
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>View</MenubarTrigger>
          <MenubarContent>
            <MenubarCheckboxItem checked={ruler} onCheckedChange={setRuler}>
              Show ruler
            </MenubarCheckboxItem>
            <MenubarCheckboxItem checked={wordCount} onCheckedChange={setWordCount}>
              Show word count
            </MenubarCheckboxItem>
            <MenubarSeparator />
            <MenubarItem inset onSelect={() => setLast("Full screen")}>
              Full screen <MenubarShortcut aria-hidden="true">⌃⌘F</MenubarShortcut>
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
        <MenubarMenu>
          <MenubarTrigger>Profiles</MenubarTrigger>
          <MenubarContent>
            <MenubarRadioGroup
              value={profile}
              onValueChange={(next) => setProfile(next as keyof typeof profiles)}
            >
              {Object.entries(profiles).map(([value, name]) => (
                <MenubarRadioItem key={value} value={value}>
                  {name}
                </MenubarRadioItem>
              ))}
            </MenubarRadioGroup>
            <MenubarSeparator />
            <MenubarItem inset onSelect={() => setLast("Edit profiles")}>
              Edit profiles…
            </MenubarItem>
          </MenubarContent>
        </MenubarMenu>
      </Menubar>
      <div className="rounded-lg border bg-surface p-5 text-sm shadow-xs">
        {ruler ? (
          <div
            aria-hidden="true"
            className="mb-4 h-2.5 border-b bg-[linear-gradient(to_right,var(--color-border)_1px,transparent_1px)] bg-size-[1rem_100%]"
          />
        ) : null}
        <p className="text-base font-semibold">Hawassa water report, Q3</p>
        <p className="mt-1 text-muted-foreground">Editing as {profiles[profile]}</p>
        <p className="mt-3 leading-6">
          The eastern shore rose 14 cm this season. Fish landings at the Amora Gedel market held
          steady, and two new boat landings opened near Tabor.
        </p>
      </div>
      <p role="status" className="text-sm text-muted-foreground">
        Last action: {last}
        {wordCount ? " · 25 words" : ""}
      </p>
    </div>
  );
}
