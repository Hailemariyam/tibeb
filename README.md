# TIBEB (ጥበብ)

**Universal frontend engineering and design system.** _Craftsmanship meets technology._

A modular, configurable foundation for building React applications with TypeScript and
Tailwind CSS v4: reusable components, a token-driven theme engine, dashboards, ready-made pages
and website blocks, with industry starters and a project generator to come. TIBEB is open
source under the [MIT license](LICENSE).

> Build once. Configure everywhere. Reuse intelligently.

## Status

Phases 1 (Foundation), 2 (basic component library), 3 (advanced components), 4 (design
system engine), 5 (dashboard engine) and 6 (page and block library) are complete, released as
version 0.2.0. Overlays, forms, date and time pickers with the Ethiopian
calendar, comboboxes, cascading selects, color pickers, ratings, file uploads, a rich text
editor, data tables, charts, tree views, virtualized lists, image galleries, a kanban board,
timelines and interface sounds are available. One `createTheme` call sets colors, type scale,
weights, radius, border width, elevation, density and custom modes such as sepia; every
component works right to left; and the docs include a theme builder with a live contrast
audit. `@tibeb-ui/dashboard` turns one configuration into a complete application shell: six
layouts, role-aware navigation, breadcrumbs, search, notifications, account menus, a side
panel and customizable widgets. `templates/admin` is a complete admin application built from
these packages: analytics, server-side order tables with export and CSV import, fulfillment,
products, customers, team and settings, with a live layout and theme customizer.
`@tibeb-ui/pages` adds ready-made authentication, error, website (contact, blog and article,
careers and job posting, legal) and application pages (CRUD lists with a create and edit
drawer, record detail with tabs, activity and files, analytics for any period with comparison
and export, settings in sections with security, notifications, integrations and billing,
and profiles) that connect to any backend and router
through typed callbacks, framed by `@tibeb-ui/layouts`. `@tibeb-ui/blocks` provides the sections of a website or
landing page, from the hero to pricing, team, portfolio and the closing call to action.

| Package                  | Purpose                                                                                  | Status    |
| ------------------------ | ---------------------------------------------------------------------------------------- | --------- |
| `@tibeb-ui/core`         | Shared types, component contracts, theme interfaces                                      | Available |
| `@tibeb-ui/utils`        | `cn`, locale-aware formatting (incl. Ethiopian calendar), guards                         | Available |
| `@tibeb-ui/hooks`        | Controllable state, media queries, disclosure, clipboard, scroll spy                     | Available |
| `@tibeb-ui/themes`       | Tokens, 11 presets, `createTheme`, `ThemeProvider`, contrast audit                       | Available |
| `@tibeb-ui/ui`           | Actions, form controls, overlays, layout, data display (35 components)                   | Available |
| `@tibeb-ui/navigation`   | Tabs, breadcrumbs, pagination, stepper, navigation (mega) menu, menubar                  | Available |
| `@tibeb-ui/feedback`     | Alerts, toasts with a `toast()` API, empty states                                        | Available |
| `@tibeb-ui/overlays`     | Popover, hover card, drawer, confirm dialog, command palette, context menu               | Available |
| `@tibeb-ui/forms`        | RHF + Zod forms, pickers, combobox, cascading select, color, rating, OTP                 | Available |
| `@tibeb-ui/editor`       | Rich text editor: self-hosted, themed TinyMCE that joins Field and forms                 | Available |
| `@tibeb-ui/tables`       | Data tables: server mode, facets, export, CSV import, card grid view                     | Available |
| `@tibeb-ui/charts`       | Line, area, bar, composed and donut charts with table views                              | Available |
| `@tibeb-ui/data-display` | Carousel, code block, tree view, virtualized list, image gallery, kanban, timeline       | Available |
| `@tibeb-ui/sound`        | Synthesized interface sounds with a user mute preference (opt-in)                        | Available |
| `@tibeb-ui/dashboard`    | Composable sidebar, app shells from configuration: layouts, navigation, header, widgets  | Available |
| `@tibeb-ui/layouts`      | Resizable panels; page frames: website, auth (split, centered), status                   | Available |
| `@tibeb-ui/pages`        | Ready pages on typed callbacks: auth, error, website, CRUD, analytics, settings, profile | Available |
| `@tibeb-ui/blocks`       | Website sections: hero, features, pricing, team, portfolio, FAQ, CTA                     | Available |
| `@tibeb-ui/ai`           | Chat: conversation, messages, streaming Markdown, prompt input, reasoning, tool calls    | Available |
| `templates/admin`        | Aksum Atelier admin template (`pnpm --filter @tibeb-ui/template-admin dev`)              | Available |
| `apps/docs`              | Documentation and live component gallery                                                 | Available |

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

Install the packages you need. Every package is published to npm under the `@tibeb-ui` scope
and needs React 19 and Tailwind CSS v4.

```sh
pnpm add @tibeb-ui/themes @tibeb-ui/ui
```

```css
/* styles.css */
@import "tailwindcss";
@import "@tibeb-ui/themes/tailwind.css";
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/navigation/styles.css"; /* if used */
@import "@tibeb-ui/feedback/styles.css"; /* if used */
@import "@tibeb-ui/overlays/styles.css"; /* if used */
@import "@tibeb-ui/forms/styles.css"; /* if used; needs navigation and overlays too */
```

```tsx
import { createTheme, ThemeProvider } from "@tibeb-ui/themes";
import { Button } from "@tibeb-ui/ui";

const theme = createTheme({
  preset: "neutral",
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

### With the shadcn CLI

Every example in the docs is also a [shadcn registry](https://ui.shadcn.com/docs/registry) item.
The CLI copies the example into your project, installs the TIBEB packages it uses and adds their
stylesheets to your CSS. Each theme preset is a shadcn theme too.

```sh
npx shadcn@latest add https://hailemariyam.github.io/tibeb/r/accordion-faq.json
npx shadcn@latest add https://hailemariyam.github.io/tibeb/r/theme-luxury.json
```

Add `"registries": { "@tibeb": "https://hailemariyam.github.io/tibeb/r/{name}.json" }` to
`components.json` to use short names such as `npx shadcn@latest add @tibeb/accordion-faq`.
AI assistants can read the whole documentation as Markdown from
[llms.txt](https://hailemariyam.github.io/tibeb/llms.txt).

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
packages/overlays  Popover, drawer, confirm dialog, command palette
packages/forms     Form composition and validation (React Hook Form + Zod)
packages/sound     Interface sounds (Web Audio)
packages/editor    Rich text editor (TinyMCE)
packages/tables    Data tables (TanStack Table)
packages/charts    Charts (Recharts)
packages/data-display Tree, list, gallery, kanban, timeline, stat cards
packages/dashboard Application shells from configuration
packages/layouts   Website, auth and status page frames
packages/pages     Ready-made pages on typed callbacks
packages/blocks    Website and landing page sections
templates/admin    Aksum Atelier admin template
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
- [Contributing](CONTRIBUTING.md): setup, checks, changesets and releases.

## License

[MIT](LICENSE). `@tibeb-ui/editor` builds on TinyMCE, which is licensed separately: pass
`licenseKey="gpl"` to use it under the GNU GPL v2 or later, or a commercial key from Tiny.
