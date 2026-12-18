# @tibeb-ui/layouts

## 0.2.0

### Minor Changes

- 4a562fd: Phase 6 begins: ready-made authentication and error pages, the frames around them, and the
  pieces they are built from.

  - New `@tibeb-ui/layouts`:
    - `AuthLayout` in three variants: `split` (form beside a brand panel from 48rem, which can
      sit at either end), `centered` (a card) and `simple`. `AuthQuote` and `AuthHighlights`
      fill the brand panel.
    - `StatusLayout` for standalone error, maintenance and offline pages.
    - Both respond to their own width and can drop their landmarks (`landmark={false}`) when
      embedded.
  - New `@tibeb-ui/pages`:
    - The ten authentication pages: `LoginPage`, `RegisterPage`, `ForgotPasswordPage`,
      `ResetPasswordPage`, `OtpVerificationPage`, `TwoFactorPage`, `EmailVerificationPage`,
      `SessionExpiredPage`, `AuthErrorPage` and `AccountRecoveryPage`.
    - Error pages: `ErrorPage`, plus `NotFoundPage`, `ForbiddenPage`, `ServerErrorPage`,
      `MaintenancePage` and `OfflinePage` presets.
    - Every page is backend-free. Actions are typed async callbacks: resolve to continue, throw
      to show the message. Every string is in `labels`, with exported defaults.
    - Helpers: `maskEmail`, `maskPhone`, `ResendButton`, `AuthHeader`, `AuthProviderButtons` and
      `AuthFormError`.
  - `@tibeb-ui/ui`: `LinkProvider` connects every TIBEB link, button-styled ones included, to your
    router's `linkComponent`; `Link` renders it as a text link or `unstyled`, and
    `useLinkComponent` reads it.
  - `@tibeb-ui/forms`: `PasswordInput` (show/hide toggle, Caps Lock warning), `PasswordStrength` (a
    meter with a requirements checklist), `checkPassword` and `defaultPasswordRules`.
  - `@tibeb-ui/hooks`: `useCountdown` (resend cooldowns), `useNow` (a shared ticking clock) and
    `useOnlineStatus`.

- 4a562fd: Website building blocks and a website frame, enough to build a complete landing page.

  - New `@tibeb-ui/blocks`:
    - `Section` and `SectionHeader`: the frame every block uses, with a `tone` band
      (`default`, `muted`, `primary`) and a content `width`.
    - `HeroSection` (centered, or split beside media) and `HeroBadge`.
    - `FeatureSection` (two to four columns, plain or cards), `FeatureHighlight`,
      `StatsSection` and `LogoCloud`.
    - `PricingSection` with a billing-period switch (controlled or not), `PricingCard`, and
      `PlanComparison`, a feature-by-plan table. Prices are formatted for any currency and
      locale; a plan's action is a link or an `onSelect` callback.
    - `TestimonialSection` (grid or featured), `FaqSection` (native `details`, optionally one
      open at a time), `CtaSection`, `NewsletterForm` and `NewsletterSection`.
  - `@tibeb-ui/layouts`: `SiteLayout` (skip link and main landmark), `SiteHeader` (marks the current
    page; links fold into a menu below 48rem) and `SiteFooter` (link columns, social links,
    legal line). `isCurrentLink` is exported for custom navigation.
  - `@tibeb-ui/ui`: Button `inverse` variant, for actions on a primary-colored panel.

### Patch Changes

- Updated dependencies [4a562fd]
- Updated dependencies [e7045d2]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb-ui/ui@0.2.0
  - @tibeb-ui/utils@0.2.0
