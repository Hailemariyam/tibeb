import { KanbanBoard, type KanbanColumn } from "@tibeb-ui/data-display";
import { Avatar, AvatarFallback, Badge, Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { Clock, Plus } from "lucide-react";
import { useState } from "react";

type Product = "SME" | "Agriculture" | "Housing" | "Personal";

interface LoanApplication {
  id: string;
  columnId: string;
  reference: string;
  applicant: string;
  product: Product;
  amount: number;
  /** Initials of the loan officer handling it. */
  officer: string;
  /** Days in the current stage. */
  days: number;
}

const stages: KanbanColumn[] = [
  { id: "submitted", title: "Submitted" },
  { id: "documents", title: "Document check", limit: 3 },
  { id: "review", title: "Credit review", limit: 3 },
  { id: "approved", title: "Approved" },
];

const rows: Array<[string, string, string, Product, number, string, number]> = [
  ["submitted", "LA-2047", "Abebe Kebede", "SME", 850_000, "HG", 1],
  ["submitted", "LA-2048", "Tigist Haile", "Housing", 2_400_000, "DA", 2],
  ["submitted", "LA-2049", "Kebede Farmers Union", "Agriculture", 1_200_000, "MT", 4],
  ["documents", "LA-2041", "Meron Tesfaye", "Personal", 120_000, "HG", 3],
  ["documents", "LA-2043", "Sidama Highland Coffee", "SME", 3_150_000, "YB", 6],
  ["review", "LA-2038", "Hana Girma", "Housing", 1_875_000, "DA", 2],
  ["review", "LA-2039", "Dawit Alemu", "Personal", 95_000, "MT", 5],
  ["review", "LA-2040", "Adama Agro Supplies", "Agriculture", 640_000, "YB", 8],
  ["approved", "LA-2036", "Liya Mulugeta", "SME", 500_000, "HG", 1],
];
const initialApplications: LoanApplication[] = rows.map(
  ([columnId, reference, applicant, product, amount, officer, days], index) => ({
    id: `a${index + 1}`,
    ...{ columnId, reference, applicant, product, amount, officer, days },
  }),
);

const productTone = {
  SME: "primary",
  Agriculture: "success",
  Housing: "info",
  Personal: "neutral",
} as const;
const birr = (value: number) =>
  formatCurrency(value, "ETB", { locale: "en-US", maximumFractionDigits: 0 });

export default function KanbanBoardLoans() {
  const [applications, setApplications] = useState(initialApplications);

  // New cards land at the bottom of the column, as a draft for the officer to fill in.
  const add = (columnId: string) =>
    setApplications((current) => [
      ...current,
      {
        id: `a${current.length + 1}`,
        columnId,
        reference: `LA-${2050 + current.length}`,
        applicant: "New applicant",
        product: "Personal",
        amount: 0,
        officer: "HG",
        days: 0,
      },
    ]);

  return (
    <KanbanBoard
      className="w-full"
      label="Loan applications"
      columns={stages}
      items={applications}
      onItemsChange={setApplications}
      getItemLabel={(loan) => loan.reference}
      locale="en-US"
      renderItem={(loan) => (
        <div className="grid gap-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground tabular-nums">{loan.reference}</p>
            <Badge tone={productTone[loan.product]} appearance="soft" size="sm">
              {loan.product}
            </Badge>
          </div>
          <div className="grid gap-0.5">
            <p className="truncate font-medium">{loan.applicant}</p>
            <p className="text-muted-foreground tabular-nums">{birr(loan.amount)}</p>
          </div>
          <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock aria-hidden="true" className="size-3.5" />
              {loan.days === 0
                ? "New today"
                : `${loan.days} ${loan.days === 1 ? "day" : "days"} in stage`}
            </span>
            <Avatar size="xs" role="img" aria-label={`Loan officer ${loan.officer}`}>
              <AvatarFallback>{loan.officer}</AvatarFallback>
            </Avatar>
          </div>
        </div>
      )}
      renderColumnFooter={(column) => (
        <Button
          variant="ghost"
          size="sm"
          startIcon={<Plus />}
          className="justify-start text-muted-foreground"
          onClick={() => add(column.id)}
        >
          Add application
        </Button>
      )}
    />
  );
}
