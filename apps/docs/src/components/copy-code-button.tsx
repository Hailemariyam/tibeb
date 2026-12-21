import { useCopyToClipboard } from "@tibeb-ui/hooks";
import { Button, type ButtonProps } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { Check, Copy, Terminal } from "lucide-react";
import { installCommand } from "./registry-command.js";

export interface CopyCodeButtonProps {
  /** The source to copy. */
  code: string;
  variant?: ButtonProps["variant"];
  /** Points the button at what it copies, such as a chart's title, when several share a page. */
  describedBy?: string;
  className?: string;
  /** Classes for the visible label, e.g. to keep only the icon in a narrow card. */
  labelClassName?: string;
}

/** "Copy code" for a gallery item's source, confirmed in place and to screen readers. */
export function CopyCodeButton({
  code,
  variant = "outline",
  describedBy,
  className,
  labelClassName,
}: CopyCodeButtonProps) {
  const { copied, copy } = useCopyToClipboard();
  return (
    <>
      <Button
        variant={variant}
        size="sm"
        startIcon={copied ? <Check /> : <Copy />}
        aria-describedby={describedBy}
        className={className}
        onClick={() => void copy(code)}
      >
        <span className={labelClassName}>{copied ? "Copied" : "Copy code"}</span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Code copied" : ""}
      </span>
    </>
  );
}

/**
 * Copies the shadcn CLI command that installs an example from the docs registry, with its
 * packages and stylesheets. The same control as the toolbar under every docs example.
 */
export function InstallCommandButton({
  name,
  className,
  labelClassName,
}: {
  name: string;
  className?: string;
  /** Classes for the visible label, e.g. to keep only the icon on a phone. */
  labelClassName?: string;
}) {
  const { copied, copy } = useCopyToClipboard();
  const command = installCommand(name);
  return (
    <>
      <Button
        variant="ghost"
        size="xs"
        className={cn("shrink-0 text-muted-foreground hover:text-foreground", className)}
        title={command}
        onClick={() => void copy(command)}
      >
        {copied ? <Check aria-hidden="true" /> : <Terminal aria-hidden="true" />}
        <span className={labelClassName}>{copied ? "Copied" : "Copy install command"}</span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {copied ? "Install command copied" : ""}
      </span>
    </>
  );
}
