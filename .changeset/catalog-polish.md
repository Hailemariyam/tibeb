---
"@tibeb-ui/ui": minor
"@tibeb-ui/forms": minor
"@tibeb-ui/charts": minor
"@tibeb-ui/tables": minor
"@tibeb-ui/overlays": minor
"@tibeb-ui/editor": patch
"@tibeb-ui/data-display": patch
"@tibeb-ui/feedback": patch
"@tibeb-ui/navigation": patch
"@tibeb-ui/dashboard": patch
"@tibeb-ui/pages": patch
"@tibeb-ui/layouts": patch
"@tibeb-ui/themes": patch
---

The rest of the catalog refined in the same calm style, with a few additions and fixes.

New:

- `@tibeb-ui/ui`: `FieldSet`, `FieldLegend` and `FieldGroup` group fields under a legend, and
  `FieldGroup` is a container, so fields share a row only when the group is wide enough.
  `Slider` takes `getValueText` for each thumb's `aria-valuetext`.
- `@tibeb-ui/charts`: a `footer` for a takeaway line under the chart, a Total row in stacked
  tooltips (`labels.total`), and `labelPosition` on reference lines. Long titles now wrap
  beside the header actions instead of pushing them down.
- `@tibeb-ui/tables`: the data table search has a clear button (Escape clears it too), facet
  filters show the chosen values as chips and end with "Clear filter", and the bulk-action
  bar, empty, error and loading states are calmer. New labels: `clearSearch`, `clearFilter`,
  `facetSelected`, `emptyFiltered`. Cells now stay on one line and the table scrolls sideways
  on small screens; give a column `meta.className: "whitespace-normal"` to let it wrap.
- `@tibeb-ui/overlays`: `ConfirmDialog` and `useConfirm` take an `icon`. Command items match
  menu items, and `CommandSeparator` no longer breaks the listbox for screen readers.
- `@tibeb-ui/forms`: `MultiSelect` counts choices in a live region (`labels.selected`), the
  combobox field shows the chosen option's icon, lists open with the chosen option centered,
  and the calendar hides outside days when it shows several months.

Fixed:

- The invalid outline on `Switch` and the invalid border on `OTPInput` were never drawn.
- The rich text editor's focus ring now shows, and its dark mode no longer has TinyMCE's blue.
- `PasswordStrength` switches its checklist to two columns when there is room.
- Stepper titles stay on one line where they fit, and break evenly where they don't.
- The dashboard header no longer overflows on phones, and page actions stay beside the title.
- Arabic text falls back to Noto Sans Arabic before other system fonts.

Plus restyled date pickers, color picker, file uploader, kanban, stat card, alerts, empty
states, breadcrumbs, pagination, navigation menu, auth pages, settings navigation, detail
panels and error pages.
