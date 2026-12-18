# Contributing to TIBEB

Thanks for helping. This guide covers setup, the checks every change passes, and releases.

## Setup

You need Node.js 22.12 or later and pnpm (the version in `package.json` → `packageManager`).

```sh
pnpm install
pnpm docs        # the documentation site with live examples
```

## Before you open a pull request

Read `docs/architecture.md` and `docs/package-conventions.md`, then run:

```sh
pnpm check       # lint, typecheck, unit tests, build, package verification, formatting
pnpm --filter @tibeb-ui/docs build && pnpm test:e2e   # browser tests with accessibility scans
```

Every change is expected to:

- Use semantic theme tokens, never raw colors, and work in light, dark and right-to-left.
- Be usable with a keyboard and a screen reader. The e2e suite scans every docs page with axe.
- Keep all user-facing text in `labels` props with exported English defaults.
- Come with tests: unit tests next to the code, and an e2e test for anything interactive.
- Update the docs page and its examples.

## Changesets

Changes to a published package need a changeset, which becomes the changelog entry:

```sh
pnpm changeset
```

Pick the packages, the kind of change (patch, minor or major) and describe it for users.

## Releases

Merging to `main` runs the Release workflow. It opens a "Version packages" pull request from
the pending changesets; merging that pull request publishes the new versions to npm.

## License

By contributing, you agree that your contributions are licensed under the MIT License.
