import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tibeb-ui/navigation";
import { Terminal } from "lucide-react";
import { useSyncExternalStore } from "react";
import { CodeBlock } from "./code-block.js";

const MANAGERS = ["pnpm", "npm", "yarn", "bun"] as const;
type Manager = (typeof MANAGERS)[number];

const STORAGE_KEY = "tibeb-docs-package-manager";
const listeners = new Set<() => void>();

function readManager(): Manager {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return MANAGERS.includes(stored as Manager) ? (stored as Manager) : "pnpm";
  } catch {
    return "pnpm";
  }
}

function writeManager(manager: Manager) {
  try {
    window.localStorage.setItem(STORAGE_KEY, manager);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this page only.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Every install block on the page follows the reader's package manager, remembered across visits. */
function usePackageManager() {
  return useSyncExternalStore(subscribe, readManager, () => "pnpm" as Manager);
}

function command(manager: Manager, packages: string[], dev: boolean): string {
  const list = packages.join(" ");
  switch (manager) {
    case "npm":
      return `npm install ${dev ? "--save-dev " : ""}${list}`;
    case "yarn":
      return `yarn add ${dev ? "--dev " : ""}${list}`;
    case "bun":
      return `bun add ${dev ? "--dev " : ""}${list}`;
    default:
      return `pnpm add ${dev ? "--save-dev " : ""}${list}`;
  }
}

export interface InstallCommandProps {
  packages: string[];
  dev?: boolean;
}

export function InstallCommand({ packages, dev = false }: InstallCommandProps) {
  const manager = usePackageManager();
  return (
    <Tabs
      value={manager}
      onValueChange={(value) => writeManager(value as Manager)}
      variant="line"
      className="gap-0 overflow-hidden rounded-xl bg-code"
    >
      <div className="flex items-center gap-2 border-b border-border/60 ps-4">
        <Terminal aria-hidden="true" className="size-4 text-muted-foreground" />
        <TabsList aria-label="Package manager" className="shadow-none">
          {MANAGERS.map((name) => (
            <TabsTrigger key={name} value={name} className="h-10 px-2.5 font-mono text-xs">
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {MANAGERS.map((name) => (
        <TabsContent key={name} value={name} className="mt-0">
          <CodeBlock
            code={command(name, packages, dev)}
            language="shell"
            label={`Install with ${name}`}
            className="rounded-none"
          />
        </TabsContent>
      ))}
    </Tabs>
  );
}
