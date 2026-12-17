# @tibeb/themes

Design tokens, theme presets, CSS variable generation and theme switching for TIBEB.

Part of TIBEB (ጥበብ), a React 19, TypeScript and Tailwind CSS v4 design system.

## Install

```sh
pnpm add @tibeb/themes
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
```

## Usage

```tsx
import { createTheme, ThemeProvider } from "@tibeb/themes";
```

## License

[MIT](./LICENSE)
