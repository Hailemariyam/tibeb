import { TreeView, type TreeNode } from "@tibeb-ui/data-display";
import { FileSpreadsheet, FileText, Folder, Image } from "lucide-react";
import { useState } from "react";

const folder = <Folder />;
const doc = <FileText />;
const sheet = <FileSpreadsheet />;

const documents: TreeNode[] = [
  {
    id: "loans",
    label: "Loan files",
    icon: folder,
    children: [
      {
        id: "la-2047",
        label: "LA-2047 Abebe Kebede Trading",
        icon: folder,
        children: [
          { id: "la-2047-application", label: "Application.pdf", icon: doc, description: "312 KB" },
          {
            id: "la-2047-statements",
            label: "Audited statements 2017.xlsx",
            icon: sheet,
            description: "1.4 MB",
          },
          {
            id: "la-2047-collateral",
            label: "Vehicle valuation.jpg",
            icon: <Image />,
            description: "2.1 MB",
          },
        ],
      },
      {
        id: "la-2051",
        label: "LA-2051 Hana Girma Bakery",
        icon: folder,
        children: [
          { id: "la-2051-application", label: "Application.pdf", icon: doc, description: "288 KB" },
        ],
      },
    ],
  },
  {
    id: "policies",
    label: "Policies",
    icon: folder,
    children: [
      {
        id: "credit-policy",
        label: "Credit policy 2018 E.C.pdf",
        icon: doc,
        description: "860 KB",
      },
      { id: "kyc", label: "Know your customer.pdf", icon: doc, description: "540 KB" },
    ],
  },
  { id: "archive", label: "Archive (2010–2015 E.C.)", icon: folder, hasChildren: true },
  { id: "readme", label: "Read me first.txt", icon: doc, description: "4 KB" },
];

// Stands in for a request to the document service.
function loadArchive(node: TreeNode): Promise<TreeNode[]> {
  return new Promise((resolve) => {
    window.setTimeout(
      () =>
        resolve(
          ["2015", "2014", "2013", "2012", "2011", "2010"].map((year) => ({
            id: `${node.id}-${year}`,
            label: `${year} E.C.`,
            icon: folder,
            description: "Read only",
          })),
        ),
      700,
    );
  });
}

export default function TreeViewDocuments() {
  const [selected, setSelected] = useState<string[]>(["la-2047-application"]);
  const [opened, setOpened] = useState<string>();

  return (
    <div className="grid w-full gap-3 sm:grid-cols-[minmax(0,22rem)_1fr]">
      <div className="rounded-lg border p-2">
        <TreeView
          aria-label="Branch documents"
          nodes={documents}
          defaultExpandedIds={["loans", "la-2047"]}
          selectedIds={selected}
          onSelectedIdsChange={setSelected}
          onAction={(node) => setOpened(node.label)}
          loadChildren={loadArchive}
        />
      </div>
      <div className="grid content-start gap-1 rounded-lg border border-dashed p-4 text-sm">
        <span className="font-medium">Selected</span>
        <span className="text-muted-foreground">{selected.join(", ") || "Nothing"}</span>
        <span className="mt-2 font-medium">Opened</span>
        <span role="status" className="text-muted-foreground">
          {opened ?? "Press Enter or double-click a file."}
        </span>
      </div>
    </div>
  );
}
