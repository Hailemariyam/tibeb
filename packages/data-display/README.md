# @tibeb-ui/data-display

Data display for TIBEB: stat cards and change indicators, timelines, activity feeds and a keyboard-accessible Kanban board.

Part of [TIBEB (ጥበብ)](https://github.com/Hailemariyam/tibeb), a React 19, TypeScript and Tailwind CSS v4 design system. See the [documentation and live examples](https://hailemariyam.github.io/tibeb/).

## Install

```sh
pnpm add @tibeb-ui/data-display
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/data-display/styles.css";
```

## Usage

```tsx
import { StatCard, Timeline, KanbanBoard } from "@tibeb-ui/data-display";
```

## License

[MIT](https://github.com/Hailemariyam/tibeb/blob/main/LICENSE)
