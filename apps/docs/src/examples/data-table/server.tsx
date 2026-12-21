import {
  createColumnHelper,
  CsvImportDialog,
  DataTable,
  type DataTableQuery,
} from "@tibeb-ui/tables";
import { Badge, Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { CloudOff, Upload } from "lucide-react";
import { useRef, useState } from "react";

interface Shipment {
  id: string;
  consignee: string;
  route: string;
  mode: "Road" | "Air" | "Rail";
  weight: number;
  charge: number;
}

const consignees = [
  "Selam Coffee Export",
  "Abay Textiles",
  "Hawassa Agro Processing",
  "Gondar Leather Works",
  "Mekelle Cement Traders",
  "Dire Dawa Food Complex",
];
const routes = [
  "Addis Ababa → Djibouti",
  "Addis Ababa → Hawassa",
  "Adama → Dire Dawa",
  "Bahir Dar → Gondar",
  "Addis Ababa → Mekelle",
];
const modes: Shipment["mode"][] = ["Road", "Road", "Rail", "Air"];

// 240 shipments held by a pretend server.
let database: Shipment[] = Array.from({ length: 240 }, (_, index) => ({
  id: `SHP-${String(52_001 + index)}`,
  consignee: consignees[(index * 5) % consignees.length]!,
  route: routes[(index * 3) % routes.length]!,
  mode: modes[index % modes.length]!,
  weight: 120 + ((index * 7_919) % 18_000),
  charge: 2_400 + ((index * 104_729) % 96_000),
}));

/** What a server does with the table's query: filter, sort, then cut one page. */
function query(request: Omit<DataTableQuery, "pageIndex" | "pageSize">): Shipment[] {
  const term = request.globalFilter.toLowerCase();
  const modeFilter = request.columnFilters.find((filter) => filter.id === "mode")?.value as
    string[] | undefined;
  const rows = database.filter(
    (row) =>
      (!term || `${row.id} ${row.consignee} ${row.route}`.toLowerCase().includes(term)) &&
      (!modeFilter?.length || modeFilter.includes(row.mode)),
  );
  const [sort] = request.sorting;
  if (sort) {
    const key = sort.id as keyof Shipment;
    rows.sort((a, b) => {
      const order =
        typeof a[key] === "number"
          ? (a[key] as number) - (b[key] as number)
          : String(a[key]).localeCompare(String(b[key]));
      return sort.desc ? -order : order;
    });
  }
  return rows;
}

/** Weight and charge are optional in an import; missing ones become 0. */
type ImportedShipment = Omit<Shipment, "id" | "weight" | "charge"> &
  Partial<Pick<Shipment, "weight" | "charge">>;

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const column = createColumnHelper<Shipment>();
const money = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 });
const columns = [
  column.accessor("id", {
    header: "Shipment",
    cell: (info) => <span className="font-medium">{info.getValue()}</span>,
  }),
  column.accessor("consignee", { header: "Consignee" }),
  column.accessor("route", { header: "Route" }),
  column.accessor("mode", {
    header: "Mode",
    enableGlobalFilter: false,
    cell: (info) => <Badge appearance="outline">{info.getValue()}</Badge>,
  }),
  column.accessor("weight", {
    header: "Weight (kg)",
    meta: { align: "end" },
    cell: (info) => <span className="tabular-nums">{info.getValue().toLocaleString("en-US")}</span>,
  }),
  column.accessor("charge", {
    header: "Charge",
    meta: { align: "end", exportValue: (row: Shipment) => row.charge },
    cell: (info) => <span className="tabular-nums">{money(info.getValue())}</span>,
  }),
];

export default function DataTableServer() {
  const [page, setPage] = useState<{ rows: Shipment[]; rowCount: number }>({
    rows: [],
    rowCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const failNext = useRef(false);
  const last = useRef<DataTableQuery | null>(null);
  const request = useRef(0);

  async function load(next: DataTableQuery) {
    last.current = next;
    const id = ++request.current;
    setLoading(true);
    setError(null);
    await wait(450);
    // Only the newest request may update the table.
    if (id !== request.current) return;
    if (failNext.current) {
      failNext.current = false;
      setLoading(false);
      setError("The shipments service didn't respond. Your filters are kept.");
      return;
    }
    const rows = query(next);
    const start = next.pageIndex * next.pageSize;
    setPage({ rows: rows.slice(start, start + next.pageSize), rowCount: rows.length });
    setLoading(false);
  }

  return (
    <div className="grid w-full gap-3">
      {/* Demo controls: the "server" below is a function with a half-second delay. */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-lg bg-muted/60 py-1.5 ps-3 pe-1.5 text-sm text-muted-foreground">
        <p>A pretend API holds 240 shipments and answers each query in about half a second.</p>
        <Button
          size="sm"
          variant="ghost"
          startIcon={<CloudOff />}
          onClick={() => {
            failNext.current = true;
            if (last.current) void load(last.current);
          }}
        >
          Simulate an outage
        </Button>
      </div>
      <DataTable
        caption="Shipments this month"
        columns={columns}
        data={page.rows}
        getRowId={(row) => row.id}
        getRowLabel={(row) => row.id}
        server={{ rowCount: page.rowCount, onQueryChange: (next) => void load(next) }}
        loading={loading}
        error={error}
        onRetry={() => last.current && void load(last.current)}
        searchable
        labels={{ searchPlaceholder: "Search shipments…" }}
        facets={[
          {
            columnId: "mode",
            title: "Mode",
            options: (["Road", "Rail", "Air"] as const).map((mode) => ({
              label: mode,
              value: mode,
              count: database.filter((row) => row.mode === mode).length,
            })),
          },
        ]}
        selectable
        exportOptions={{
          filename: "shipments",
          fetchAll: async (current) => {
            await wait(300);
            return query(current);
          },
        }}
        columnOrdering
        densityControl
        maxHeight="26rem"
        pageSizeOptions={[10, 25, 50]}
        toolbar={
          <Button
            size="sm"
            variant="outline"
            startIcon={<Upload />}
            onClick={() => setImporting(true)}
          >
            Import
          </Button>
        }
        locale="en-US"
      />
      <CsvImportDialog<ImportedShipment>
        open={importing}
        onOpenChange={setImporting}
        templateFilename="shipments-template"
        fields={[
          { key: "consignee", label: "Consignee", required: true, example: "Abay Textiles" },
          { key: "route", label: "Route", required: true, example: "Addis Ababa → Hawassa" },
          {
            key: "mode",
            label: "Mode",
            required: true,
            example: "Road",
            validate: (value) =>
              ["Road", "Rail", "Air"].includes(value) ? undefined : "Use Road, Rail or Air",
          },
          {
            key: "weight",
            label: "Weight (kg)",
            aliases: ["weight", "kg"],
            example: "1200",
            parse: Number,
            validate: (value) => (Number(value) > 0 ? undefined : "Enter a weight above 0"),
          },
          {
            key: "charge",
            label: "Charge",
            aliases: ["amount", "price"],
            example: "18500",
            parse: Number,
            validate: (value) => (Number(value) >= 0 ? undefined : "Enter a number"),
          },
        ]}
        onImport={async (records) => {
          await wait(400);
          database = [
            ...records.map((record, index) => ({
              ...record,
              weight: record.weight ?? 0,
              charge: record.charge ?? 0,
              id: `SHP-${String(60_001 + database.length + index)}`,
            })),
            ...database,
          ];
          if (last.current) await load(last.current);
        }}
      />
    </div>
  );
}
