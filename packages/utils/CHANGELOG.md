# @tibeb-ui/utils

## 0.2.0

### Minor Changes

- 4a562fd: Phase 3, second slice: date pickers and advanced inputs.

  - `@tibeb-ui/forms` adds `Calendar`, `DatePicker` and `DateRangePicker` (with presets) on React
    DayPicker; `Combobox` with server search; `MultiSelect`; `OTPInput` on input-otp; and
    `FileUploader` with type, size and count checks and per-file progress and errors. All join
    `Field` and `FormField`, play interface sounds, and submit with native forms through `name`.
    `@tibeb-ui/forms` now depends on `@tibeb-ui/overlays`; import its styles too.
  - Day buttons are named with the number they show ("December 1, 2026", not "1st"), so speech
    users can say what they see (WCAG 2.5.3).
  - `@tibeb-ui/overlays`: `Popover` takes `openSound` and `closeSound`, and `CommandItem` takes
    `sound`; `false` silences them.
  - `@tibeb-ui/ui`: `useOverlayState` accepts `false` for either sound.
  - `@tibeb-ui/utils` adds `formatFileSize`.
