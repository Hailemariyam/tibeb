import type { ControlSize } from "@tibeb-ui/core";
import type { ReactNode } from "react";
import { Button, type ButtonProps } from "../button/button.js";

const sizes = { sm: "icon-sm", md: "icon", lg: "icon-lg" } as const;

export interface IconButtonProps extends Omit<
  ButtonProps,
  "size" | "fullWidth" | "startIcon" | "endIcon" | "loadingText" | "children"
> {
  /**
   * The accessible name, required because the button has no visible text. Describe the action
   * ("Delete invoice"), not the icon ("Trash").
   */
  label: string;
  /** The icon. With `asChild`, the single element (for example a link) that contains it. */
  children: ReactNode;
  size?: ControlSize;
}

/**
 * A square button with only an icon. Requires a `label`. Pair it with a `Tooltip` showing the
 * same text so sighted pointer users can discover what it does.
 */
export function IconButton({ label, size = "md", variant = "ghost", ...props }: IconButtonProps) {
  return (
    <Button
      data-slot="icon-button"
      aria-label={label}
      size={sizes[size]}
      variant={variant}
      {...props}
    />
  );
}
