import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";

/** Simulated round trip to the server, so buttons show their busy state. */
export const wait = (ms = 350) => new Promise((resolve) => setTimeout(resolve, ms));

export interface SettingsCardProps {
  title: string;
  description?: ReactNode;
  /** Content beside the title, such as a switch or a status badge. */
  action?: ReactNode;
  footer?: ReactNode;
  /** `danger` marks destructive settings with a destructive border. */
  tone?: "default" | "danger";
  className?: string;
  children?: ReactNode;
}

/** One group of settings: a titled card with optional footer actions. */
export function SettingsCard({
  title,
  description,
  action,
  footer,
  tone = "default",
  className,
  children,
}: SettingsCardProps) {
  return (
    <Card className={cn(tone === "danger" && "border-destructive/40", className)}>
      <CardHeader>
        <CardTitle as="h2" className={cn(tone === "danger" && "text-destructive")}>
          {title}
        </CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
        {action ? <CardAction>{action}</CardAction> : null}
      </CardHeader>
      {children ? <CardContent>{children}</CardContent> : null}
      {footer ? (
        <CardFooter className="flex flex-wrap items-center justify-end gap-2 border-t pt-4">
          {footer}
        </CardFooter>
      ) : null}
    </Card>
  );
}

/** A small uppercase label above a value. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

/** Says, politely, that changes were saved. Empty until there is something to say. */
export function SaveStatus({ message, className }: { message: string | null; className?: string }) {
  return (
    <p
      role="status"
      className={cn(
        "flex items-center gap-1.5 text-sm text-success-emphasis empty:hidden",
        className,
      )}
    >
      {message ? (
        <>
          <CircleCheck aria-hidden="true" className="size-4" />
          {message}
        </>
      ) : null}
    </p>
  );
}
