# Aksum Atelier admin template

A complete admin application for a luxury goods house, built on the TIBEB dashboard engine and
component packages. Start from it, connect your API, and keep every screen.

```bash
# From the repository root
pnpm install
pnpm --filter @tibeb-ui/template-admin dev      # http://localhost:5173
pnpm --filter @tibeb-ui/template-admin test
pnpm --filter @tibeb-ui/template-admin build    # static files in dist/
```

## Screens

| Path                 | Screen                                                                       |
| -------------------- | ---------------------------------------------------------------------------- |
| `/`                  | Overview: today, key figures, revenue, channels, best sellers, cities        |
| `/analytics`         | Periods and custom ranges, comparisons, breakdowns, exportable report        |
| `/orders`            | Server-side table: facets, dates, bulk actions, export, CSV import           |
| `/orders/:id`        | Progress, items, customer, payment, notes, refund and cancel                 |
| `/fulfillment`       | Kanban board from paid to delivered                                          |
| `/products`          | Card and table views, stock alerts, editor drawer                            |
| `/customers`         | Segments, table and cards, editor drawer, CSV import                         |
| `/team`              | Members, roles, invitations, permissions matrix                              |
| `/settings/:section` | General, profile, security, notifications, appearance, billing, integrations |

The palette button in the header opens the customizer: color theme, light or dark, layout,
sidebar, content width, density, corners and the side panel. Choices are remembered on the
device.

## Make it yours

- **Data:** screens use only the store in `src/state/store.tsx`. Orders go through the
  `OrdersAdapter` interface in `src/api/orders.ts`; implement it over your API so paging,
  sorting and filtering run on your server. Replace the other lists in the store the same way.
- **Navigation and brand:** `src/config/dashboard.tsx` is one `createDashboard` call.
- **Look:** defaults in `src/state/settings.ts`. Every color comes from the theme, so a preset or
  your own `createTheme` restyles every screen, chart and dialog.
- **Formats:** locale, currency and time zone in `src/lib/format.ts`.
- **Sample data:** `src/data/dataset.ts` generates six months of orders from a seed, relative to
  "now". Pass `now` to `AdminApp` for repeatable screenshots and tests.

## Embedding

`AdminApp` also renders inside another page, as in the TIBEB docs:

```tsx
import { AdminApp } from "@tibeb-ui/template-admin";

<AdminApp embedded className="h-[48rem]" />;
```

Embedded, the theme applies to the admin only (its menus and dialogs included), the current page
stays in memory instead of the URL, settings are not stored and keyboard shortcuts stay with the
host page. Import `@tibeb-ui/template-admin/styles.css` in the host's Tailwind stylesheet.

## Security

Showing or hiding screens is presentation. Authorize every request on your server, and keep
secrets (payment keys, webhook signing secrets) out of the browser: the integration screens
only show where they would be configured.
