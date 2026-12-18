# @tibeb-ui/themes

Design tokens, theme presets, CSS variable generation and theme switching for TIBEB.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb-ui/themes
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
```

## Usage

```tsx
import { createTheme, ThemeProvider } from "@tibeb-ui/themes";
```

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
