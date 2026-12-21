import { DashboardWidget } from "@tibeb-ui/dashboard";
import { Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { Download } from "lucide-react";
import { useState } from "react";

const repayments = [
  { name: "Abebech Bekele", loan: "KL-2041", amount: 12_500 },
  { name: "Yonas Girma", loan: "KL-1987", amount: 48_000 },
  { name: "Meseret Alemu", loan: "KL-2113", amount: 5_200 },
];

function downloadCsv() {
  const rows = [
    ["Customer", "Loan", "Amount (ETB)"],
    ...repayments.map((r) => [r.name, r.loan, r.amount]),
  ];
  const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "repayments-due-today.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function WidgetStates() {
  const [status, setStatus] = useState<"error" | "loading" | "ready">("error");

  const retry = () => {
    setStatus("loading");
    window.setTimeout(() => setStatus("ready"), 1200);
  };

  return (
    <div className="grid w-full gap-4 md:grid-cols-2">
      <DashboardWidget
        title="Repayments due today"
        description="Collected through telebirr and CBE Birr."
        actions={
          <Button size="sm" variant="outline" startIcon={<Download />} onClick={downloadCsv}>
            Download CSV
          </Button>
        }
      >
        <RepaymentList />
      </DashboardWidget>
      <DashboardWidget title="Branch targets" status="loading" />
      <DashboardWidget
        title="Repayments due tomorrow"
        status={status}
        error="The core banking service didn't respond."
        onRetry={retry}
      >
        <RepaymentList />
      </DashboardWidget>
      <DashboardWidget
        title="Escalated complaints"
        status="empty"
        empty="No complaints were escalated this week."
      />
    </div>
  );
}

function RepaymentList() {
  return (
    <ul className="-my-2 divide-y">
      {repayments.map((repayment) => (
        <li key={repayment.loan} className="flex items-center justify-between gap-3 py-2 text-sm">
          <span>
            <span className="font-medium">{repayment.name}</span>
            <span className="text-muted-foreground"> · {repayment.loan}</span>
          </span>
          <span className="tabular-nums">
            {formatCurrency(repayment.amount, "ETB", { locale: "en-US" })}
          </span>
        </li>
      ))}
    </ul>
  );
}
