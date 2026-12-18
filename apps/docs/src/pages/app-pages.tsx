import { CodeBlock, InlineCode } from "../components/code-block.js";
import {
  AccessibilityNotes,
  DocPage,
  ImportSection,
  Prose,
  Section,
} from "../components/doc-page.js";
import { Example } from "../components/example.js";
import { PropsTable } from "../components/props-table.js";

export function CrudDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="CRUD page"
      description="A page for managing records: search, filters, sorting, paging, a table or card grid, create and edit in a drawer, delete after confirmation, bulk actions and export, with empty, loading and error states."
    >
      <ImportSection
        code={`import { CrudPage, type CrudFormConfig } from "@tibeb-ui/pages";
import { createColumnHelper } from "@tibeb-ui/tables";`}
      />
      <Section
        title="Example"
        description="Create, edit and archive customers, switch to the grid, and export. Customers with an unpaid balance can't be deleted, which shows how a refusal from your API looks; Tana Freight and the archived customers can be."
      >
        <Example name="app/customers" />
      </Section>
      <Section
        title="States"
        description="While the first page loads the list keeps its shape. A load error offers a retry. With no records at all the page invites people to create the first one, instead of showing an empty table."
      >
        <Example name="app/customers-states" />
      </Section>
      <Section title="Connecting your API">
        <Prose>
          <p>
            Each change is an async callback. Resolve when it is saved; throw an{" "}
            <InlineCode>Error</InlineCode> and its message appears in the form or the delete dialog,
            which stays open so people can try again. Confirmations are toasts, so render a{" "}
            <InlineCode>Toaster</InlineCode> once in your app.
          </p>
          <p>
            For large tables pass <InlineCode>server</InlineCode>: search, filters, sorting and
            paging become one query, and you pass back the page. Set{" "}
            <InlineCode>isEmpty</InlineCode> from your API&apos;s total, since a page of results
            can&apos;t tell an empty account from an empty search.
          </p>
        </Prose>
        <CodeBlock
          label="Customers from an API"
          code={`const schema = z.object({ name: z.string().min(2), email: z.email() });

<CrudPage
  title="Customers"
  resource={{ singular: "customer", plural: "customers" }}
  columns={columns}
  data={page.rows}
  server={{ rowCount: page.total, onQueryChange: setQuery }}
  isEmpty={page.accountTotal === 0}
  loading={isFetching}
  error={loadError?.message}
  onRetry={refetch}
  getRowId={(customer) => customer.id}
  getRowLabel={(customer) => customer.name}
  form={{
    schema,
    defaultValues: { name: "", email: "" },
    toValues: (customer) => ({ name: customer.name, email: customer.email }),
    fields: ({ form }) => (
      <>
        <FormField control={form.control} name="name" label="Name" required
          render={({ field }) => <Input {...field} />} />
        <FormField control={form.control} name="email" label="Email" required
          render={({ field }) => <Input type="email" {...field} />} />
      </>
    ),
  }}
  onCreate={(values) => api.customers.create(values)}
  onUpdate={(customer, values) => api.customers.update(customer.id, values)}
  onDelete={(customers) => api.customers.remove(customers.map((customer) => customer.id))}
/>`}
        />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="CrudPage props"
          rows={[
            {
              name: "title / description / breadcrumbs / actions",
              type: "string / ReactNode / PageCrumb[] / ReactNode",
              description: "The page header. actions sit before the create button.",
            },
            {
              name: "resource",
              type: "{ singular, plural }",
              description:
                "Names the records in buttons, dialogs and messages: “New customer”, “Delete 3 customers?”.",
            },
            {
              name: "columns / data / getRowId / getRowLabel",
              type: "ColumnDef[] / T[] / (row) => string",
              description:
                "The list, as for DataTable. getRowLabel names a record in menus and confirmations.",
            },
            {
              name: "facets / initialSorting / pageSize / server / exportOptions",
              type: "DataTable props",
              description: "Passed to the DataTable.",
            },
            {
              name: "loading / error / onRetry",
              type: "boolean / ReactNode / () => void",
              description:
                "Placeholder rows while loading; a message with a retry button on failure.",
            },
            {
              name: "renderCard",
              type: "(row, { checkbox, menu, selected }) => ReactNode",
              description:
                "Adds a card grid and a Table/Grid switch. Place the checkbox and menu in the card.",
            },
            {
              name: "form",
              type: "CrudFormConfig",
              description:
                "{ schema, defaultValues, toValues, fields, description?, size? }: the create and edit form, shown in a drawer.",
            },
            {
              name: "onCreate / onUpdate / onDelete",
              type: "async callbacks",
              description:
                "Each adds its action. Throw an Error to show its message. onCreate can return the record to name it in the confirmation.",
            },
            {
              name: "rowActions / bulkActions",
              type: "(row) => CrudRowAction[] / (rows, clear) => ReactNode",
              description:
                "More items in each row's menu, and buttons for chosen rows before Delete.",
            },
            {
              name: "isEmpty / emptyIcon / emptyActions",
              type: "boolean / ReactNode / ReactNode",
              description:
                "The empty state. Client pages work out isEmpty from data; set it for server pages.",
            },
            {
              name: "children",
              type: "ReactNode",
              description: "Content between the header and the list, such as summary figures.",
            },
            { name: "labels", type: "Partial<CrudLabels>", description: "Every string." },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The page title is the only h1; the list is a captioned table (or a list of cards) named by it.",
          "Each row's menu button is named after the record: “Actions for Selam Coffee Export”.",
          "Closing the drawer or dialog returns focus to what opened it. When that element is gone, such as after deleting its row, focus moves to the list, or to the heading when the list is empty.",
          "Form errors are listed in a summary at the top of the drawer, and a refusal from your API keeps the delete dialog open with the reason.",
        ]}
      />
    </DocPage>
  );
}

