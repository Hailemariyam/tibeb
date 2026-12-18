# Package conventions

Follow these when adding a package or a component. They keep every package buildable,
tree-shakeable and consistent with the rest of TIBEB.

## Adding a package

Copy the layout of `packages/ui` (React) or `packages/utils` (framework-agnostic):

```text
packages/<name>/
  package.json         name @tibeb-ui/<name>, "type": "module", exports with @tibeb-ui/source first
  tsconfig.json        extends @tibeb-ui/tsconfig/{library,react-library}.json, customConditions
  tsconfig.build.json  emits to dist/, clears customConditions, excludes tests
  vitest.config.ts     tibebVitestConfig() (jsdom) or tibebVitestConfig({ environment: "node" })
  eslint.config.js     `base` or `react` from @tibeb-ui/eslint-config
  styles.css           UI packages only: @source "./src";
  src/index.ts         explicit named exports only, no `export *`
```

Rules:

- Use `"catalog:"` for third-party versions and `"workspace:*"` for TIBEB packages.
- React and React DOM are `peerDependencies` (`^19.0.0`) plus `devDependencies` for tests.
- Import siblings with `.js` extensions: `import { cn } from "./cn.js"`.
- Run `pnpm verify:packages` after `pnpm build`; CI runs it too.
- Do not create a package before it has real content.

## Adding a component

1. **API**: extend the native element's props (`ComponentProps<"button">`). Use the shared
   contracts from `@tibeb-ui/core` (`AsChildProps`, `ControllableProps`, `Tone`, `ControlSize`).
   React 19 passes `ref` as a prop, so no `forwardRef`.
2. **Styling**: `cva` for variants, `cn` for merging, semantic utilities only (`bg-primary`,
   `text-muted-foreground`, `h-control-md`). Never use raw palette colors such as `bg-blue-600`.
   Write every class in full so Tailwind can detect it.
3. **State hooks**: add `data-slot="<name>"` on the root, and `data-*` attributes for states
   that need styling (`data-loading`, `data-disabled`).
4. **Behavior**: use Radix primitives for complex interaction (menus, dialogs, popovers).
   Support controlled and uncontrolled usage with `useControllableState`.
5. **Directives**: start files that use hooks, context or event handlers with `"use client"`.
6. **Direction**: use logical properties (`ps-4`, `ms-auto`, `start-0`, `text-start`).
7. **Motion**: respect `motion-reduce:`.
8. **Tests** (`*.test.tsx` next to the component): rendering, variants, keyboard interaction,
   ARIA attributes, controlled/uncontrolled behavior and class merging.
9. **Docs**: add live examples under `apps/docs/src/examples/<component>/`, a page under
   `apps/docs/src/pages/`, and register it in `apps/docs/src/nav.ts`.

## Definition of done

A component is done only when it works, has a typed API, is responsive and accessible, uses
theme tokens, covers its visual states, has tests, docs and a working example, and is reusable
outside its demo. A visual preview alone does not count.

## Releasing

Run `pnpm changeset` for any change that affects a published package, and describe the change
from the consumer's point of view.
