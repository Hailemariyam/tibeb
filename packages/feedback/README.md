# @tibeb/feedback

Alerts, toasts and empty states for TIBEB: accessible, themeable status and notification components.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb/feedback
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/feedback/styles.css";
```

## Usage

```tsx
import { Alert, Toaster, toast } from "@tibeb/feedback";
```

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
