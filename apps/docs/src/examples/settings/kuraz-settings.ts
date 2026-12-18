// Sample data for the Kuraz settings examples. Kuraz is a fictional invoicing app; Abol Coffee
// Roasters is a fictional customer of it. Every save waits a moment, like a real API.
import type {
  AccountSession,
  BillingInvoice,
  BillingPlan,
  Integration,
  NotificationChannel,
  NotificationPreferences,
  NotificationTopic,
  UsageItem,
} from "@tibeb-ui/pages";
import { formatFileSize } from "@tibeb-ui/utils";

export { wait } from "../website/kuraz-content";

/** The examples' "today", so the dates in them never go stale. */
export const TODAY = new Date(2026, 11, 16, 10, 30);

const minutesAgo = (minutes: number) => new Date(TODAY.getTime() - minutes * 60_000);

export const business = {
  name: "Abol Coffee Roasters",
  tin: "0045217789",
  email: "accounts@abolcoffee.example",
  city: "Addis Ababa",
  invoicePrefix: "AB-",
};

export const cities = ["Addis Ababa", "Adama", "Bahir Dar", "Dire Dawa", "Hawassa", "Mekelle"];

export const profile = {
  name: "Selam Bekele",
  title: "Finance lead",
  email: "selam@abolcoffee.example",
  phone: "+251 911 204 412",
};

export const preferences = {
  language: "en",
  timeZone: "Africa/Addis_Ababa",
  calendar: "gregory" as "gregory" | "ethiopic",
  weekStart: "monday" as "monday" | "sunday",
};

export const languages = [
  { value: "en", label: "English" },
  { value: "am", label: "አማርኛ (Amharic)" },
  { value: "om", label: "Afaan Oromoo" },
  { value: "ti", label: "ትግርኛ (Tigrinya)" },
];

export const timeZones = [
  { value: "Africa/Addis_Ababa", label: "Addis Ababa (EAT, UTC+3)" },
  { value: "Africa/Nairobi", label: "Nairobi (EAT, UTC+3)" },
  { value: "Asia/Dubai", label: "Dubai (GST, UTC+4)" },
  { value: "Europe/London", label: "London (GMT, UTC+0)" },
];

export const sessions: AccountSession[] = [
  {
    id: "s1",
    device: "Chrome on Windows",
    kind: "desktop",
    location: "Addis Ababa, Ethiopia",
    lastActive: TODAY,
    current: true,
  },
  {
    id: "s2",
    device: "Kuraz app on Android",
    kind: "mobile",
    location: "Addis Ababa, Ethiopia",
    lastActive: minutesAgo(42),
  },
  {
    id: "s3",
    device: "Safari on iPad",
    kind: "tablet",
    location: "Adama, Ethiopia",
    lastActive: minutesAgo(60 * 26),
  },
  {
    id: "s4",
    device: "Firefox on Linux",
    kind: "desktop",
    location: "Nairobi, Kenya",
    lastActive: minutesAgo(60 * 24 * 9),
  },
];

export const channels: NotificationChannel[] = [
  { id: "email", label: "Email" },
  { id: "sms", label: "SMS" },
  { id: "push", label: "App" },
];

export const topics: NotificationTopic[] = [
  {
    id: "paid",
    label: "Invoice paid",
    description: "A customer pays all or part of an invoice.",
    group: "Payments",
  },
  {
    id: "failed",
    label: "Payment failed",
    description: "A mobile money or card payment doesn't go through.",
    group: "Payments",
  },
  {
    id: "overdue",
    label: "Invoice overdue",
    description: "The morning after an invoice's due date.",
    group: "Payments",
  },
  { id: "replied", label: "Customer replied", group: "Customers" },
  { id: "new-customer", label: "New customer added", group: "Customers" },
  {
    id: "weekly",
    label: "Weekly summary",
    description: "Monday mornings: collected, due and overdue.",
    group: "Reports",
    channels: ["email"],
  },
  { id: "statement", label: "Monthly statement", group: "Reports", channels: ["email"] },
  {
    id: "security",
    label: "Security alerts",
    description: "New sign-ins and password changes.",
    group: "Account",
    channels: ["email", "sms"],
  },
];

