# @tibeb-ui/overlays

Advanced overlays for TIBEB: popovers, drawers, confirmation dialogs and a command palette.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb-ui/overlays
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/overlays/styles.css";
```

## Usage

```tsx
import { CommandDialog, ConfirmDialog, Drawer } from "@tibeb-ui/overlays";
```

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
