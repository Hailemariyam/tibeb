---
"@tibeb/forms": minor
"@tibeb/overlays": minor
"@tibeb/ui": minor
"@tibeb/utils": minor
---

Phase 3, second slice: date pickers and advanced inputs.

- `@tibeb/forms` adds `Calendar`, `DatePicker` and `DateRangePicker` (with presets) on React
  DayPicker; `Combobox` with server search; `MultiSelect`; `OTPInput` on input-otp; and
  `FileUploader` with type, size and count checks and per-file progress and errors. All join
  `Field` and `FormField`, play interface sounds, and submit with native forms through `name`.
  `@tibeb/forms` now depends on `@tibeb/overlays`; import its styles too.
- Day buttons are named with the number they show ("December 1, 2026", not "1st"), so speech
  users can say what they see (WCAG 2.5.3).
- `@tibeb/overlays`: `Popover` takes `openSound` and `closeSound`, and `CommandItem` takes
  `sound`; `false` silences them.
- `@tibeb/ui`: `useOverlayState` accepts `false` for either sound.
- `@tibeb/utils` adds `formatFileSize`.