export function DetailDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Detail page"
      description="One record: a header with its status and actions, key facts, tabs for its sections, information panels, related records, activity history and attachments."
    >
      <ImportSection
        code={`import {
  ActivityFeed,
  AttachmentList,
  DetailPage,
  DetailPanel,
  RelatedList,
} from "@tibeb-ui/pages";`}
      />
      <Section
        title="Example"
        description="Copy the email or tax ID, switch tabs, load earlier activity, upload and remove files. Delete is refused because the customer owes money, which shows how errors from your API appear."
      >
        <Example name="app/customer-detail" />
      </Section>
      <Section
        title="Loading and errors"
        description="Placeholders keep the layout while the record loads, and a failed load offers a retry."
      >
        <Example name="app/detail-states" />
      </Section>
      <Section title="Building blocks">
        <Prose>
          <p>
            The sections work on their own too, in any page or panel:{" "}
            <InlineCode>DetailPanel</InlineCode> for labelled values (with copy buttons),{" "}
            <InlineCode>RelatedList</InlineCode> for linked records,{" "}
            <InlineCode>ActivityFeed</InlineCode> for history with “Show earlier activity”, and{" "}
            <InlineCode>AttachmentList</InlineCode> for files with upload and remove.
          </p>
        </Prose>
      </Section>
      <Section title="Props">
        <PropsTable
          caption="DetailPage props"
          rows={[
            {
              name: "title / breadcrumbs / status / meta / media",
              type: "string / PageCrumb[] / ReactNode",
              description:
                "The header: a status badge beside the title, a line under it, an avatar before it.",
            },
            {
              name: "actions / menuActions",
              type: "ReactNode / DetailMenuAction[]",
              description: "The main buttons, and less common actions in a “More actions” menu.",
            },
            {
              name: "onDelete / resource",
              type: "() => unknown / string",
              description:
                "Adds Delete to the menu, after confirmation. Resolve and navigate away; throw to show why not.",
            },
            {
              name: "summary",
              type: "DetailField[]",
              description: "Key facts in a strip under the header.",
            },
            {
              name: "tabs / tab / onTabChange",
              type: "DetailTab[] / string / (tab) => void",
              description: "Sections of the record. Control the tab to keep it in the URL.",
            },
            {
              name: "aside",
              type: "ReactNode",
              description:
                "A side column of panels. It stacks below the main content on narrow pages.",
            },
            {
              name: "loading / error / onRetry",
              type: "boolean / ReactNode / () => void",
              description: "Placeholders while loading; an alert with a retry button on failure.",
            },
            { name: "labels", type: "Partial<DetailLabels>", description: "Every string." },
          ]}
        />
        <PropsTable
          caption="AttachmentList props"
          rows={[
            {
              name: "files",
              type: "Attachment[]",
              description: "{ id, name, size, type?, href?, uploadedAt?, uploadedBy? }.",
            },
            {
              name: "onUpload",
              type: "(files: File[]) => unknown",
              description:
                "Adds a drop zone and an upload button. Throw to show why the upload failed.",
            },
            {
              name: "onRemove",
              type: "(file) => unknown",
              description: "Removes a file after confirmation.",
            },
            {
              name: "onOpen",
              type: "(file) => void",
              description: "Opens a file without an href, for example in a preview.",
            },
            {
              name: "accept / maxSize / maxFiles",
              type: "string / number / number",
              description: "Checked before upload, with a message for each refused file.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The tabs follow the WAI-ARIA tabs pattern: arrow keys move between them.",
          "Copy buttons are named after the value they copy and announce “Copied”.",
          "Removing a file or loading the last of the activity keeps focus in the list instead of losing it.",
          "Avatars in the activity feed are decorative; each entry names who acted.",
        ]}
      />
    </DocPage>
  );
}

