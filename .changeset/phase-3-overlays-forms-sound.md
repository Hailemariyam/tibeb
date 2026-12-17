---
"@tibeb/ui": minor
"@tibeb/hooks": minor
"@tibeb/themes": minor
"@tibeb/navigation": minor
"@tibeb/feedback": minor
"@tibeb/overlays": minor
"@tibeb/forms": minor
"@tibeb/sound": minor
---

Phase 3, first slice: overlays, forms, stepper and interface sounds.

- `@tibeb/ui` adds `Field` (with `FieldLabel`, `FieldDescription`, `FieldError`,
  `FieldControl`); Input, Textarea, Checkbox, Switch, RadioGroup, Slider and Select pick up its
  wiring. Also `SoundToggle` and `useOverlayState`. Button gains a `sound` prop.
- New `@tibeb/overlays`: Popover, Drawer, ConfirmDialog / `useConfirm()`, and a cmdk-based
  Command palette with `CommandDialog`. Dialogs without a trigger return focus to where it was.
- New `@tibeb/forms`: `Form`, `FormField`, `FormErrorSummary`, `FormSubmit`, `useZodForm` and
  `MultiStepForm`, built on React Hook Form and Zod (peer dependencies).
- `@tibeb/navigation` adds Stepper.
- `@tibeb/hooks` adds `useKeyboardShortcut` and `formatShortcut`.
- `@tibeb/themes` adds `bg-<tone>-hover` (computed per theme so hovering never lowers text
  contrast) and `bg-<tone>-soft-hover`, both covered by `checkThemeContrast`. Buttons use them.
- New `@tibeb/sound`: opt-in synthesized sounds. Inside a `SoundProvider`, buttons tap,
  toggles tick, overlays open and close, toasts chime by tone, confirmations and failed submits
  sound their outcome. Users can mute with `SoundToggle`; the choice persists.
- `@tibeb/feedback`: toasts accept a `sound` option.
