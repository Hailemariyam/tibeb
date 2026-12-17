# @tibeb/layouts

Page frames for TIBEB: website, authentication and status layouts that adapt to the space they are given.

Part of TIBEB (ጥበብ), a React 19, TypeScript and Tailwind CSS v4 design system.

## Install

```sh
pnpm add @tibeb/layouts
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/layouts/styles.css";
```

## Usage

```tsx
import { AuthLayout, SiteLayout } from "@tibeb/layouts";
```

## License

[MIT](./LICENSE)
