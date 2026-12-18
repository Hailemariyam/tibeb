import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";

export interface StatusLayoutProps extends Omit<ComponentProps<"div">, "children"> {
  /** Your logo and name, at the top. */
  brand?: ReactNode;
  /** Small print at the bottom, such as a status page link. */
  footer?: ReactNode;
  /** Render header, main and footer landmarks. Turn off inside a page that has them. */
  landmark?: boolean;
  /** The page: usually one of the `@tibeb-ui/pages` error pages. */
  children: ReactNode;
}

/**
 * A quiet, centered frame for error, maintenance and offline pages. It responds to the space it
 * is given, so it works full screen or inside an application shell.
 */
export function StatusLayout({
  brand,
  footer,
  landmark = true,
  className,
  children,
  ...props
}: StatusLayoutProps) {
  const Main = landmark ? "main" : "div";
  const Header = landmark ? "header" : "div";
  const Footer = landmark ? "footer" : "div";
  return (
    <div
      data-slot="status-layout"
      className={cn(
        "@container/status relative isolate flex min-h-dvh w-full flex-col gap-8 overflow-hidden bg-background px-4 py-8 text-foreground",
        className,
      )}
      {...props}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute start-1/2 top-[-12rem] size-[40rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--tb-primary)_14%,transparent),transparent_65%)] rtl:translate-x-1/2" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,color-mix(in_oklab,var(--tb-border)_70%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_oklab,var(--tb-border)_70%,transparent)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)] bg-size-[48px_48px]" />
      </div>
      {brand ? (
        <Header data-slot="status-layout-header" className="mx-auto flex w-full max-w-2xl">
          {brand}
        </Header>
      ) : null}
      <Main data-slot="status-layout-main" className="mx-auto my-auto w-full max-w-2xl">
        {children}
      </Main>
      {footer ? (
        <Footer
          data-slot="status-layout-footer"
          className="mx-auto flex w-full max-w-2xl flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {footer}
        </Footer>
      ) : null}
    </div>
  );
}
