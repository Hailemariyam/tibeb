# @tibeb-ui/feedback

## 0.2.0

### Minor Changes

- e7045d2: Phase 2 basic component library.

  - `@tibeb-ui/ui` adds IconButton, Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider,
    Select, Avatar, Heading, Text, Separator, AspectRatio, Skeleton, Progress, Dialog,
    DropdownMenu and Tooltip.
  - New `@tibeb-ui/navigation` package: Tabs, Breadcrumb and Pagination (with `getPaginationItems`).
  - New `@tibeb-ui/feedback` package: Alert, and Toast with `<Toaster />` and the `toast()` API.
  - `@tibeb-ui/themes/tailwind.css` adds motion utilities (`animate-fade-in`, `animate-scale-in`,
    `animate-toast-in`, …) and `bg-scrim`, overridable with `--tb-scrim`.

  Import the new packages' `styles.css` after `@tibeb-ui/ui/styles.css` so Tailwind generates their
  classes.

- 4a562fd: Phase 3, first slice: overlays, forms, stepper and interface sounds.

  - `@tibeb-ui/ui` adds `Field` (with `FieldLabel`, `FieldDescription`, `FieldError`,
    `FieldControl`); Input, Textarea, Checkbox, Switch, RadioGroup, Slider and Select pick up its
    wiring. Also `SoundToggle` and `useOverlayState`. Button gains a `sound` prop.
  - New `@tibeb-ui/overlays`: Popover, Drawer, ConfirmDialog / `useConfirm()`, and a cmdk-based
    Command palette with `CommandDialog`. Dialogs without a trigger return focus to where it was.
  - New `@tibeb-ui/forms`: `Form`, `FormField`, `FormErrorSummary`, `FormSubmit`, `useZodForm` and
    `MultiStepForm`, built on React Hook Form and Zod (peer dependencies).
  - `@tibeb-ui/navigation` adds Stepper.
  - `@tibeb-ui/hooks` adds `useKeyboardShortcut` and `formatShortcut`.
  - `@tibeb-ui/themes` adds `bg-<tone>-hover` (computed per theme so hovering never lowers text
    contrast) and `bg-<tone>-soft-hover`, both covered by `checkThemeContrast`. Buttons use them.
  - New `@tibeb-ui/sound`: opt-in synthesized sounds. Inside a `SoundProvider`, buttons tap,
    toggles tick, overlays open and close, toasts chime by tone, confirmations and failed submits
    sound their outcome. Users can mute with `SoundToggle`; the choice persists.
  - `@tibeb-ui/feedback`: toasts accept a `sound` option.

- 4a562fd: Website pages for company and product sites. Each page takes typed data and async callbacks:
  saving, sending and loading stay in your app.

  - `@tibeb-ui/pages`:
    - `ContactPage`: a validated form (topics, company, phone, privacy consent), contact
      channels and office addresses. After sending, focus moves to the confirmation.
    - `BlogPage`: category filter, search and pagination, done on the client or, with
      `manual`, by your API (with `loading`, `error` and `onRetry`). `PostCard` and `PostMeta`
      are exported for custom lists.
    - `ArticlePage`: header, cover, a table of contents that follows the reader, a copy-link
      button, tags and related posts.
    - `CareersPage`, with search, department and location filters and openings grouped by
      department, and `JobPostingPage`, with the role, its details and an application form with
      a CV upload.
    - `LegalPage`: numbered sections, a contents list, links between documents and a print
      button.
    - Shared helpers: `WebsitePage`, `PageIntro`, `TableOfContents` and `formatDate`.
      Date-only strings (`2026-12-01`) are read as local dates.
  - `@tibeb-ui/blocks`: `TeamSection`, `MilestonesSection` (a timeline) and `PortfolioSection`
    (filterable case studies).
  - `@tibeb-ui/ui`: `Prose`, which styles rich text such as articles and policies.
  - `@tibeb-ui/feedback`: `EmptyState`, for empty lists and searches with no results.
  - `@tibeb-ui/hooks`: `useScrollSpy`, which reports the section being read.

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
  - @tibeb-ui/sound@0.2.0
  - @tibeb-ui/utils@0.2.0
  - @tibeb-ui/core@0.2.0