export function AnalyticsDocsPage() {
  return (
    <DocPage
      eyebrow="Pages"
      title="Analytics page"
      description="A report for any period: preset and custom ranges, comparison with the previous period or last year, headline figures with their change, highlights, charts, ranked lists, report tables and export."
    >
      <ImportSection
        code={`import {
  AnalyticsPage,
  AnalyticsSection,
  BreakdownList,
  createPeriod,
  type AnalyticsPeriod,
} from "@tibeb-ui/pages";`}
      />
      <Section
        title="Example"
        description="Change the period or the comparison and the figures reload from a pretend API, while the current ones stay on screen. Export a CSV of the period, or ask for a PDF by email."
      >
        <Example name="analytics/collections" />
      </Section>
      <Section
        title="States"
        description="On the first load the figures keep their labels and show placeholders. When loading fails, the period stays available so people can try another one."
      >
        <Example name="analytics/states" />
      </Section>
      <Section title="Connecting your data">
        <Prose>
          <p>
            The page never fetches. Each period change arrives in{" "}
            <InlineCode>onPeriodChange</InlineCode> with its range and comparison; ask your API for
            both ranges (<InlineCode>comparisonRange(period)</InlineCode> gives the second) and pass
            the figures back. While a request runs, set <InlineCode>updating</InlineCode>: the
            current figures stay, marked busy, and an “Updating…” note appears beside the period.
          </p>
          <p>
            Metrics take the two figures, <InlineCode>value</InlineCode> and{" "}
            <InlineCode>previous</InlineCode>, and the page works out the change. Rates can show the
            difference in points with <InlineCode>{`change: "absolute"`}</InlineCode>. Export
            actions receive the period and can download a file, call your API or queue an email; the
            message they return is shown in a toast.
          </p>
          <p>
            Dates are local calendar days. Use <InlineCode>isoDate(date)</InlineCode> for API
            parameters, so a period never shifts a day in time zones away from UTC.
          </p>
        </Prose>
        <CodeBlock
          label="Figures from an API"
          code={`const [period, setPeriod] = useState(() => createPeriod("30d", new Date()));
const { data, isFetching } = useQuery({
  queryKey: ["collections", isoDate(period.range.from), isoDate(period.range.to), period.comparison],
  queryFn: () => api.collections(period.range, comparisonRange(period)),
  placeholderData: (previous) => previous,
});

<AnalyticsPage
  title="Collections"
  period={period}
  onPeriodChange={setPeriod}
  loading={!data}
  updating={isFetching}
  metrics={[
    { id: "collected", label: "Collected", value: data?.collected ?? null, previous: data?.before.collected },
    { id: "days", label: "Days to get paid", value: data?.days ?? null, previous: data?.before.days, goodDirection: "down" },
  ]}
  exportActions={[{ id: "csv", label: "Download CSV", onExport: (p) => api.exportCsv(p.range) }]}
>
  <AreaChart title="Collected by day" data={data?.series ?? []} … />
</AnalyticsPage>`}
        />
      </Section>
      <Section
        title="Building blocks"
        description="MetricGrid, BreakdownList and AnalyticsSummary work outside the page, for example on a dashboard. Each responds to its own width. AnalyticsSection is the titled panel they share; put report tables in it. Charts from @tibeb-ui/charts bring their own frame."
      >
        <Example name="analytics/blocks" />
      </Section>
      <Section title="Props">
        <PropsTable
          caption="AnalyticsPage props"
          rows={[
            {
              name: "title / description / breadcrumbs / actions",
              type: "ReactNode · PageCrumb[]",
              description: "The page header.",
            },
            {
              name: "period / defaultPeriod / onPeriodChange",
              type: "AnalyticsPeriod",
              description:
                "{ preset, range: { from, to }, comparison }. Defaults to the second preset (30 days) against the previous period.",
            },
            {
              name: "presets",
              type: "PeriodPreset[]",
              default: "7D, 30D, 90D, 12M",
              description: "{ value, label, ariaLabel?, range(today) }. Translate or replace them.",
            },
            {
              name: "today / minDate",
              type: "Date",
              description: "The last day presets reach, and the first day with data.",
            },
            {
              name: "comparisons",
              type: '("previous" | "year" | "none")[]',
              description: "What the period can be compared with. An empty list hides the choice.",
            },
            {
              name: "metrics",
              type: "AnalyticsMetric[]",
              description:
                "{ id, label, value, previous?, format?, change?, formatChange?, goodDirection?, trend?, icon?, footer? }.",
            },
            {
              name: "insights",
              type: "AnalyticsInsight[]",
              description: "{ id, title, detail?, tone?, href?, linkLabel? }, under the figures.",
            },
            {
              name: "exportActions",
              type: "AnalyticsExportAction[]",
              description:
                "{ id, label, icon?, onExport(period) }. One shows as a button, several as a menu.",
            },
            {
              name: "updatedAt / onRefresh",
              type: "Date · () => Promise<void>",
              description: "“Updated 5 minutes ago” and a Refresh button.",
            },
            {
              name: "loading / updating / error / onRetry",
              type: "boolean · ReactNode",
              description:
                "First load with placeholders; a later load that keeps the figures; an error with a retry.",
            },
            {
              name: "children",
              type: "ReactNode",
              description:
                "Charts, lists and tables. The page is a @container/page, so use @3xl/page:grid-cols-2 for columns.",
            },
          ]}
        />
        <PropsTable
          caption="BreakdownList props"
          rows={[
            {
              name: "items",
              type: "BreakdownItem[]",
              description: "{ label, value, previous?, href?, icon? }, largest first.",
            },
            {
              name: "format / total / showShare",
              type: "(value) => string · number · boolean",
              description: "Value format, the whole for shares (defaults to the sum), and shares.",
            },
            {
              name: "limit",
              type: "number",
              description: "Show the first items, with a “Show all” button for the rest.",
            },
            {
              name: "title / description / actions",
              type: "string · ReactNode",
              description: "The section header.",
            },
          ]}
        />
      </Section>
      <AccessibilityNotes
        items={[
          "The period line under the filters is a status message, so screen readers hear the new range and comparison after each change.",
          "Preset buttons are a radio group with full names (“Last 30 days”) for their short labels.",
          "Changes carry an arrow and a sign as well as color; rows in a breakdown read their value, share and change as text, and the bars are hidden from screen readers.",
          "While figures reload the content is marked busy and stays readable, instead of dimming text below contrast.",
          "Export results and failures are announced as toasts.",
        ]}
      />
    </DocPage>
  );
}
