import { TreeView, type TreeNode } from "@tibeb-ui/data-display";
import { useState } from "react";

const permissions: TreeNode[] = [
  {
    id: "accounts",
    label: "Accounts",
    children: [
      { id: "accounts.view", label: "View balances" },
      { id: "accounts.open", label: "Open accounts" },
      { id: "accounts.close", label: "Close accounts" },
    ],
  },
  {
    id: "loans",
    label: "Loans",
    children: [
      { id: "loans.view", label: "View applications" },
      {
        id: "loans.decide",
        label: "Decide",
        children: [
          { id: "loans.approve-small", label: "Approve up to ETB 500,000" },
          { id: "loans.approve-large", label: "Approve above ETB 500,000" },
          { id: "loans.reject", label: "Reject applications" },
        ],
      },
    ],
  },
  {
    id: "admin",
    label: "Administration",
    children: [
      { id: "admin.users", label: "Manage users" },
      { id: "admin.audit", label: "Export audit log", disabled: true },
    ],
  },
];

export default function TreeViewPermissions() {
  const [granted, setGranted] = useState<string[]>([
    "accounts.view",
    "loans.view",
    "loans.approve-small",
  ]);

  return (
    <div className="grid w-full max-w-md gap-2">
      <p id="role-permissions" className="text-sm font-medium">
        Permissions for the Loan officer role
      </p>
      <div className="rounded-lg border p-2">
        <TreeView
          aria-labelledby="role-permissions"
          nodes={permissions}
          selectionMode="multiple"
          selectedIds={granted}
          onSelectedIdsChange={setGranted}
          defaultExpandedIds={["accounts", "loans", "loans.decide", "admin"]}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {granted.length} permissions granted. Exporting the audit log needs a compliance role.
      </p>
    </div>
  );
}
