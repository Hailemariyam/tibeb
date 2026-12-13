# Roadmap

| Phase | Scope                         | Status                                                    |
| ----- | ----------------------------- | --------------------------------------------------------- |
| 1     | Foundation                    | **Complete**                                              |
| 2     | Basic component library       | **Complete**                                              |
| 3     | Advanced component library    | Next                                                      |
| 4     | Design system engine          | Partly delivered: tokens, presets, density, radius, modes |
| 5     | Dashboard engine              | Planned                                                   |
| 6     | Page and block library        | Planned                                                   |
| 7     | Industry templates            | Planned                                                   |
| 8     | Documentation and playground  | Partly delivered: docs site with live examples            |
| 9     | CLI and project generator     | Planned                                                   |
| 10    | Stabilization and 1.0 release | Planned                                                   |

## Phase 1 deliverables

- [x] Repository, pnpm workspaces with a version catalog, Turborepo pipeline
- [x] Strict TypeScript presets, ESLint (hooks + accessibility), Prettier, Vitest preset
- [x] Tailwind CSS v4 integration and CSS distribution strategy
- [x] Package conventions and package output verification
- [x] Theme foundation: tokens, 10 presets, `createTheme`, light/dark/system, scoped themes,
      flash-free mode script, automated WCAG contrast audit
- [x] Core architecture: `@tibeb/core`, `@tibeb/utils`, `@tibeb/hooks`
- [x] Initial documentation application
- [x] CI workflow and Changesets

## Phase 2 deliverables

Each component has a typed API, tests, a documentation page and live examples.

- [x] Actions (`@tibeb/ui`): Button, IconButton
- [x] Forms (`@tibeb/ui`): Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider, Select
- [x] Data display (`@tibeb/ui`): Avatar, Badge, Card, Heading, Text
- [x] Layout (`@tibeb/ui`): Separator (also the divider), AspectRatio
- [x] Feedback: Spinner, Skeleton, Progress (`@tibeb/ui`); Alert, Toast (`@tibeb/feedback`)
- [x] Overlays (`@tibeb/ui`): Dialog, DropdownMenu, Tooltip
- [x] Basic navigation (`@tibeb/navigation`): Tabs, Breadcrumb, Pagination
- [x] Motion tokens and a scrim color in `@tibeb/themes/tailwind.css`
- [x] End-to-end tests (Playwright + axe): WCAG 2.2 AA scan of every docs page in light and dark
      mode, rendered contrast for all ten presets, keyboard flows for overlays, no horizontal
      scrolling at 360px

## Next: Phase 3

Combobox, MultiSelect, DatePicker and DateRangePicker, Calendar, FileUploader, OTPInput,
CommandPalette, ContextMenu, Popover, Drawer, Stepper and the first `@tibeb/forms` package
(field composition with label, hint and error wiring, validation integration).

## Deferred from earlier phases

- Storybook: the custom docs site covers current needs. Revisit with the Phase 8 playground.
- Visual regression snapshots: the e2e suite checks accessibility and layout; pixel snapshots
  need a pinned rendering environment (CI container) to be stable.
- RTL layouts: components use logical properties and flip directional icons; the direction
  switch and an RTL test pass arrive in Phase 4.
- `tooling/tailwind`: not needed yet, because `@tibeb/themes/tailwind.css` and per-package
  `styles.css` cover Tailwind setup.
- Portalled overlays (Select, Dialog, DropdownMenu, Tooltip) render in `document.body`, so a
  scoped `ThemeScope` does not reach them unless its element is passed as `container`.
