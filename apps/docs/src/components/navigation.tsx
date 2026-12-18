import { Button, SoundToggle } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";
import { navigation } from "../nav.js";
import { href } from "../router.js";

export function NavLinks({
  currentPath,
  onNavigate,
}: {
  currentPath: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-8">
      {navigation.map((group) => (
        <div key={group.title} className="space-y-2">
          <h2 className="px-3 font-sans text-xs font-semibold tracking-wide text-muted-foreground uppercase">
            {group.title}
          </h2>
          <ul className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.path === currentPath;
              return (
                <li key={item.path}>
                  <a
                    href={href(item.path)}
                    aria-current={active ? "page" : undefined}
                    onClick={onNavigate}
                    className={cn(
                      "block rounded-md px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      "outline-none focus-visible:outline-2 focus-visible:outline-ring",
                      active &&
                        "bg-primary-soft font-medium text-primary-emphasis hover:bg-primary-soft hover:text-primary-emphasis",
                    )}
                  >
                    {item.title}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Small-screen navigation in a native modal dialog: focus trap, Escape and backdrop for free. */
export function MobileNav({
  open,
  onClose,
  currentPath,
}: {
  open: boolean;
  onClose: () => void;
  currentPath: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label="Documentation navigation"
      onClose={onClose}
      className="m-0 h-dvh max-h-none w-[min(20rem,85vw)] max-w-none border-e bg-surface p-0 text-surface-foreground backdrop:bg-black/50 lg:hidden"
    >
      <div className="flex h-header items-center justify-between border-b px-4">
        <span className="font-heading font-semibold">Menu</span>
        <div className="flex items-center gap-1">
          <SoundToggle size="sm" />
          <Button variant="ghost" size="icon-sm" aria-label="Close navigation" onClick={onClose}>
            <X />
          </Button>
        </div>
      </div>
      <nav aria-label="Documentation" className="p-4">
        <NavLinks currentPath={currentPath} onNavigate={onClose} />
      </nav>
    </dialog>
  );
}
