import { DashboardPage, useDashboard } from "@tibeb-ui/dashboard";
import { toast } from "@tibeb-ui/feedback";
import { Form, FormErrorSummary, FormField, FormSubmit, useZodForm } from "@tibeb-ui/forms";
import { useConfirm } from "@tibeb-ui/overlays";
import { DataTable, createColumnHelper } from "@tibeb-ui/tables";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  IconButton,
  Input,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
} from "@tibeb-ui/ui";
import {
  Ban,
  Check,
  CircleCheck,
  Clock3,
  Minus,
  MoreHorizontal,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserMinus,
  UserPlus,
} from "lucide-react";
import { createContext, use, useId, useRef, type ReactNode } from "react";
import { useWatch } from "react-hook-form";
import { z } from "zod";
import { PersonAvatar, PersonCell } from "../components/people.js";
import type { TeamMember, TeamRole } from "../data/types.js";
import { count, percent, timeAgo } from "../lib/format.js";
import { useSearchParam } from "../router.js";
import { useAdminStore } from "../state/store.js";

const roles: readonly TeamRole[] = [
  "Owner",
  "Admin",
  "Manager",
  "Fulfillment",
  "Support",
  "Analyst",
];
const assignable = ["Admin", "Manager", "Fulfillment", "Support", "Analyst"] as const;

const roleDescriptions: Record<TeamRole, string> = {
  Owner: "Everything, including closing the store. There is one owner.",
  Admin: "Everything except ownership: team, billing and settings.",
  Manager: "Runs a boutique or channel: orders, refunds, products and reports.",
  Fulfillment: "Picks, packs and ships orders.",
  Support: "Answers customers and updates their orders.",
  Analyst: "Reads analytics and exports reports.",
};

const capabilities = [
  "View analytics",
  "Manage orders",
  "Issue refunds",
  "Edit products",
  "Manage team",
  "Billing",
] as const;
type Capability = (typeof capabilities)[number];

const permissions: Record<TeamRole, readonly Capability[]> = {
  Owner: capabilities,
  Admin: capabilities,
  Manager: ["View analytics", "Manage orders", "Issue refunds", "Edit products"],
  Fulfillment: ["Manage orders"],
  Support: ["Manage orders", "Issue refunds"],
  Analyst: ["View analytics"],
};

const eyebrow = "text-xs font-semibold tracking-[0.14em] text-muted-foreground uppercase";

interface TeamActions {
  me: TeamMember;
  now: Date;
  changeRole: (member: TeamMember, role: TeamRole) => void;
  toggleSuspend: (member: TeamMember) => void;
  resend: (member: TeamMember) => void;
  remove: (member: TeamMember) => void;
}

const ActionsContext = createContext<TeamActions | null>(null);

function useActions(): TeamActions {
  const actions = use(ActionsContext);
  if (!actions) throw new Error("Team cells must render inside the team page.");
  return actions;
}

function MemberCell({ member }: { member: TeamMember }) {
  const { me } = useActions();
  return (
    <PersonCell
      name={member.name}
      online={member.online && member.status === "active"}
      detail={member.email}
      action={
        <span>
          {member.name}
          {member.id === me.id ? (
            <span className="ms-1.5 text-xs font-normal text-muted-foreground">(you)</span>
          ) : null}
          <span className="sr-only">
            , {member.online && member.status === "active" ? "online now" : "offline"}
          </span>
        </span>
      }
    />
  );
}

