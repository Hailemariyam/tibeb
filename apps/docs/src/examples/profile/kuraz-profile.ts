// Sample data for the Kuraz profile examples. Kuraz is a fictional invoicing app; the people
// and Abol Coffee Roasters are fictional too.
import type {
  ActivityItem,
  ContactMethod,
  ProfilePerson,
  ProfileStat,
  RelatedItem,
} from "@tibeb-ui/pages";

export { wait } from "../website/kuraz-content";

/** The examples' "now", so relative times never go stale. */
export const NOW = new Date(2026, 11, 17, 10, 30);

const hoursAgo = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000);

export const selam: ProfilePerson = {
  name: "Selam Bekele",
  pronouns: "she/her",
  headline: "Finance lead at Abol Coffee Roasters",
  location: "Addis Ababa, Ethiopia",
  timeZone: "Africa/Addis_Ababa",
  joinedAt: new Date(2024, 2, 4),
};

export const stats: ProfileStat[] = [
  { label: "Invoices sent this month", value: "46" },
  { label: "Collected this month", value: "ETB 412,300" },
  { label: "Customers", value: "38", href: "/customers?owner=selam" },
  { label: "Days to get paid", value: "12" },
];

export const bio =
  "I look after Abol's invoicing and collections, from the first quote to the last payment. Ask me about payment terms, VAT on exports, or why a payment hasn't arrived yet.";

export const skills = ["Collections", "VAT and withholding", "Export invoicing", "Reconciliation"];

export const contact: ContactMethod[] = [
  {
    id: "email",
    kind: "email",
    label: "Work email",
    value: "selam@abolcoffee.example",
    href: "mailto:selam@abolcoffee.example",
  },
  {
    id: "phone",
    kind: "phone",
    label: "Mobile",
    value: "+251 911 204 412",
    href: "tel:+251911204412",
  },
  { id: "chat", kind: "chat", label: "Kuraz chat", value: "@selam", href: "/chat/selam" },
  { id: "office", kind: "address", label: "Office", value: "Bole Road, Addis Ababa" },
];

export const teammates: (RelatedItem & { avatar: string })[] = [
  {
    id: "dawit",
    title: "Dawit Haile",
    description: "Managing director · Selam's manager",
    href: "/team/dawit",
    avatar: "DH",
  },
  {
    id: "hanna",
    title: "Hanna Girma",
    description: "Accounts assistant",
    href: "/team/hanna",
    avatar: "HG",
  },
  {
    id: "yonas",
    title: "Yonas Tesfaye",
    description: "Sales, export customers",
    href: "/team/yonas",
    avatar: "YT",
  },
];

export const customers: RelatedItem[] = [
  {
    id: "tomoca",
    title: "Piassa Coffee House",
    description: "3 open invoices",
    href: "/customers/piassa-coffee-house",
    meta: "ETB 64,200 due",
  },
  {
    id: "harar",
    title: "Harar Gate Hotel",
    description: "1 overdue invoice",
    href: "/customers/harar-gate-hotel",
    meta: "ETB 18,400 due",
  },
  {
    id: "rift",
    title: "Rift Valley Exports",
    description: "Paid in full",
    href: "/customers/rift-valley-exports",
    meta: "ETB 0 due",
  },
];

export const activity: ActivityItem[] = [
  {
    id: "a1",
    title: "Selam Bekele recorded a payment of ETB 18,400 from Rift Valley Exports",
    at: hoursAgo(1),
    tone: "success",
  },
  {
    id: "a2",
    title: "Selam Bekele sent invoice AB-0412 to Piassa Coffee House",
    description: "ETB 64,200, due 31 Dec",
    at: hoursAgo(5),
  },
  {
    id: "a3",
    title: "Selam Bekele sent a reminder to Harar Gate Hotel",
    description: "Invoice AB-0398 is 6 days overdue.",
    at: hoursAgo(26),
    tone: "warning",
  },
  {
    id: "a4",
    title: "Selam Bekele added Rift Valley Exports as a customer",
    at: hoursAgo(72),
  },
];

export const earlierActivity: ActivityItem[] = [
  {
    id: "a5",
    title: "Selam Bekele changed the payment terms for Piassa Coffee House to 30 days",
    at: hoursAgo(24 * 6),
  },
  {
    id: "a6",
    title: "Selam Bekele exported the November VAT report",
    at: hoursAgo(24 * 12),
  },
];
