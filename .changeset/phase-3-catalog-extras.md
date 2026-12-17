---
"@tibeb/editor": minor
"@tibeb/forms": minor
"@tibeb/navigation": minor
"@tibeb/data-display": minor
---

The rest of the advanced component catalog: a rich text editor, color picker, cascading select,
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
