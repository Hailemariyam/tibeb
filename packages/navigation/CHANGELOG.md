# @tibeb/navigation

## 0.2.0

### Minor Changes

- e7045d2: Phase 2 basic component library.

  - `@tibeb/ui` adds IconButton, Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider,
    Select, Avatar, Heading, Text, Separator, AspectRatio, Skeleton, Progress, Dialog,
    DropdownMenu and Tooltip.
  - New `@tibeb/navigation` package: Tabs, Breadcrumb and Pagination (with `getPaginationItems`).
  - New `@tibeb/feedback` package: Alert, and Toast with `<Toaster />` and the `toast()` API.
  - `@tibeb/themes/tailwind.css` adds motion utilities (`animate-fade-in`, `animate-scale-in`,
    `animate-toast-in`, …) and `bg-scrim`, overridable with `--tb-scrim`.

  Import the new packages' `styles.css` after `@tibeb/ui/styles.css` so Tailwind generates their
  classes.

- 4a562fd: The rest of the advanced component catalog: a rich text editor, color picker, cascading select,
  rating, navigation menu, tree view, virtualized list and image gallery.

  - New `@tibeb/editor`: `RichTextEditor`, a self-hosted TinyMCE 8 loaded on demand (one lazy
    chunk, never Tiny Cloud) with `minimal`, `standard` and `full` toolbars. It follows the TIBEB
    theme in light and dark mode, takes its name and description from the surrounding Field,
    submits HTML through `name`, and shows a character counter with `maxLength`. The required
    `licenseKey` prop makes each app choose between TinyMCE's GPL (`"gpl"`) and a commercial key.
    Also exports `htmlToText`, `countCharacters` and `countWords`. Import
    `@tibeb/editor/styles.css`.
  - `@tibeb/forms`: `ColorPicker` and `ColorPickerPanel` with a keyboard-operable saturation and
    brightness area, hue and opacity sliders, a hex field, named swatches and an eye dropper where
    supported, plus `normalizeHex`, `hexToHsv`, `hsvToHex` and `describeColor`. `CascadingSelect`
    for hierarchies such as region / zone / woreda, with search across levels, `changeOnSelect`
    and `loadChildren`. `Rating` with whole or half stars on native radios, word labels and a
    read-only form.
  - `@tibeb/navigation`: `NavigationMenu` and its parts on Radix, with a shared viewport for mega
    menus and `navigationMenuTriggerStyle`.
  - `@tibeb/data-display`: `TreeView` (WAI-ARIA tree: roving focus, typeahead, single or
    tri-state multiple selection, lazy children), `VirtualizedList` on TanStack Virtual (measured
    rows, `scrollToIndex`, infinite loading with announcements) and `ImageGallery` (lazy
    thumbnails and a lightbox with keys, swipe, a thumbnail strip and focus return). Adds the
    `@tanstack/react-virtual` dependency.

- 4a562fd: Phase 3, first slice: overlays, forms, stepper and interface sounds.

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
  - @tibeb/ui@0.2.0
  - @tibeb/hooks@0.2.0
  - @tibeb/sound@0.2.0
  - @tibeb/utils@0.2.0
  - @tibeb/core@0.2.0