function RoleCell({ member }: { member: TeamMember }) {
  const { me, changeRole } = useActions();
  if (member.role === "Owner" || member.id === me.id) {
    return (
      <Badge tone="primary" appearance="soft">
        {member.role}
      </Badge>
    );
  }
  return (
    <Select value={member.role} onValueChange={(role) => changeRole(member, role as TeamRole)}>
      <SelectTrigger size="sm" className="w-36" aria-label={`Role for ${member.name}`}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {assignable.map((role) => (
          <SelectItem key={role} value={role}>
            {role}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

function StatusBadge({ status }: { status: TeamMember["status"] }) {
  if (status === "active") {
    return (
      <Badge tone="success" appearance="soft" className="gap-1">
        <CircleCheck aria-hidden="true" className="size-3" />
        Active
      </Badge>
    );
  }
  if (status === "invited") {
    return (
      <Badge tone="info" appearance="soft" className="gap-1">
        <Clock3 aria-hidden="true" className="size-3" />
        Invited
      </Badge>
    );
  }
  return (
    <Badge tone="destructive" appearance="soft" className="gap-1">
      <Ban aria-hidden="true" className="size-3" />
      Suspended
    </Badge>
  );
}

function LastActiveCell({ member }: { member: TeamMember }) {
  const { now } = useActions();
  if (member.status === "invited") return <span className="text-muted-foreground">Not yet</span>;
  if (member.online && member.status === "active") return <span>Now</span>;
  return <time dateTime={member.lastActiveAt}>{timeAgo(member.lastActiveAt, now)}</time>;
}

function MemberMenu({ member }: { member: TeamMember }) {
  const { me, resend, toggleSuspend, remove } = useActions();
  if (member.role === "Owner" || member.id === me.id) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <IconButton size="sm" label={`Actions for ${member.name}`}>
          <MoreHorizontal />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-48">
        {member.status === "invited" ? (
          <DropdownMenuItem onSelect={() => resend(member)}>
            <Send aria-hidden="true" />
            Resend invitation
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem onSelect={() => toggleSuspend(member)}>
            {member.status === "suspended" ? (
              <RotateCcw aria-hidden="true" />
            ) : (
              <Ban aria-hidden="true" />
            )}
            {member.status === "suspended" ? "Reactivate" : "Suspend access"}
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={() => remove(member)}>
          <UserMinus aria-hidden="true" />
          {member.status === "invited" ? "Cancel invitation" : "Remove from team"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

const column = createColumnHelper<TeamMember>();

const columns = [
  column.accessor("name", {
    header: "Member",
    enableHiding: false,
    cell: (info) => <MemberCell member={info.row.original} />,
  }),
  column.accessor("role", {
    header: "Role",
    cell: (info) => <RoleCell member={info.row.original} />,
  }),
  column.accessor("location", { header: "Location" }),
  column.accessor("status", {
    header: "Status",
    cell: (info) => <StatusBadge status={info.getValue()} />,
  }),
  column.accessor("twoFactor", {
    header: "Two-step sign-in",
    enableGlobalFilter: false,
    cell: (info) =>
      info.getValue() ? (
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck aria-hidden="true" className="size-4 text-success" />
          On
        </span>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-warning-emphasis">
          <ShieldAlert aria-hidden="true" className="size-4" />
          Off
        </span>
      ),
    meta: { exportValue: (row: TeamMember) => (row.twoFactor ? "On" : "Off") },
  }),
  column.accessor("lastActiveAt", {
    header: "Last active",
    enableGlobalFilter: false,
    cell: (info) => <LastActiveCell member={info.row.original} />,
  }),
  column.display({
    id: "actions",
    header: () => <span className="sr-only">Actions</span>,
    enableHiding: false,
    cell: (info) => <MemberMenu member={info.row.original} />,
    meta: { title: "Actions", align: "end", className: "w-12", export: false },
  }),
];

function nameFromEmail(email: string): string {
  return email
    .split("@")[0]!
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part[0]!.toUpperCase() + part.slice(1))
    .join(" ");
}

function InviteForm({
  team,
  onInvite,
}: {
  team: readonly TeamMember[];
  onInvite: (member: { email: string; role: TeamRole; message: string }) => void;
}) {
  const schema = z.object({
    email: z
      .email("Enter an email like name@aksumatelier.example")
      .refine(
        (email) => !team.some((member) => member.email.toLowerCase() === email.toLowerCase()),
        "This person is already on the team",
      ),
    role: z.enum(assignable, "Choose a role"),
    message: z.string().trim().max(300, "Keep the message under 300 characters"),
  });
  const form = useZodForm(schema, {
    defaultValues: { email: "", role: "Support", message: "" },
  });
  const role = useWatch({ control: form.control, name: "role" });

  return (
    <Form
      form={form}
      aria-label="Invite a team member"
      className="grid gap-5"
      onSubmit={(values) => onInvite({ ...values, email: values.email.toLowerCase() })}
    >
      <FormErrorSummary />
      <FormField
        control={form.control}
        name="email"
        label="Email"
        required
        render={({ field }) => <Input type="email" autoComplete="off" {...field} />}
      />
      <FormField
        control={form.control}
        name="role"
        label="Role"
        required
        description={roleDescriptions[role]}
        render={({ field: { value, onChange, onBlur, ref, name, disabled } }) => (
          <Select value={value} onValueChange={onChange} name={name} disabled={disabled}>
            <SelectTrigger ref={ref} onBlur={onBlur}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {assignable.map((option) => (
                <SelectItem key={option} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      />
      <FormField
        control={form.control}
        name="message"
        label="Personal note"
        description="Optional. Added to the invitation email."
        render={({ field }) => (
          <Textarea rows={3} placeholder="Welcome to the atelier…" {...field} />
        )}
      />
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <FormSubmit startIcon={<Send />} loadingText="Sending…">
          Send invitation
        </FormSubmit>
      </DialogFooter>
    </Form>
  );
}

function SummaryTile({
  label,
  value,
  children,
}: {
  label: string;
  value: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="grid content-start gap-1.5 rounded-xl border bg-surface p-4 shadow-sm">
      <dt className={eyebrow}>{label}</dt>
      <dd className="font-heading text-2xl font-semibold tracking-tight tabular-nums">{value}</dd>
      {children ? <dd className="grid gap-1.5 text-xs text-muted-foreground">{children}</dd> : null}
    </div>
  );
}

function RolesMatrix({ team }: { team: readonly TeamMember[] }) {
  const titleId = useId();
  return (
    <Card>
      <CardHeader>
        <CardTitle as="h2" id={titleId} className="font-heading">
          Roles and permissions
        </CardTitle>
        <CardDescription>
          What each role can do. Your server checks every request; this table explains it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          role="region"
          aria-labelledby={titleId}
          // Scrollable regions must be focusable (WCAG 2.1.1).
          // eslint-disable-next-line jsx-a11y-x/no-noninteractive-tabindex
          tabIndex={0}
          className="overflow-x-auto rounded-lg border outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <table className="w-full text-sm">
            <caption className="sr-only">Permissions by role</caption>
            <thead className="bg-muted/50">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-2.5 text-start font-medium text-muted-foreground"
                >
                  Role
                </th>
                {capabilities.map((capability) => (
                  <th
                    key={capability}
                    scope="col"
                    className="px-3 py-2.5 text-center font-medium whitespace-nowrap text-muted-foreground"
                  >
                    {capability}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => {
                const members = team.filter((member) => member.role === role).length;
                return (
                  <tr key={role} className="border-t">
                    <th scope="row" className="px-4 py-3 text-start align-top font-normal">
                      <span className="flex items-center gap-2 font-medium">
                        {role}
                        <Badge size="sm" appearance="outline" className="tabular-nums">
                          {count(members)}
                          <span className="sr-only">{members === 1 ? " member" : " members"}</span>
                        </Badge>
                      </span>
                      <span className="block max-w-64 text-xs text-muted-foreground">
                        {roleDescriptions[role]}
                      </span>
                    </th>
                    {capabilities.map((capability) => {
                      const allowed = permissions[role].includes(capability);
                      return (
                        <td key={capability} className="px-3 py-3 text-center">
                          {allowed ? (
                            <span className="inline-grid size-6 place-items-center rounded-full bg-success-soft text-success-emphasis">
                              <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                              <span className="sr-only">Allowed</span>
                            </span>
                          ) : (
                            <span className="inline-grid size-6 place-items-center text-muted-foreground/60">
                              <Minus aria-hidden="true" className="size-3.5" />
                              <span className="sr-only">Not allowed</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

export function TeamPage() {
  const store = useAdminStore();
  const confirm = useConfirm();
  const { navigate, focusMain } = useDashboard();
  const [inviting] = useSearchParam("invite");
  const opener = useRef<HTMLElement | null>(null);
  const team = store.team;

  const active = team.filter((member) => member.status === "active");
  const online = active.filter((member) => member.online);
  const secured = active.filter((member) => member.twoFactor).length;
  const coverage = active.length > 0 ? secured / active.length : 0;
  const invited = team.filter((member) => member.status === "invited");

  const actions: TeamActions = {
    me: store.me,
    now: store.now,
    changeRole: (member, role) => {
      void (async () => {
        if (role === "Admin") {
          const confirmed = await confirm({
            title: `Make ${member.name} an admin?`,
            description:
              "Admins can manage the team, billing and every setting. Only give this role to people you trust with the whole store.",
            confirmLabel: "Make admin",
          });
          if (!confirmed) return;
        }
        store.saveMember({ ...member, role });
        toast.success(`${member.name} is now ${role === "Admin" ? "an" : "a"} ${role}`);
        store.log({
          action: `changed the role of`,
          target: `${member.name} to ${role}`,
          href: "/team",
          tone: "info",
        });
      })();
    },
    toggleSuspend: (member) => {
      void (async () => {
        const suspending = member.status !== "suspended";
        if (suspending) {
          const confirmed = await confirm({
            title: `Suspend ${member.name}?`,
            description:
              "They are signed out everywhere and can't sign in until you reactivate them.",
            confirmLabel: "Suspend access",
            tone: "destructive",
          });
          if (!confirmed) return;
        }
        store.saveMember({
          ...member,
          status: suspending ? "suspended" : "active",
          online: false,
        });
        toast.success(suspending ? `${member.name} suspended` : `${member.name} reactivated`);
        store.log({
          action: suspending ? "suspended" : "reactivated",
          target: member.name,
          href: "/team",
          tone: suspending ? "warning" : "success",
        });
      })();
    },
    resend: (member) => {
      toast.success(`Invitation sent again to ${member.email}`);
    },
    remove: (member) => {
      void (async () => {
        const invitation = member.status === "invited";
        const confirmed = await confirm({
          title: invitation
            ? `Cancel the invitation to ${member.email}?`
            : `Remove ${member.name}?`,
          description: invitation
            ? "The link in their email stops working."
            : "They lose access at once. Their past actions stay in the activity log.",
          confirmLabel: invitation ? "Cancel invitation" : "Remove from team",
          tone: "destructive",
        });
        if (!confirmed) return;
        store.removeMember(member.id);
        toast.success(invitation ? "Invitation cancelled" : `${member.name} removed`);
        store.log({
          action: invitation ? "cancelled the invitation of" : "removed",
          target: invitation ? member.email : member.name,
          href: "/team",
          tone: "destructive",
        });
      })();
    },
  };

  return (
    <DashboardPage
      title="Team"
      description="Who runs the atelier, what they can do, and how their accounts are secured."
      actions={
        <Button
          startIcon={<UserPlus />}
          onClick={(event) => {
            opener.current = event.currentTarget;
            navigate("/team?invite");
          }}
        >
          Invite member
        </Button>
      }
    >
      <ActionsContext value={actions}>
        <dl className="grid gap-3 @lg/page:grid-cols-2 @4xl/page:grid-cols-4">
          <SummaryTile label="Members" value={count(active.length)}>
            {count(team.length - active.length)} invited or suspended
          </SummaryTile>
          <SummaryTile label="Online now" value={count(online.length)}>
            <span className="flex -space-x-2" aria-hidden="true">
              {online.slice(0, 5).map((member) => (
                <PersonAvatar
                  key={member.id}
                  name={member.name}
                  className="rounded-full ring-2 ring-surface"
                />
              ))}
            </span>
            <span>{online.map((member) => member.name.split(" ")[0]).join(", ")}</span>
          </SummaryTile>
          <SummaryTile label="Two-step sign-in" value={percent(coverage, 0)}>
            <Progress
              value={coverage * 100}
              size="sm"
              tone={coverage === 1 ? "success" : "warning"}
              aria-label="Share of members with two-step sign-in"
            />
            <span>
              {count(active.length - secured)}{" "}
              {active.length - secured === 1 ? "member" : "members"} without it
            </span>
          </SummaryTile>
          <SummaryTile label="Pending invites" value={count(invited.length)}>
            {invited.length > 0
              ? invited.map((member) => member.email).join(", ")
              : "Nobody is waiting to join"}
          </SummaryTile>
        </dl>

        <DataTable
          caption="Team members"
          columns={columns}
          data={team}
          getRowId={(member) => member.id}
          getRowLabel={(member) => member.name}
          searchable
          labels={{ searchPlaceholder: "Search people, roles or places…" }}
          facets={[
            {
              columnId: "role",
              title: "Role",
              options: roles.map((role) => ({ label: role, value: role })),
            },
            {
              columnId: "status",
              title: "Status",
              options: [
                { label: "Active", value: "active" },
                { label: "Invited", value: "invited" },
                { label: "Suspended", value: "suspended" },
              ],
            },
          ]}
          exportOptions={{ filename: "aksum-team", formats: ["csv"] }}
          densityControl
          pageSizeOptions={[10, 25]}
          pageSize={25}
          locale="en-US"
        />

        <RolesMatrix team={team} />

        <Dialog
          open={inviting !== null}
          onOpenChange={(open) => {
            if (!open) navigate("/team");
          }}
        >
          <DialogContent
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              const element = opener.current;
              opener.current = null;
              if (element?.isConnected) element.focus();
              else focusMain();
            }}
          >
            <DialogHeader>
              <DialogTitle>Invite a team member</DialogTitle>
              <DialogDescription>
                They get an email to set a password and turn on two-step sign-in. Invitations expire
                after 7 days.
              </DialogDescription>
            </DialogHeader>
            {inviting !== null ? (
              <InviteForm
                team={team}
                onInvite={({ email, role, message }) => {
                  const name = nameFromEmail(email);
                  store.saveMember({
                    id: `usr-${email.replace(/[^a-z0-9]+/g, "-")}`,
                    name,
                    email,
                    role,
                    location: "Invited",
                    status: "invited",
                    online: false,
                    lastActiveAt: store.now.toISOString(),
                    twoFactor: false,
                  });
                  toast.success(`Invitation sent to ${email}`, {
                    description: message
                      ? `${role} · with your note`
                      : `${role} · expires in 7 days`,
                  });
                  store.log({ action: "invited", target: name, href: "/team", tone: "neutral" });
                  navigate("/team");
                }}
              />
            ) : null}
          </DialogContent>
        </Dialog>
      </ActionsContext>
    </DashboardPage>
  );
}
