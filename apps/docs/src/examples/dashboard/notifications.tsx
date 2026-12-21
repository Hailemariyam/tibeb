import { NotificationCenter, type DashboardNotification } from "@tibeb-ui/dashboard";
import { Button } from "@tibeb-ui/ui";
import { formatCurrency } from "@tibeb-ui/utils";
import { useState } from "react";

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const initialNotifications: DashboardNotification[] = [
  {
    id: "kyc",
    title: "KYC check passed for Meron Haile",
    description: "Fayda ID verified. The account can now receive transfers.",
    time: minutesAgo(3),
    tone: "success",
  },
  {
    id: "limit",
    title: "Daily transfer limit almost reached",
    description: "Merkato branch has used 92% of today's ETB 5M limit.",
    time: minutesAgo(41),
    tone: "warning",
  },
  {
    id: "maintenance",
    title: "Core banking maintenance on Saturday",
    description: "Transfers pause from 02:00 to 04:00.",
    time: minutesAgo(60 * 30),
    read: true,
  },
];

const payers = ["Abebe Kebede", "Selam Tesfaye", "Mulugeta Assefa", "Tsion Girma"];

export default function NotificationsExample() {
  const [notifications, setNotifications] = useState(initialNotifications);

  const receivePayment = () =>
    setNotifications((list) => {
      const payer = payers[list.length % payers.length] ?? "A customer";
      const amount = 2_500 * (list.length + 1);
      return [
        {
          id: `payment-${list.length}`,
          title: `${formatCurrency(amount, "ETB", { locale: "en-US" })} received from ${payer}`,
          description: "Paid with telebirr. Applied to loan KL-2041.",
          time: new Date(),
          tone: "success",
        },
        ...list,
      ];
    });

  return (
    <div className="grid w-full max-w-xl gap-3">
      <header className="flex h-14 items-center gap-3 rounded-xl border bg-background px-4 shadow-xs">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-xs text-primary-foreground">
            K
          </span>
          <span className="truncate">Kaleb Lending</span>
        </span>
        <div className="ms-auto">
          <NotificationCenter
            notifications={notifications}
            onMarkRead={(id) =>
              setNotifications((list) =>
                list.map((item) => (item.id === id ? { ...item, read: true } : item)),
              )
            }
            onMarkAllRead={() =>
              setNotifications((list) => list.map((item) => ({ ...item, read: true })))
            }
            locale="en-US"
          />
        </div>
      </header>
      <Button variant="outline" size="sm" className="justify-self-start" onClick={receivePayment}>
        Simulate a payment
      </Button>
    </div>
  );
}
