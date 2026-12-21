import { cn } from "@tibeb-ui/utils";
import type { ComponentProps } from "react";

export interface LoaderProps extends ComponentProps<"span"> {
  /** What screen readers hear. Defaults to "Assistant is typing". */
  label?: string;
}

const delays = ["[animation-delay:-0.3s]", "[animation-delay:-0.15s]", ""] as const;

/**
 * Three bouncing dots that stand in for a reply before its first words arrive. It is a status
 * message with visually hidden text, and the dots stay still under reduced motion.
 *
 * @example
 * {status === "submitted" ? <Loader /> : <MessageResponse>{text}</MessageResponse>}
 */
export function Loader({ label = "Assistant is typing", className, ...props }: LoaderProps) {
  return (
    <span
      role="status"
      data-slot="loader"
      className={cn("inline-flex h-6 items-center gap-1", className)}
      {...props}
    >
      {delays.map((delay, index) => (
        <span
          key={index}
          aria-hidden="true"
          className={cn(
            "size-1.5 animate-bounce rounded-full bg-muted-foreground motion-reduce:animate-none",
            delay,
          )}
        />
      ))}
      <span className="sr-only">{label}</span>
    </span>
  );
}
