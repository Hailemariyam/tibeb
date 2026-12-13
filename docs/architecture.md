# Architecture

Decisions made in Phase 1 and the reasons for them. Change a decision by editing this file in
the same pull request as the code.

## Toolchain

| Concern         | Choice                                                 | Why                                                                                            |
| --------------- | ------------------------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Package manager | pnpm 12 workspaces + catalog                           | Strict dependency isolation; one place (`pnpm-workspace.yaml`) pins every third-party version. |
| Orchestration   | Turborepo                                              | Cached, dependency-aware `build`, `lint`, `typecheck` and `test`.                              |
| Language        | TypeScript 6.0 (strict)                                | TypeScript 7 is released, but typescript-eslint supports `<6.1`. Revisit when it supports 7.   |
| Library build   | Plain `tsc` (one output file per module)               | No bundler dependency, perfect tree-shaking, and `"use client"` directives survive per file.   |
| Styling         | Tailwind CSS v4, CSS variables                         | Runtime theming without rebuilds; consumers generate only the classes they use.                |
| Tests           | Vitest + Testing Library + jsdom                       | Fast, Vite-native, tests run against package sources.                                          |
| End-to-end      | Playwright (system Chrome) + axe-core                  | WCAG 2.2 AA scans of every docs page in both modes and all presets, overlay keyboard flows.    |
| Lint            | ESLint 10 + typescript-eslint, React Hooks, jsx-a11y-x | `eslint-plugin-jsx-a11y-x` is the eslint-community fork that supports ESLint 10.               |
| Releases        | Changesets                                             | Independent package versions and generated changelogs.                                         |

The pnpm release-age policy is respected: dependencies newer than the minimum age are pinned to
the previous release rather than excluded from the check.

## Source and build resolution

Every package exports a custom condition first:

```json
"exports": {
  ".": {
    "@tibeb/source": "./src/index.ts",
    "types": "./dist/index.d.ts",
    "import": "./dist/index.js"
  }
}
```

- **Inside the monorepo** (Vite dev server, Vitest, `tsc --noEmit`), the `@tibeb/source`
  condition resolves packages to their TypeScript sources. Editing a package hot-reloads the docs,
  and tests and type checks never need a prior build.
- **Builds** (`tsconfig.build.json`) clear `customConditions`, so `tsc` resolves sibling packages
  through `dist/*.d.ts`. Turborepo builds dependencies first (`dependsOn: ["^build"]`).
- **Consumers** never set the condition and always get `dist/`.

Source files import siblings with `.js` extensions (NodeNext resolution), so the emitted ESM runs
in Node, Vite and Next.js without a bundler rewriting specifiers.

Turborepo's `transit` task makes `lint`, `typecheck` and `test` cache keys depend on the
sources of upstream packages, so a change in `@tibeb/utils` invalidates `@tibeb/ui`'s test cache.

## CSS distribution

TIBEB does not ship a precompiled stylesheet. Instead:

1. `@tibeb/themes/tailwind.css` maps `--tb-*` variables to Tailwind theme keys
   (`bg-primary`, `h-control-md`, `p-card`, `rounded-lg`, `shadow-sm`, …).
2. Each UI package ships `styles.css` containing `@source "./src"`, which tells the consumer's
   Tailwind build to scan that package. Consumers add one `@import` per UI package.
3. Token values come from `ThemeProvider` at runtime, or from the generated
   `@tibeb/themes/tokens.css` for CSS-only usage.

Components only use semantic utilities, so switching theme, mode, radius or density changes CSS
variables and nothing else.

## Theme engine

- `createTheme(options)` merges a preset with overrides and returns a fully resolved `Theme`
  (both modes, typography, shape, density, layout). It derives readable foregrounds for any fill
  that is overridden without one, and carries brand colors into dark mode.
- `themeToCss` serializes a theme. Light values apply to the selector and `.light` descendants;
  dark values apply to `.dark`. Every value is validated so theme config cannot inject CSS or
  markup into the generated `<style>` element.
- Soft tints (`bg-primary-soft`) and emphasis text (`text-primary-emphasis`) are derived with
  `color-mix` in `tailwind.css`. Emphasis mixes the tone toward the foreground, so it keeps AA
  contrast on the tint in both modes. The mix ratios are mirrored in `src/contrast.ts`.
- `checkThemeContrast` audits every token pairing the components rely on. The preset test suite
  runs it for all ten presets in both modes; a preset that misses WCAG 2.2 AA fails CI.

## Accessibility baseline

- Lint: `jsx-a11y-x` recommended rules on every React package and app.
- Contrast: automated audit of all presets (text 4.5:1, control outlines and focus rings 3:1).
- Focus: components use `outline` with the `ring` token, which also works in forced-colors mode.
- Motion: transitions are removed and spinners slow down under `prefers-reduced-motion`.
- Direction: components use logical properties (`ps-`, `me-`, `start-`) in preparation for RTL.

## Security notes

- Theme values are validated before they reach a `<style>` element.
- `getThemeScript` serializes only JSON configuration and escapes `<`.
- Only the light/dark preference is stored in `localStorage`.
