import { CodeBlock, InlineCode } from "../components/code-block.js";
import { AccessibilityNotes, DocPage, Prose, Section } from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

const runIt = `# From the repository root
pnpm install
pnpm --filter @tibeb-ui/template-admin dev     # http://localhost:5173
pnpm --filter @tibeb-ui/template-admin build   # static files in templates/admin/dist`;

const adapter = `import type { OrdersAdapter } from "@tibeb-ui/template-admin";

// Implement the interface over your API; every orders screen works unchanged.
export const ordersApi: OrdersAdapter = {
  async list(query, signal) {
    const response = await fetch(\`/api/orders?\${toSearchParams(query)}\`, { signal });
    if (!response.ok) throw new Error("The orders service didn't respond.");
    return response.json(); // { rows: Order[], rowCount: number }
  },
  listAll: (query) => fetch(\`/api/orders/export?\${toSearchParams(query)}\`).then((r) => r.json()),
  get: (id) => fetch(\`/api/orders/\${encodeURIComponent(id)}\`).then((r) => (r.ok ? r.json() : undefined)),
  summary: (query) => fetch(\`/api/orders/summary?\${toSearchParams(query)}\`).then((r) => r.json()),
  update: (id, change) => patch(\`/api/orders/\${encodeURIComponent(id)}\`, change),
  setStatus: (ids, status) => post("/api/orders/status", { ids, status }),
  remove: (ids) => post("/api/orders/delete", { ids }),
  import: (orders) => post("/api/orders/import", { orders }).then((r) => r.imported),
};`;

const serverTable = `<DataTable
  caption="Orders"
  columns={columns}
  data={page.rows}
  getRowId={(order) => order.id}
  server={{
    rowCount: page.rowCount,
    // Called on mount and whenever people page, sort, search or filter.
    onQueryChange: (query) => load(query),
  }}
  loading={loading}
  error={error}
  onRetry={() => load(lastQuery)}
  searchable
  facets={[{ columnId: "status", title: "Status", options: statusOptions }]}
  selectable
  bulkActions={(rows, clear) => <MarkShipped orders={rows} onDone={clear} />}
  exportOptions={{ filename: "orders", fetchAll: (query) => api.listAll(query) }}
  columnOrdering
  densityControl
  maxHeight="36rem"
/>`;

export function AdminTemplatePage() {
  return (
    <DocPage
      eyebrow="Templates"
      title="Admin template"
      description="Aksum Atelier: a complete admin for a luxury goods house, built from TIBEB packages. Analytics, orders loaded page by page from an API, fulfillment, products, customers, team and settings, with a live customizer for layout, theme, density and corners. Start from it, replace the data adapters with your API, and keep every screen."
    >
      <Section
        title="Live template"
        description="Every page works: open an order, refund it, drag orders across the fulfillment board, import customers from CSV, invite a teammate or switch the layout from the palette button. Orders load with a realistic delay; use “Simulate an outage” on the Orders page to see the error and retry states."
      >
        <Example name="templates/admin" className="block p-0 sm:p-0" />
      </Section>
      <Section title="Run it">
        <Prose>
          <p>
            The template lives in <InlineCode>templates/admin</InlineCode>. It runs on its own with
            Vite, keeps the current page in the URL (<InlineCode>#/orders</InlineCode>), and
            remembers the appearance settings and light or dark mode on the device.
          </p>
        </Prose>
        <CodeBlock code={runIt} label="Running the admin template" />
      </Section>
      <Section title="What's inside">
        <PropsTable
          caption="Admin template screens"
          rows={[
            {
              name: "Overview",
              type: "/",
              description:
                "Welcome band with today's numbers and quick actions, key figures with trends, revenue against the previous period, revenue by channel and collection, best sellers, latest orders and top cities.",
            },
            {
              name: "Analytics",
              type: "/analytics",
              description:
                "Any period or custom range compared with the one before, weekday and channel breakdowns, customer mix and a sales report table with CSV and JSON export.",
            },
            {
              name: "Orders",
              type: "/orders",
              description:
                "A server-side data table: search, facets with counts, date range, sorting, paging, rows per page, column order and visibility, density, bulk status changes, export of the selection, page or every matching order, and CSV import.",
            },
            {
              name: "Order detail",
              type: "/orders/:id",
              description:
                "Progress through payment, packing, shipping and delivery, line items, customer, delivery and payment cards, notes, refund and cancel dialogs.",
            },
            {
              name: "Fulfillment",
              type: "/fulfillment",
              description:
                "A board from paid to delivered; moving a card (by mouse or keyboard) changes the order's status.",
            },
            {
              name: "Products, Customers, Team",
              type: "/products …",
              description:
                "Card and table views, filters, editors in drawers with validation, CSV import, invitations, roles and a permissions matrix.",
            },
            {
              name: "Settings",
              type: "/settings/:section",
              description:
                "General, profile, security with two-factor setup and sessions, notifications, appearance, billing with plans and invoices, and integrations.",
            },
          ]}
        />
      </Section>
      <Section
        title="Connect your API"
        description="Screens read and change data only through the store in src/state/store.tsx. Orders go through an adapter, so paging, sorting and filtering happen on your server."
      >
        <CodeBlock code={adapter} label="An orders adapter over a REST API" />
        <Prose>
          <p>
            The orders table is the <InlineCode>DataTable</InlineCode> from{" "}
            <InlineCode>@tibeb-ui/tables</InlineCode> in server mode: it turns paging, sorting,
            search and filters into one query object and leaves loading to you.
          </p>
        </Prose>
        <CodeBlock code={serverTable} label="A server-side data table" />
      </Section>
      <Section title="Make it yours">
        <Prose>
          <p>
            The navigation, brand, layout and look come from one{" "}
            <InlineCode>createDashboard</InlineCode> call in{" "}
            <InlineCode>src/config/dashboard.tsx</InlineCode>. Change the default appearance in{" "}
            <InlineCode>src/state/settings.ts</InlineCode>, the sample data in{" "}
            <InlineCode>src/data/dataset.ts</InlineCode>, and number and date formats in{" "}
            <InlineCode>src/lib/format.ts</InlineCode>. Every color comes from the theme, so a new
            preset restyles every screen, chart and dialog.
          </p>
          <p>
            Embedded in another page, as here, pass <InlineCode>embedded</InlineCode>: the theme
            applies to the admin only (its menus and dialogs included), the page stays in memory
            instead of the URL, and keyboard shortcuts stay with the host page.
          </p>
        </Prose>
      </Section>
      <AccessibilityNotes
        items={[
          "Each page has one main heading, breadcrumbs and a document title; after navigation, focus moves to the new content.",
          "Statuses pair color with an icon and text. Charts have titles, descriptions and a table view.",
          "Tables are captioned, announce sorting, filtering and exports, and keep a focusable scroll region. Row clicks are a shortcut; every row also has a link.",
          "Dialogs and drawers are titled, trap focus and return it on close. Forms show errors next to their fields and in a summary.",
          "The fulfillment board, column order and every drag interaction also work with the keyboard.",
          "Destructive actions ask for confirmation and say what will happen.",
        ]}
      />
    </DocPage>
  );
}
