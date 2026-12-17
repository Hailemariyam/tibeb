---
"@tibeb/layouts": minor
"@tibeb/pages": minor
"@tibeb/forms": minor
"@tibeb/hooks": minor
"@tibeb/ui": minor
---

Phase 6 begins: ready-made authentication and error pages, the frames around them, and the
pieces they are built from.

- New `@tibeb/layouts`:
  - `AuthLayout` in three variants: `split` (form beside a brand panel from 48rem, which can
    sit at either end), `centered` (a card) and `simple`. `AuthQuote` and `AuthHighlights`
    fill the brand panel.
  - `StatusLayout` for standalone error, maintenance and offline pages.
  - Both respond to their own width and can drop their landmarks (`landmark={false}`) when
    embedded.
- New `@tibeb/pages`:
  - The ten authentication pages: `LoginPage`, `RegisterPage`, `ForgotPasswordPage`,
    `ResetPasswordPage`, `OtpVerificationPage`, `TwoFactorPage`, `EmailVerificationPage`,
    `SessionExpiredPage`, `AuthErrorPage` and `AccountRecoveryPage`.
  - Error pages: `ErrorPage`, plus `NotFoundPage`, `ForbiddenPage`, `ServerErrorPage`,
    `MaintenancePage` and `OfflinePage` presets.
  - Every page is backend-free. Actions are typed async callbacks: resolve to continue, throw
    to show the message. Every string is in `labels`, with exported defaults.
  - Helpers: `maskEmail`, `maskPhone`, `ResendButton`, `AuthHeader`, `AuthProviderButtons` and
    `AuthFormError`.
- `@tibeb/ui`: `LinkProvider` connects every TIBEB link, button-styled ones included, to your
  router's `linkComponent`; `Link` renders it as a text link or `unstyled`, and
  `useLinkComponent` reads it.
- `@tibeb/forms`: `PasswordInput` (show/hide toggle, Caps Lock warning), `PasswordStrength` (a
  meter with a requirements checklist), `checkPassword` and `defaultPasswordRules`.
- `@tibeb/hooks`: `useCountdown` (resend cooldowns), `useNow` (a shared ticking clock) and
  `useOnlineStatus`.
