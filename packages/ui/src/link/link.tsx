"use client";

import { cn } from "@tibeb-ui/utils";
import { createContext, use, type ComponentProps, type ComponentType, type ReactNode } from "react";

/** What a router link receives: `href` and every anchor prop, `ref` included. */
export interface LinkComponentProps extends Omit<ComponentProps<"a">, "href"> {
  href: string;
}

export type LinkComponent = ComponentType<LinkComponentProps>;

const LinkContext = createContext<{ linkComponent?: LinkComponent }>({});

export interface LinkProviderProps {
  /**
   * Your router's link, such as Next.js `Link` or a small React Router adapter. It must pass
   * every prop on to its `<a>`. Without a provider, links are plain anchors.
   */
  linkComponent: LinkComponent;
  children: ReactNode;
}

/**
 * Connects every TIBEB link inside it, in pages, blocks and layouts, to your router, so
 * navigation stays client-side.
 *
 * @example
 * function RouterLink({ href, ...props }: LinkComponentProps) {
 *   return <ReactRouterLink to={href} {...props} />;
 * }
 * <LinkProvider linkComponent={RouterLink}><App /></LinkProvider>
 */
export function LinkProvider({ linkComponent, children }: LinkProviderProps) {
  return <LinkContext value={{ linkComponent }}>{children}</LinkContext>;
}

/** The router link from the nearest `LinkProvider`, if any. */
export function useLinkComponent(): LinkComponent | undefined {
  return use(LinkContext).linkComponent;
}

export interface LinkProps extends LinkComponentProps {
  /**
   * Render without styles, for links styled by their parent, such as `<Button asChild>`.
   * Defaults to false: an underlined text link.
   */
  unstyled?: boolean;
}

/**
 * A link through the router from `LinkProvider`, or a plain anchor without one. By default it
 * is an underlined text link that stands out in a sentence; `unstyled` leaves styling to you.
 */
export function Link({ unstyled = false, className, children, ...props }: LinkProps) {
  const { linkComponent: RouterLink } = use(LinkContext);
  const classes = unstyled
    ? className
    : cn(
        "rounded-xs font-medium text-primary-emphasis underline decoration-primary/40 underline-offset-4 transition-colors hover:decoration-current motion-reduce:transition-none",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
        // An icon, such as the external-link arrow, sits on the text line at the text's size.
        "[&_svg]:inline [&_svg]:align-[-0.125em] [&_svg:not([class*='size-'])]:size-[1em]",
        className,
      );
  const linkProps = classes === undefined ? props : { ...props, className: classes };
  return RouterLink ? (
    <RouterLink data-slot="link" {...linkProps}>
      {children}
    </RouterLink>
  ) : (
    <a data-slot="link" {...linkProps}>
      {children}
    </a>
  );
}
