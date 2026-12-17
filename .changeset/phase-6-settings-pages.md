---
"@tibeb/pages": minor
"@tibeb/overlays": minor
"@tibeb/ui": patch
---

Settings pages.

- `@tibeb/pages`:
  - `SettingsPage`: settings in sections, as a list beside the content on wide screens and a
    scrolling row on narrow ones. Sections are routes (`href`) or state (`onSectionChange`).
  - `SettingsForm`: a card that is a form, with a Zod schema, Save and Discard, "Unsaved
    changes", and the saved values as the new starting point. `SettingsCard` and
    `SettingsRow` for settings that apply at once, and `DangerZone` for actions that can't be
    undone, each behind a confirmation.
  - Account security: `PasswordChangeForm`, `TwoFactorCard` and `SessionList`.
  - `NotificationMatrix`: topics by channel, saving each change on its own and changing back
    when saving fails. It restacks on narrow cards instead of scrolling sideways.
  - `ThemeOptionPicker`, `IntegrationList` (search, categories, connect, settings and
    disconnect), billing blocks (`PlanCard`, `UsageList`, `PaymentMethodCard`,
    `InvoiceHistory`) and `AvatarUpload` (type and size checks, preview, remove).
- `@tibeb/overlays`: `ConfirmDialog` takes `confirmText`, text people type before confirming;
  Enter in the box confirms once it matches.
- `@tibeb/ui`: a `Field` in a taller grid row keeps its label and control together at the top.
