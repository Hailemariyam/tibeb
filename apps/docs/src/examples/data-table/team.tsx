import { createColumnHelper, DataTable } from "@tibeb-ui/tables";
import { Label, Switch } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

interface Officer {
  name: string;
  branch: string;
  loans: number;
  portfolio: number;
}

const officers: Officer[] = [
  { name: "Hana Girma", branch: "Bole", loans: 64, portfolio: 18_420_000 },
  { name: "Dawit Alemu", branch: "Piassa", loans: 51, portfolio: 12_975_500 },
  { name: "Meron Tesfaye", branch: "Merkato", loans: 72, portfolio: 21_110_250 },
  { name: "Yonas Bekele", branch: "Kazanchis", loans: 38, portfolio: 9_860_000 },
  { name: "Liya Mulugeta", branch: "Hawassa", loans: 45, portfolio: 11_304_800 },
];

const column = createColumnHelper<Officer>();
const columns = [
  column.accessor("name", { header: "Loan officer" }),
  column.accessor("branch", { header: "Branch" }),
  column.accessor("loans", { header: "Active loans", meta: { align: "end" } }),
  column.accessor("portfolio", {
    header: "Portfolio",
    meta: { align: "end" },
    cell: (info) =>
      formatCurrency(info.getValue(), "ETB", { locale: "en-US", notation: "compact" }),
  }),
];

export default function DataTableTeam() {
  const [loading, setLoading] = useState(false);
  const [empty, setEmpty] = useState(false);

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap gap-6">
        <div className="flex items-center gap-2">
          <Switch id="team-loading" checked={loading} onCheckedChange={setLoading} />
          <Label htmlFor="team-loading">Loading</Label>
        </div>
        <div className="flex items-center gap-2">
          <Switch id="team-empty" checked={empty} onCheckedChange={setEmpty} />
          <Label htmlFor="team-empty">No data</Label>
        </div>
      </div>
      <DataTable
        caption="Loan officers by portfolio size"
        columns={columns}
        data={empty ? [] : officers}
        getRowId={(officer) => officer.name}
        initialSorting={[{ id: "portfolio", desc: true }]}
        columnVisibility={false}
        pageSize={5}
        pageSizeOptions={[5, 10]}
        loading={loading}
        labels={{ empty: "No loan officers at this branch yet." }}
        locale="en-US"
      />
    </div>
  );
}
