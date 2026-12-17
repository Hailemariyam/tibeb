# @tibeb/charts

Charts for TIBEB: line, bar, area, pie, donut and composed charts on Recharts, themed and accessible.

Part of TIBEB (ጥበብ), a React 19, TypeScript and Tailwind CSS v4 design system.

## Install

```sh
pnpm add @tibeb/charts
```

Requires React 19 (`react` and `react-dom` are peer dependencies).

## Styles

Import the styles once in your app stylesheet, in this order:

```css
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/charts/styles.css";
```

## Usage

```tsx
import { LineChart, BarChart, DonutChart } from "@tibeb/charts";
```

## License

[MIT](./LICENSE)
