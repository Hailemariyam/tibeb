import { BarChart } from "@tibeb-ui/charts";
import { StatCard } from "@tibeb-ui/data-display";
import { Calendar } from "@tibeb-ui/forms";
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  getInitials,
  Input,
  Label,
  Progress,
  RadioGroup,
  RadioGroupItem,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
} from "@tibeb-ui/ui";
import { formatCurrency, formatNumber } from "@tibeb-ui/utils";
import { Banknote } from "lucide-react";
import { useState } from "react";

// Every card is real TIBEB components with fictional data, so the showcase doubles as a test.

function RevenueCard() {
  return (
    <StatCard
      label="Revenue this month"
      icon={<Banknote />}
      value={formatCurrency(1_284_500, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}
      delta={{ value: 0.124, label: "vs last month" }}
      trend={[0.82, 0.86, 0.85, 0.93, 0.97, 1.02, 0.99, 1.08, 1.12, 1.19, 1.22, 1.28]}
      trendLabel="Monthly revenue rose over the last 12 months."
      locale="en-US"
    />
  );
}

const weeklySales = [
  { day: "Mon", coffee: 182, tea: 64 },
  { day: "Tue", coffee: 205, tea: 71 },
  { day: "Wed", coffee: 196, tea: 80 },
  { day: "Thu", coffee: 231, tea: 77 },
  { day: "Fri", coffee: 268, tea: 92 },
  { day: "Sat", coffee: 312, tea: 118 },
  { day: "Sun", coffee: 254, tea: 101 },
];

function SalesCard() {
  return (
    <BarChart
      title="Cups sold this week"
      titleAs="h3"
      description="Abol Coffee, Bole branch"
      data={weeklySales}
      index="day"
      config={{ coffee: { label: "Coffee" }, tea: { label: "Tea" } }}
      height={200}
      locale="en-US"
    />
  );
}

function CalendarCard() {
  const [date, setDate] = useState<Date | undefined>(new Date(2026, 8, 11));
  return (
    <Card className="items-center">
      <CardHeader className="w-full">
        <CardTitle>Enkutatash</CardTitle>
        <CardDescription>The Ethiopian calendar, built in.</CardDescription>
      </CardHeader>
      <CardContent lang="am">
        <Calendar
          calendar="ethiopic"
          mode="single"
          selected={date}
          onSelect={setDate}
          defaultMonth={new Date(2026, 8, 11)}
        />
      </CardContent>
    </Card>
  );
}

function CreateAccountCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Create an account</CardTitle>
        <CardDescription>Start your 14-day trial. No card needed.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="home-email">Email</Label>
          <Input id="home-email" type="email" placeholder="selam@abol.example" autoComplete="off" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="home-password">Password</Label>
          <Input id="home-password" type="password" autoComplete="new-password" />
        </div>
      </CardContent>
      <CardFooter className="flex-col gap-2">
        <Button fullWidth>Create account</Button>
        <Button fullWidth variant="outline">
          Continue with a magic link
        </Button>
      </CardFooter>
    </Card>
  );
}

const members = [
  { name: "Selam Bekele", email: "selam@abol.example", role: "owner" },
  { name: "Dawit Alemu", email: "dawit@abol.example", role: "editor" },
  { name: "Hanna Tesfaye", email: "hanna@abol.example", role: "viewer" },
];

function TeamCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Team members</CardTitle>
        <CardDescription>Invite your team to collaborate.</CardDescription>
        <CardAction>
          <Button size="sm" variant="outline">
            Invite
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4">
          {members.map((member) => (
            <li key={member.email} className="flex items-center gap-3">
              <Avatar size="sm">
                <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{member.name}</p>
                <p className="truncate text-sm text-muted-foreground">{member.email}</p>
              </div>
              <Select defaultValue={member.role}>
                <SelectTrigger size="sm" className="w-28" aria-label={`Role for ${member.name}`}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="editor">Editor</SelectItem>
                  <SelectItem value="viewer">Viewer</SelectItem>
                </SelectContent>
              </Select>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

const plans = [
  { value: "starter", title: "Starter", detail: "Up to 3 people", price: 0 },
  { value: "team", title: "Team", detail: "Up to 20 people, audit log", price: 1_900 },
  { value: "business", title: "Business", detail: "Unlimited, SSO and support", price: 4_900 },
];

function PlanCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle id="home-plan-title">Choose a plan</CardTitle>
        <CardDescription>Switch or cancel any time.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup aria-labelledby="home-plan-title" defaultValue="team" className="gap-3">
          {plans.map((plan) => (
            <label
              key={plan.value}
              htmlFor={`home-plan-${plan.value}`}
              className="flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors has-data-[state=checked]:border-primary has-data-[state=checked]:bg-muted"
            >
              <RadioGroupItem
                id={`home-plan-${plan.value}`}
                value={plan.value}
                className="mt-0.5"
              />
              <span className="grid flex-1 gap-0.5">
                <span className="flex justify-between text-sm font-medium">
                  {plan.title}
                  <span className="text-muted-foreground tabular-nums">
                    {plan.price === 0
                      ? "Free"
                      : `${formatCurrency(plan.price, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}/mo`}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">{plan.detail}</span>
              </span>
            </label>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}

const notifications = [
  { id: "home-orders", title: "New orders", detail: "Each order, as it arrives.", on: true },
  { id: "home-stock", title: "Low stock", detail: "When a product drops below 10.", on: true },
  { id: "home-digest", title: "Weekly digest", detail: "Mondays at 08:00.", on: false },
];

function NotificationsCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Notifications</CardTitle>
        <CardDescription>Choose what reaches your phone.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-4">
          {notifications.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-4">
              <div className="grid gap-0.5">
                <Label htmlFor={item.id}>{item.title}</Label>
                <p id={`${item.id}-detail`} className="text-sm text-muted-foreground">
                  {item.detail}
                </p>
              </div>
              <Switch
                id={item.id}
                defaultChecked={item.on}
                aria-describedby={`${item.id}-detail`}
              />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

function ReportIssueCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Report an issue</CardTitle>
        <CardDescription>What went wrong? We reply within a day.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="home-area">Area</Label>
          <Select defaultValue="billing">
            <SelectTrigger id="home-area">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="billing">Billing</SelectItem>
              <SelectItem value="orders">Orders</SelectItem>
              <SelectItem value="account">Account</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="home-details">Details</Label>
          <Textarea id="home-details" placeholder="Tell us what happened…" />
        </div>
      </CardContent>
      <CardFooter className="justify-end gap-2">
        <Button variant="ghost">Cancel</Button>
        <Button>Send report</Button>
      </CardFooter>
    </Card>
  );
}

const orders = [
  { id: "AB-1042", customer: "Tomoca Café", total: 18_450, status: "Paid" },
  { id: "AB-1041", customer: "Kaldi's Bole", total: 9_200, status: "Pending" },
  { id: "AB-1040", customer: "Garden of Coffee", total: 26_900, status: "Paid" },
  { id: "AB-1039", customer: "Mokarar", total: 4_750, status: "Refunded" },
] as const;

const statusTone = { Paid: "success", Pending: "warning", Refunded: "neutral" } as const;

function OrdersCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent orders</CardTitle>
        <CardDescription>
          {formatNumber(128, { locale: "en-US", maximumFractionDigits: 0 })} this month, 92% paid on
          time.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <ul className="divide-y">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{order.customer}</p>
                <p className="text-sm text-muted-foreground">{order.id}</p>
              </div>
              <Badge tone={statusTone[order.status]} appearance="soft">
                {order.status}
              </Badge>
              <span className="w-24 text-end text-sm font-medium tabular-nums">
                {formatCurrency(order.total, "ETB", { locale: "en-US", maximumFractionDigits: 0 })}
              </span>
            </li>
          ))}
        </ul>
        <div className="grid gap-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Monthly goal</span>
            <span className="font-medium tabular-nums">78%</span>
          </div>
          <Progress value={78} aria-label="Monthly sales goal" />
        </div>
      </CardContent>
    </Card>
  );
}

/** The home page showcase: a masonry of product cards. */
export function Showcase() {
  return (
    <div className="columns-1 gap-6 md:columns-2 xl:columns-3 [&>*]:mb-6 [&>*]:break-inside-avoid">
      <RevenueCard />
      <CreateAccountCard />
      <SalesCard />
      <TeamCard />
      <CalendarCard />
      <PlanCard />
      <NotificationsCard />
      <OrdersCard />
      <ReportIssueCard />
    </div>
  );
}
