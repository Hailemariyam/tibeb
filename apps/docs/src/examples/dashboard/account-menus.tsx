import { ThemeSwitcher, UserMenu, WorkspaceSwitcher } from "@tibeb-ui/dashboard";
import { CreditCard, Keyboard, UserRound } from "lucide-react";
import { useState } from "react";

const workspaces = [
  { id: "kaleb", name: "Kaleb Lending", description: "Production · 26 branches" },
  { id: "kaleb-uat", name: "Kaleb Lending UAT", description: "Test data only" },
  { id: "abay", name: "Abay Academy", description: "Fees and payroll" },
];

export default function AccountMenus() {
  const [workspace, setWorkspace] = useState("kaleb");
  const [status, setStatus] = useState("");
  return (
    <div className="grid w-full max-w-xl gap-3">
      <div className="flex items-center gap-2 rounded-lg border bg-background p-2">
        <WorkspaceSwitcher
          workspaces={workspaces}
          value={workspace}
          onValueChange={setWorkspace}
          onCreate={() => setStatus("Opened the new workspace form.")}
          className="w-64"
        />
        <div className="ms-auto flex items-center gap-1">
          <ThemeSwitcher />
          <UserMenu
            user={{
              name: "Hana Tesfaye",
              email: "hana.tesfaye@kaleb.et",
              role: "Branch manager",
            }}
            items={[
              {
                label: "Profile",
                icon: <UserRound />,
                onSelect: () => setStatus("Opened profile."),
              },
              {
                label: "Billing",
                icon: <CreditCard />,
                onSelect: () => setStatus("Opened billing."),
              },
              {
                label: "Keyboard shortcuts",
                icon: <Keyboard />,
                shortcut: "?",
                onSelect: () => setStatus("Opened keyboard shortcuts."),
              },
            ]}
            onSignOut={() => setStatus("Signed out.")}
          />
        </div>
      </div>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {status}
      </p>
    </div>
  );
}
