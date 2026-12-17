# @tibeb/pages

Complete pages for TIBEB: sign-in, registration and recovery, error pages, and website pages (contact, blog, article, careers, job posting, legal), and application pages (CRUD list, record detail, activity, attachments, analytics with period comparison and export, settings with security, notifications, integrations and billing, profiles), with typed callbacks for any backend and router.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb/pages react-hook-form zod
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/navigation/styles.css";
@import "@tibeb/feedback/styles.css";
@import "@tibeb/overlays/styles.css";
@import "@tibeb/forms/styles.css";
@import "@tibeb/tables/styles.css";
@import "@tibeb/data-display/styles.css";
@import "@tibeb/pages/styles.css";
```

## Usage

```tsx
import { LoginPage, ProfilePage, SettingsPage } from "@tibeb/pages";
```

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
