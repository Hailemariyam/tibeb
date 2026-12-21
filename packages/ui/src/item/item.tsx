"use client";

import type { AsChildProps } from "@tibeb-ui/core";
import { cn } from "@tibeb-ui/utils";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { createContext, use, type ComponentProps } from "react";
import { Separator, type SeparatorProps } from "../separator/separator.js";

const ItemGroupContext = createContext(false);

export const itemVariants = cva(
  [
    "group/item flex flex-wrap items-center rounded-lg border border-transparent text-sm",
    "transition-colors duration-150 motion-reduce:transition-none",
    "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
    // Links and buttons are interactive: they take the muted fill on hover.
    "[a&]:cursor-pointer [a&]:hover:bg-muted [button&]:cursor-pointer [button&]:hover:bg-muted [button&]:text-start",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border-border",
        muted: "bg-muted/50",
      },
      size: {
        default: "gap-4 px-4 py-3.5",
        sm: "gap-2.5 px-3 py-2.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ItemVariant = NonNullable<VariantProps<typeof itemVariants>["variant"]>;
export type ItemSize = NonNullable<VariantProps<typeof itemVariants>["size"]>;

export interface ItemProps
  extends ComponentProps<"div">, VariantProps<typeof itemVariants>, AsChildProps {}

/**
 * A row that shows one thing: a setting, a person, a file, a notification. Compose
 * `ItemMedia`, `ItemContent` (with `ItemTitle` and `ItemDescription`) and `ItemActions`
 * inside. Pass `asChild` with an `<a>` or `<button>` to make the whole row one link or button,
 * with hover and focus styles; keep other controls (a switch, a menu) out of such a row and in
 * a plain item's `ItemActions` instead. Inside an `ItemGroup`, an item is a list item.
 *
 * @example
 * <Item variant="outline">
 *   <ItemContent>
 *     <ItemTitle>Two-factor authentication</ItemTitle>
 *     <ItemDescription>Ask for a code when you sign in on a new device.</ItemDescription>
 *   </ItemContent>
 *   <ItemActions>
 *     <Button size="sm" variant="outline">Turn on</Button>
 *   </ItemActions>
 * </Item>
 */
export function Item({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: ItemProps) {
  const inGroup = use(ItemGroupContext);
  const Comp = asChild ? Slot.Root : "div";
  const item = (
    <Comp
      data-slot="item"
      data-variant={variant}
      data-size={size}
      // A slotted link or button keeps its own role, so a wrapper is the list item instead.
      role={inGroup && !asChild ? "listitem" : undefined}
      className={cn(itemVariants({ variant, size }), className)}
      {...props}
    />
  );
  if (inGroup && asChild) {
    return (
      <div role="listitem" data-slot="item-listitem" className="grid">
        {item}
      </div>
    );
  }
  return item;
}

export const itemMediaVariants = cva(
  [
    "flex shrink-0 items-center justify-center gap-2",
    // Beside a title and description, the media lines up with the title.
    "group-has-[[data-slot=item-description]]/item:self-start",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-9 rounded-md border bg-muted text-foreground [&_svg:not([class*='size-'])]:size-4",
        image: "size-10 overflow-hidden rounded-md bg-muted [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export interface ItemMediaProps
  extends ComponentProps<"div">, VariantProps<typeof itemMediaVariants> {}

/**
 * The leading visual: an `Avatar`, an icon in a tile (`variant="icon"`) or a thumbnail
 * (`variant="image"`). Mark decorative icons `aria-hidden="true"`; give images an `alt`, or
 * `alt=""` when the title already says what they show.
 *
 * @example
 * <ItemMedia variant="icon">
 *   <ShieldCheck aria-hidden="true" />
 * </ItemMedia>
 */
export function ItemMedia({ className, variant = "default", ...props }: ItemMediaProps) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  );
}

/**
 * Stacks the title and description and takes the free width. Text that is too long wraps or
 * is clamped instead of pushing the actions out.
 *
 * @example
 * <ItemContent>
 *   <ItemTitle>Language</ItemTitle>
 *   <ItemDescription>አማርኛ</ItemDescription>
 * </ItemContent>
 */
export function ItemContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none",
        className,
      )}
      {...props}
    />
  );
}

/**
 * The item's name, in medium weight. A `div`, so it can hold a badge next to the text; use a
 * heading inside it when the items are sections of a page.
 *
 * @example
 * <ItemTitle>Notifications <Badge size="sm">3 new</Badge></ItemTitle>
 */
export function ItemTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn("flex w-fit items-center gap-2 text-sm leading-snug font-medium", className)}
      {...props}
    />
  );
}

/**
 * Secondary text under the title, muted and clamped to two lines. Put the full text elsewhere
 * (a detail page or a tooltip) when it can run longer.
 *
 * @example
 * <ItemDescription>Push and email, for payments and new messages.</ItemDescription>
 */
export function ItemDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-sm leading-normal font-normal text-balance text-muted-foreground",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

/**
 * Controls at the end of the row: buttons, a switch, a menu, or a decorative chevron for a
 * linked item.
 *
 * @example
 * <ItemActions>
 *   <Switch aria-label="Notifications" defaultChecked />
 * </ItemActions>
 */
export function ItemActions({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
      {...props}
    />
  );
}

/**
 * A full-width row above the item's main line, for a label, a date or a status.
 *
 * @example
 * <ItemHeader>
 *   <span>Invoice INV-2041</span>
 *   <Badge tone="success">Paid</Badge>
 * </ItemHeader>
 */
export function ItemHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-header"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

/**
 * A full-width row below the item's main line, for metadata or secondary actions.
 *
 * @example
 * <ItemFooter>
 *   <span>Updated 2 hours ago</span>
 * </ItemFooter>
 */
export function ItemFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="item-footer"
      className={cn("flex basis-full items-center justify-between gap-2", className)}
      {...props}
    />
  );
}

/**
 * A list of items (`role="list"`). Each `Item` inside becomes a list item, so screen readers
 * announce "list, 4 items" and the position of each. Add `ItemSeparator`s between items for
 * dividing lines.
 *
 * @example
 * <ItemGroup>
 *   <Item>…</Item>
 *   <ItemSeparator />
 *   <Item>…</Item>
 * </ItemGroup>
 */
export function ItemGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <ItemGroupContext value={true}>
      <div
        role="list"
        data-slot="item-group"
        className={cn("group/item-group flex flex-col", className)}
        {...props}
      />
    </ItemGroupContext>
  );
}

/**
 * A thin line between items. Decorative, so a list's item count stays right.
 *
 * @example
 * <ItemSeparator />
 */
export function ItemSeparator({ className, ...props }: Omit<SeparatorProps, "decorative">) {
  return (
    <Separator
      data-slot="item-separator"
      orientation="horizontal"
      decorative
      className={cn("my-0", className)}
      {...props}
    />
  );
}
