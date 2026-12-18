import { KanbanBoard, type KanbanColumn } from "@tibeb-ui/data-display";
import { Badge } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

interface LoanApplication {
  id: string;
  columnId: string;
  reference: string;
  applicant: string;
  product: "SME" | "Agriculture" | "Housing" | "Personal";
  amount: number;
}

const stages: KanbanColumn[] = [
  { id: "submitted", title: "Submitted" },
  { id: "documents", title: "Document check", limit: 3 },
  { id: "review", title: "Credit review", limit: 3 },
  { id: "approved", title: "Approved" },
];

const initialApplications: LoanApplication[] = [
  {
    id: "a1",
    columnId: "submitted",
    reference: "LA-2047",
    applicant: "Abebe Kebede",
    product: "SME",
    amount: 850_000,
  },
  {
    id: "a2",
    columnId: "submitted",
    reference: "LA-2048",
    applicant: "Tigist Haile",
    product: "Housing",
    amount: 2_400_000,
  },
  {
    id: "a3",
    columnId: "submitted",
    reference: "LA-2049",
    applicant: "Kebede Farmers Union",
    product: "Agriculture",
    amount: 1_200_000,
  },
  {
    id: "a4",
    columnId: "documents",
    reference: "LA-2041",
    applicant: "Meron Tesfaye",
    product: "Personal",
    amount: 120_000,
  },
  {
    id: "a5",
    columnId: "documents",
    reference: "LA-2043",
    applicant: "Sidama Highland Coffee",
    product: "SME",
    amount: 3_150_000,
  },
  {
    id: "a6",
    columnId: "review",
    reference: "LA-2038",
    applicant: "Hana Girma",
    product: "Housing",
    amount: 1_875_000,
  },
  {
    id: "a7",
    columnId: "review",
    reference: "LA-2039",
    applicant: "Dawit Alemu",
    product: "Personal",
    amount: 95_000,
  },
  {
    id: "a8",
    columnId: "review",
    reference: "LA-2040",
    applicant: "Adama Agro Supplies",
    product: "Agriculture",
    amount: 640_000,
  },
  {
    id: "a9",
    columnId: "approved",
    reference: "LA-2036",
    applicant: "Liya Mulugeta",
    product: "SME",
    amount: 500_000,
  },
];

const productTone = {
  SME: "primary",
  Agriculture: "success",
  Housing: "info",
  Personal: "neutral",
} as const;

export default function KanbanBoardLoans() {
  const [applications, setApplications] = useState(initialApplications);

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
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-medium">{loan.reference}</p>
            <Badge tone={productTone[loan.product]} appearance="soft" size="sm">
              {loan.product}
            </Badge>
          </div>
          <p className="truncate text-muted-foreground">{loan.applicant}</p>
          <p className="font-medium tabular-nums">
            {formatCurrency(loan.amount, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}
          </p>
        </div>
      )}
    />
  );
}