export const notificationDefaults: NotificationPreferences = {
  paid: ["push"],
  failed: ["email", "push"],
  overdue: ["email"],
  replied: ["email", "push"],
  "new-customer": [],
  weekly: ["email"],
  statement: ["email"],
  security: ["email", "sms"],
};

export const integrations: Integration[] = [
  {
    id: "birrly",
    name: "Birrly",
    description: "Customers pay invoices from their mobile money wallet.",
    category: "Payments",
    connected: true,
    detail: "Merchant 40 112 · Abol Coffee",
  },
  {
    id: "abay-bank",
    name: "Abay Bank",
    description: "Match bank transfers to invoices every morning.",
    category: "Payments",
    connected: false,
  },
  {
    id: "ledgerline",
    name: "Ledgerline",
    description: "Send paid invoices and fees to your accounting books.",
    category: "Accounting",
    connected: true,
    detail: "Syncing to “Abol Coffee 2026”",
  },
  {
    id: "hisab",
    name: "Hisab",
    description: "Export VAT and withholding reports for your accountant.",
    category: "Accounting",
    connected: false,
  },
  {
    id: "meseret-sms",
    name: "Meseret SMS",
    description: "Send payment reminders by SMS from your own sender name.",
    category: "Messaging",
    connected: false,
  },
  {
    id: "postline",
    name: "Postline",
    description: "Deliver invoice emails from your own domain.",
    category: "Messaging",
    connected: false,
  },
  {
    id: "tabula",
    name: "Tabula",
    description: "Keep a spreadsheet of invoices that updates itself.",
    category: "Productivity",
    connected: false,
  },
  {
    id: "chatwire",
    name: "Chatwire",
    description: "Post payments and overdue invoices to a team channel.",
    category: "Productivity",
    connected: false,
  },
];

export const plan: BillingPlan = {
  name: "Growth",
  price: "ETB 1,450",
  interval: "per month",
  status: "active",
  periodEnd: new Date(2027, 0, 5),
  features: [
    "500 invoices a month",
    "5 team members",
    "2,000 SMS reminders",
    "Mobile money and bank payments",
  ],
};

export const usage: UsageItem[] = [
  { id: "invoices", label: "Invoices sent", used: 412, limit: 500 },
  { id: "members", label: "Team members", used: 5, limit: 5 },
  { id: "sms", label: "SMS reminders", used: 1240, limit: 2000 },
  {
    id: "storage",
    label: "Attachments",
    used: 1.2 * 1024 ** 3,
    limit: 5 * 1024 ** 3,
    format: (value) => formatFileSize(value),
  },
];

export const invoices: BillingInvoice[] = [
  {
    id: "i6",
    number: "KZ-2026-0112",
    date: new Date(2026, 11, 5),
    amount: "ETB 1,450",
    status: "paid",
  },
  {
    id: "i5",
    number: "KZ-2026-0098",
    date: new Date(2026, 10, 5),
    amount: "ETB 1,450",
    status: "paid",
  },
  {
    id: "i4",
    number: "KZ-2026-0085",
    date: new Date(2026, 9, 5),
    amount: "ETB 1,450",
    status: "paid",
  },
  {
    id: "i3",
    number: "KZ-2026-0071",
    date: new Date(2026, 8, 5),
    amount: "ETB 1,450",
    status: "failed",
  },
  {
    id: "i2",
    number: "KZ-2026-0059",
    date: new Date(2026, 7, 5),
    amount: "ETB 690",
    status: "paid",
  },
  {
    id: "i1",
    number: "KZ-2026-0046",
    date: new Date(2026, 6, 5),
    amount: "ETB 690",
    status: "paid",
  },
].map((invoice) => ({
  ...invoice,
  status: invoice.status as BillingInvoice["status"],
  href: `/billing/invoices/${invoice.number.toLowerCase()}.pdf`,
}));

export const brandThemes = [
  { value: "tibeb", label: "Tibeb green", colors: ["#1f6b4f", "#d9a441", "#e8efe9"] },
  { value: "aksum", label: "Aksum bronze", colors: ["#8a5a2b", "#2f3b52", "#f2e8dc"] },
  { value: "lalibela", label: "Lalibela red", colors: ["#a63a32", "#3d5a6c", "#f5e6e3"] },
  { value: "abay", label: "Abay blue", colors: ["#1f5f99", "#e0a526", "#e4edf6"] },
];
