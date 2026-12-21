---
"@tibeb-ui/ui": minor
"@tibeb-ui/overlays": minor
"@tibeb-ui/navigation": minor
"@tibeb-ui/hooks": minor
"@tibeb-ui/themes": minor
"@tibeb-ui/forms": patch
"@tibeb-ui/data-display": patch
"@tibeb-ui/tables": patch
"@tibeb-ui/feedback": patch
"@tibeb-ui/charts": patch
"@tibeb-ui/dashboard": patch
"@tibeb-ui/pages": patch
"@tibeb-ui/blocks": patch
"@tibeb-ui/layouts": patch
---

Thirteen new components, and visible keyboard focus everywhere.

New in `@tibeb-ui/ui`:

- **Accordion** (`default` and `contained` variants, a configurable heading level) and **Collapsible**, with smooth height animations.
- **Scroll area**: thin themed scrollbars around a keyboard-focusable, nameable viewport.
- **Toggle** and **Toggle group**: pressed-state buttons, joined into one bar or spaced apart.
- **Button group**: joins buttons, inputs, selects and menu triggers into one control, horizontal or vertical, with text chips and separators.
- **Kbd**, **KbdGroup** and **KbdShortcut**: `<KbdShortcut shortcut="mod+k" />` shows ⌘K on Apple platforms and Ctrl+K elsewhere, from the same string `useKeyboardShortcut` takes.
- **Input group**: icons, text, buttons and toolbars inside an input or textarea, with one shared focus ring.
- **Native select**: the browser's own select, styled like the other fields.
- **Item**: a row for settings lists, people, files and links, with media, title, description and actions.
- **Table**: semantic table parts whose container becomes a focusable, named region only when the table overflows.

New elsewhere:

- `@tibeb-ui/overlays`: **Hover card**, for previews behind links.
- `@tibeb-ui/navigation`: **Menubar**, matching the dropdown and context menus.
- `@tibeb-ui/hooks`: `shortcutKeys()` splits a shortcut into labelled keys with spoken names; `isApplePlatform()` checks `navigator.userAgentData` first.
- `@tibeb-ui/themes`: `animate-accordion-down/up` and `animate-collapsible-down/up` utilities.

Fixes:

- Keyboard focus rings now show. With Tailwind CSS v4, `outline-none` sets `--tw-outline-style: none`, which `focus-visible:outline-2` then read, so focused buttons, links and triggers drew no outline. Every focus ring now also sets `outline-solid`.
- Dropdown, context menu and menubar submenus shrink to the space available instead of running off small screens, and shortcuts such as ⌘N keep their key order in right-to-left menus.
