import { Avatar, AvatarFallback, AvatarImage, getInitials } from "@tibeb-ui/ui";
import { cn } from "@tibeb-ui/utils";
import type { ComponentProps, ReactNode } from "react";

export type AuthLayoutVariant = "split" | "centered" | "simple";

export interface AuthLayoutProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * `split`: the form beside a brand panel, which hides when the layout is narrow.
   * `centered`: the form on a card over a soft backdrop. `simple`: the form alone.
   */
  variant?: AuthLayoutVariant;
  /** Your logo and name, at the top. */
  brand?: ReactNode;
  /** A link or button across from the brand, such as "New here? Create an account". */
  topAction?: ReactNode;
  /** Content of the brand panel in the `split` variant, such as `AuthQuote` or `AuthHighlights`. */
  aside?: ReactNode;
  /** Which side the brand panel takes in the `split` variant. Defaults to `end`. */
  asidePosition?: "start" | "end";
  /** Small print at the bottom: legal links, a language switcher, a copyright line. */
  footer?: ReactNode;
  /**
   * Render header, main and footer landmarks. Turn off when the layout sits inside a page that
   * already has them, such as a preview.
   */
  landmark?: boolean;
  /** The page: usually one of the `@tibeb-ui/pages` authentication pages. */
  children: ReactNode;
}

/** Soft glow and a fading dot grid behind centered content. */
function Backdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(ellipse_at_top,color-mix(in_oklab,var(--tb-primary)_16%,transparent),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--tb-muted-foreground)_22%,transparent)_1px,transparent_1.5px)] [mask-image:radial-gradient(ellipse_at_top,black,transparent_65%)] bg-size-[22px_22px]" />
    </div>
  );
}

/** A dot grid and fine rings. No fills: they would lighten the panel behind its text. */
function PanelDecoration() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
      <div className="absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--tb-primary-foreground)_28%,transparent)_1px,transparent_1.5px)] opacity-70 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)] bg-size-[24px_24px]" />
      <svg
        viewBox="0 0 400 400"
        className="absolute -end-24 -top-24 size-[30rem] text-primary-foreground opacity-20"
        fill="none"
        stroke="currentColor"
      >
        {[60, 100, 140, 180].map((radius) => (
          <circle key={radius} cx="200" cy="200" r={radius} strokeWidth="1" />
        ))}
      </svg>
    </div>
  );
}

/**
 * The frame around sign-in, registration and recovery pages. It responds to the space it is
 * given (container queries), so it works full screen or inside a preview.
 *
 * @example
 * <AuthLayout brand={<Logo />} aside={<AuthQuote quote="…" name="Hana Tesfaye" />}>
 *   <LoginPage onSubmit={signIn} />
 * </AuthLayout>
 */
