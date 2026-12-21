import { toast } from "@tibeb-ui/feedback";
import { useConfirm } from "@tibeb-ui/overlays";
import { Avatar, AvatarFallback, Button, getInitials } from "@tibeb-ui/ui";
import { UserMinus } from "lucide-react";
import { useState } from "react";

const members = ["Tigist Bekele", "Dawit Haile", "Selam Tesfaye"];
const roles: Record<string, string> = {
  "Tigist Bekele": "Finance lead",
  "Dawit Haile": "Accountant",
  "Selam Tesfaye": "Payroll",
};

export default function ConfirmDialogHook() {
  const confirm = useConfirm();
  const [team, setTeam] = useState(members);

  async function remove(name: string) {
    const confirmed = await confirm({
      title: `Remove ${name} from Finance?`,
      description: "They lose access to invoices and payouts immediately.",
      confirmLabel: "Remove member",
      tone: "destructive",
      icon: <UserMinus />,
    });
    if (!confirmed) return;
    setTeam((current) => current.filter((member) => member !== name));
    toast(`${name} removed from Finance`);
  }

  return (
    <div className="grid w-full max-w-sm gap-2">
      <ul className="divide-y rounded-lg border bg-surface shadow-xs" aria-label="Finance team">
        {team.map((name) => (
          <li key={name} className="flex items-center gap-3 px-4 py-2.5">
            <Avatar size="sm">
              <AvatarFallback>{getInitials(name)}</AvatarFallback>
            </Avatar>
            <span className="grid flex-1 text-sm">
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground">{roles[name]}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => void remove(name)}>
              Remove<span className="sr-only"> {name}</span>
            </Button>
          </li>
        ))}
      </ul>
      {team.length < members.length ? (
        <Button variant="link" className="justify-self-start" onClick={() => setTeam(members)}>
          Reset example
        </Button>
      ) : null}
    </div>
  );
}
