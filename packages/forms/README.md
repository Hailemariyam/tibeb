# @tibeb/forms

Forms for TIBEB: React Hook Form and Zod integration, accessible fields and multi-step forms.

Part of TIBEB (ጥበብ), a React 19, TypeScript and Tailwind CSS v4 design system.

## Install

```sh
pnpm add @tibeb/forms react-hook-form zod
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
@import "@tibeb/forms/styles.css";
```

## Usage

```tsx
import { Form, FormField, DatePicker } from "@tibeb/forms";
```

## License

[MIT](./LICENSE)