export function AuthLayout({
  variant = "split",
  brand,
  topAction,
  aside,
  asidePosition = "end",
  footer,
  landmark = true,
  className,
  children,
  ...props
}: AuthLayoutProps) {
  const Main = landmark ? "main" : "div";
  const Header = landmark ? "header" : "div";
  const Footer = landmark ? "footer" : "div";
  const narrow = variant === "split" ? "max-w-sm" : "max-w-md";

  const header =
    brand || topAction ? (
      <Header
        data-slot="auth-layout-header"
        className={cn(
          "flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2",
          variant === "split" ? "" : cn("mx-auto", narrow),
        )}
      >
        {brand}
        {topAction ? (
          <div className="ms-auto text-sm text-muted-foreground">{topAction}</div>
        ) : null}
      </Header>
    ) : null;
  const bottom = footer ? (
    <Footer
      data-slot="auth-layout-footer"
      className={cn(
        "flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground",
        variant === "split" ? "" : cn("mx-auto w-full justify-center", narrow),
      )}
    >
      {footer}
    </Footer>
  ) : null;

  if (variant === "split") {
    return (
      <div
        data-slot="auth-layout"
        data-variant="split"
        className={cn("@container/auth min-h-dvh w-full bg-background text-foreground", className)}
        {...props}
      >
        <div className="grid min-h-[inherit] @3xl/auth:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-10 px-5 py-8 @lg/auth:px-10 @6xl/auth:px-16">
            {header}
            <Main data-slot="auth-layout-main" className="mx-auto my-auto w-full max-w-sm">
              {children}
            </Main>
            {bottom}
          </div>
          {aside ? (
            <div
              data-slot="auth-layout-aside"
              className={cn(
                "relative isolate hidden overflow-hidden rounded-3xl bg-primary text-primary-foreground shadow-xl",
                "@3xl/auth:m-3 @3xl/auth:flex @3xl/auth:flex-col @3xl/auth:justify-end @3xl/auth:p-8 @5xl/auth:p-12",
                asidePosition === "start" && "@3xl/auth:order-first",
              )}
            >
              <PanelDecoration />
              {aside}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="auth-layout"
      data-variant={variant}
      className={cn(
        "@container/auth relative isolate flex min-h-dvh w-full flex-col gap-8 overflow-hidden px-4 py-8 text-foreground",
        variant === "centered" ? "bg-muted/40" : "bg-background",
        className,
      )}
      {...props}
    >
      {variant === "centered" ? <Backdrop /> : null}
      {header}
      <Main data-slot="auth-layout-main" className={cn("mx-auto my-auto w-full", narrow)}>
        {variant === "centered" ? (
          <div className="rounded-2xl border bg-surface p-6 text-surface-foreground shadow-xl @md/auth:p-10">
            {children}
          </div>
        ) : (
          children
        )}
      </Main>
      {bottom}
    </div>
  );
}

export interface AuthQuoteProps extends Omit<ComponentProps<"figure">, "children"> {
  quote: ReactNode;
  /** Who said it. */
  name: string;
  /** Their job and company. */
  jobTitle?: ReactNode;
  /** A photo; initials show without one. */
  avatarSrc?: string;
}

/** A testimonial for the brand panel. */
export function AuthQuote({
  quote,
  name,
  jobTitle,
  avatarSrc,
  className,
  ...props
}: AuthQuoteProps) {
  return (
    <figure data-slot="auth-quote" className={cn("grid max-w-lg gap-8", className)} {...props}>
      <svg
        aria-hidden="true"
        viewBox="0 0 32 24"
        className="h-8 w-10 text-primary-foreground opacity-60"
        fill="currentColor"
      >
        <path d="M0 24V14.4C0 6.6 4.6 1.6 12 0l1.4 3.4C9 4.9 6.8 8 6.6 12H12v12H0Zm19 0V14.4C19 6.6 23.6 1.6 31 0l1 3.4C27.9 4.9 25.8 8 25.6 12H31v12H19Z" />
      </svg>
      <blockquote className="font-heading text-xl leading-snug font-medium text-balance @5xl/auth:text-2xl @6xl/auth:text-3xl">
        {quote}
      </blockquote>
      <figcaption className="flex items-center gap-3">
        <Avatar
          size="md"
          className="bg-primary-foreground text-primary ring-2 ring-primary-foreground/30"
        >
          {avatarSrc ? <AvatarImage src={avatarSrc} alt="" /> : null}
          <AvatarFallback>{getInitials(name)}</AvatarFallback>
        </Avatar>
        <span className="grid">
          <span className="font-semibold">{name}</span>
          {jobTitle ? <span className="text-sm">{jobTitle}</span> : null}
        </span>
      </figcaption>
    </figure>
  );
}

export interface AuthHighlight {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
}

export interface AuthHighlightsProps extends Omit<ComponentProps<"div">, "children" | "title"> {
  /** A short heading above the list. */
  title?: ReactNode;
  items: readonly AuthHighlight[];
}

/** A few reasons to sign up, for the brand panel. */
export function AuthHighlights({ title, items, className, ...props }: AuthHighlightsProps) {
  return (
    <div data-slot="auth-highlights" className={cn("grid max-w-lg gap-8", className)} {...props}>
      {title ? (
        <p className="font-heading text-2xl leading-tight font-semibold text-balance @5xl/auth:text-3xl">
          {title}
        </p>
      ) : null}
      <ul className="grid gap-5">
        {items.map((item, index) => (
          <li key={index} className="flex gap-4">
            {item.icon ? (
              <span
                aria-hidden="true"
                className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-foreground/15 ring-1 ring-primary-foreground/20 [&_svg]:size-5"
              >
                {item.icon}
              </span>
            ) : null}
            <span className="grid gap-0.5">
              <span className="font-semibold">{item.title}</span>
              {item.description ? <span className="text-sm">{item.description}</span> : null}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
