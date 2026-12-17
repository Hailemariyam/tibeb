# @tibeb/dashboard

Configurable dashboard engine for TIBEB: application shells, navigation from configuration, header tools and dashboard widgets.

Part of TIBEB (ጥበብ), a React 19, TypeScript and Tailwind CSS v4 design system.

## Install

```sh
pnpm add @tibeb/dashboard
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/navigation/styles.css";
@import "@tibeb/overlays/styles.css";
@import "@tibeb/dashboard/styles.css";
```

## Usage

```tsx
import { DashboardShell } from "@tibeb/dashboard";
```

## License

[MIT](./LICENSE)
