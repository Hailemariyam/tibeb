# TIBEB (ጥበብ)

**Universal frontend engineering and design system.** _Craftsmanship meets technology._

A modular, configurable foundation for building React applications with TypeScript and
Tailwind CSS v4: reusable components, a token-driven theme engine and, over the coming phases,
dashboards, page templates, industry starters and a project generator.

> Build once. Configure everywhere. Reuse intelligently.

## Status

Phases 1 (Foundation) and 2 (basic component library) are complete. Phase 3 (advanced
components) is next.

| Package             | Purpose                                                                  | Status    |
| ------------------- | ------------------------------------------------------------------------ | --------- |
| `@tibeb/core`       | Shared types, component contracts, theme interfaces                      | Available |
| `@tibeb/utils`      | `cn`, locale-aware formatting (incl. Ethiopian calendar), guards         | Available |
| `@tibeb/hooks`      | Controllable state, media queries, disclosure, clipboard, strict context | Available |
| `@tibeb/themes`     | Tokens, 10 presets, `createTheme`, `ThemeProvider`, contrast audit       | Available |
| `@tibeb/ui`         | Actions, form controls, overlays, data display (23 components)           | Available |
| `@tibeb/navigation` | Tabs, breadcrumbs, pagination                                            | Available |
| `@tibeb/feedback`   | Alerts, toasts with a `toast()` API                                      | Available |
| `apps/docs`         | Documentation and live component gallery                                 | Available |

See [docs/roadmap.md](docs/roadmap.md) for the full plan.

## Quick start

Requirements: Node.js 22.12+ and pnpm 12.

```bash
pnpm install
pnpm docs        # documentation site at http://localhost:5173
pnpm check       # lint, typecheck, test, build, verify packages, check formatting
```

| Command                | What it does                                                  |
| ---------------------- | ------------------------------------------------------------- |
| `pnpm build`           | Build every package (`tsc` → ESM + declarations) and the docs |
| `pnpm test`            | Unit and component tests (Vitest + Testing Library)           |
| `pnpm test:e2e`        | Builds the docs, then runs Playwright + axe WCAG checks       |
| `pnpm lint`            | ESLint, including React Hooks and JSX accessibility rules     |
| `pnpm typecheck`       | Strict TypeScript across the workspace                        |
| `pnpm verify:packages` | Check built packages resolve and import like a consumer would |
| `pnpm changeset`       | Record a change for the next release                          |

## Using TIBEB in an app

```css
/* styles.css */
@import "tailwindcss";
@import "@tibeb/themes/tailwind.css";
@import "@tibeb/ui/styles.css";
@import "@tibeb/navigation/styles.css"; /* if used */
@import "@tibeb/feedback/styles.css"; /* if used */
```

```tsx
import { createTheme, ThemeProvider } from "@tibeb/themes";
import { Button } from "@tibeb/ui";

const theme = createTheme({
  preset: "modern-saas",
  appearance: { radius: "medium", density: "comfortable" },
  colors: { primary: "#2563EB" },
});

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <Button>Get started</Button>
    </ThemeProvider>
  );
}
```

The docs site covers Vite and Next.js setup, flash-free dark mode and CSS-only usage.

## Repository layout

```text
apps/docs          Documentation site (Vite + React) and end-to-end tests
packages/core      Types and contracts
packages/utils     Framework-agnostic helpers
packages/hooks     React hooks
packages/themes    Design tokens and theme engine
packages/ui        Foundational components
packages/navigation Tabs, breadcrumbs, pagination
packages/feedback  Alerts and toasts
tooling/typescript Shared tsconfig presets
tooling/eslint     Shared ESLint flat configs
tooling/testing    Shared Vitest preset and DOM setup
scripts/           Repository scripts (package verification)
docs/              Architecture decisions, conventions, roadmap
```

## Further reading

- [Architecture](docs/architecture.md): how packages build, resolve and ship CSS.
- [Package conventions](docs/package-conventions.md): checklist for new packages and components.
- [Roadmap](docs/roadmap.md): phases and what is next.
