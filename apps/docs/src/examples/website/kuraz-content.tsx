// Sample content for the Kuraz website examples. Kuraz is a fictional invoicing company.
import { toast } from "@tibeb-ui/feedback";
import type { BlogCategory, BlogPost, JobOpening } from "@tibeb-ui/pages";
import type { LinkComponentProps } from "@tibeb-ui/ui";

/** Shows where a link would go instead of leaving the docs. */
export function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        toast.info(`Opens ${href}`);
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const tones = {
  primary: { base: "bg-primary-soft", shape: "bg-primary/30", line: "bg-primary/45" },
  accent: { base: "bg-accent-soft", shape: "bg-accent/35", line: "bg-accent/55" },
  success: { base: "bg-success-soft", shape: "bg-success/30", line: "bg-success/45" },
  warning: { base: "bg-warning-soft", shape: "bg-warning/35", line: "bg-warning/55" },
  info: { base: "bg-info-soft", shape: "bg-info/30", line: "bg-info/45" },
} as const;

/** An abstract illustration in theme colors, standing in for a photo. */
export function Cover({
  tone = "primary",
  pattern = "circles",
}: {
  tone?: keyof typeof tones;
  pattern?: "circles" | "bars" | "cards";
}) {
  const colors = tones[tone];
  return (
    <div className={`relative size-full min-h-32 overflow-hidden ${colors.base}`}>
      {pattern === "circles" ? (
        <>
          <div className={`absolute -end-10 -top-12 size-48 rounded-full ${colors.shape}`} />
          <div
            className={`absolute start-[12%] bottom-[-30%] size-40 rounded-full ${colors.shape}`}
          />
          <div className={`absolute start-[12%] top-[22%] h-3 w-1/3 rounded-full ${colors.line}`} />
          <div className={`absolute start-[12%] top-[34%] h-3 w-1/5 rounded-full ${colors.line}`} />
        </>
      ) : pattern === "bars" ? (
        <div className="absolute inset-x-[12%] bottom-0 flex h-3/4 items-end gap-[6%]">
          {[38, 55, 47, 72, 64, 90].map((height) => (
            <div
              key={height}
              className={`flex-1 rounded-t-lg ${colors.shape}`}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      ) : (
        <>
          <div className="absolute start-[10%] top-[18%] h-[64%] w-[48%] rotate-[-4deg] rounded-xl bg-surface shadow-lg" />
          <div className="absolute end-[10%] top-[26%] h-[56%] w-[38%] rotate-[5deg] rounded-xl bg-surface shadow-lg" />
          <div
            className={`absolute start-[16%] top-[30%] h-2.5 w-[28%] rounded-full ${colors.line}`}
          />
          <div
            className={`absolute start-[16%] top-[40%] h-2.5 w-[20%] rounded-full ${colors.shape}`}
          />
        </>
      )}
    </div>
  );
}

export const categories: BlogCategory[] = [
  { id: "guides", label: "Guides" },
  { id: "product", label: "Product news" },
  { id: "stories", label: "Customer stories" },
  { id: "tax", label: "Tax & VAT" },
];

const selam = { name: "Selam Bekele", role: "Product lead" };
const dawit = { name: "Dawit Haile", role: "Head of engineering" };
const hanna = { name: "Hanna Tesfaye", role: "Co-founder" };
const liya = { name: "Liya Mekonnen", role: "Customer success" };

export const featuredPost: BlogPost = {
  id: "mobile-money",
  title: "Mobile money payouts now arrive in two hours",
  href: "/blog/mobile-money-payouts",
  excerpt:
    "Customers who pay by mobile money now settle to your bank account the same working day. Here's how we got payouts from three days to two hours.",
  category: "product",
  author: dawit,
  publishedAt: "2026-12-08",
  readingTime: 7,
  cover: <Cover tone="primary" pattern="cards" />,
};

const titles: [string, string, keyof typeof tones, "circles" | "bars" | "cards", typeof selam][] = [
  ["How to send your first invoice in five minutes", "guides", "info", "cards", selam],
  ["VAT on services: what changes in 2027", "tax", "warning", "bars", hanna],
  ["How Abay Coffee cut late payments by half", "stories", "success", "bars", liya],
  ["Recurring invoices for subscriptions and retainers", "product", "primary", "circles", selam],
  ["Writing payment reminders people answer", "guides", "accent", "circles", liya],
  ["Withholding tax on invoices, explained", "tax", "warning", "cards", hanna],
  ["Tana Freight's month-end, from four days to one", "stories", "success", "circles", liya],
  ["Branch accounts and approval workflows", "product", "info", "bars", dawit],
  ["Pricing your services when costs change", "guides", "primary", "bars", hanna],
  ["Reading your cash-flow report", "guides", "info", "circles", selam],
  ["Sheba Leather sells abroad without the paperwork", "stories", "accent", "cards", liya],
  ["Receipts that satisfy the tax office", "tax", "warning", "circles", hanna],
  ["A faster invoice editor, built for phones", "product", "primary", "cards", dawit],
];

export const posts: BlogPost[] = titles.map(([title, category, tone, pattern, author], index) => {
  // Every fourth day back from 30 November 2026, as a local "YYYY-MM-DD" date.
  const date = new Date(2026, 10, 30 - index * 4);
  const day = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return {
    id: `post-${index + 1}`,
    title,
    href: `/blog/${title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/-$/, "")}`,
    excerpt:
      "Practical steps from the Kuraz team and the businesses we work with, with examples you can copy.",
    category,
    author,
    publishedAt: day,
    readingTime: 4 + (index % 6),
    cover: <Cover tone={tone} pattern={pattern} />,
  };
});

export const jobs: JobOpening[] = [
  {
    id: "senior-frontend",
    title: "Senior frontend engineer",
    href: "/careers/senior-frontend-engineer",
    department: "Engineering",
    location: "Addis Ababa",
    employmentType: "Full-time",
    workplace: "Hybrid",
    salary: "ETB 140,000–180,000 a month",
    postedAt: "2026-12-02",
  },
  {
    id: "backend-payments",
    title: "Backend engineer, payments",
    href: "/careers/backend-engineer-payments",
    department: "Engineering",
    location: "Remote, East Africa",
    employmentType: "Full-time",
    workplace: "Remote",
    postedAt: "2026-11-26",
  },
  {
    id: "mobile",
    title: "Mobile engineer (Android)",
    href: "/careers/mobile-engineer",
    department: "Engineering",
    location: "Nairobi",
    employmentType: "Full-time",
    workplace: "Hybrid",
    postedAt: "2026-11-18",
  },
  {
    id: "product-designer",
    title: "Product designer",
    href: "/careers/product-designer",
    department: "Design",
    location: "Addis Ababa",
    employmentType: "Full-time",
    workplace: "On site",
    postedAt: "2026-12-05",
  },
  {
    id: "success-amharic",
    title: "Customer success manager (Amharic)",
    href: "/careers/customer-success-manager",
    department: "Customer success",
    location: "Addis Ababa",
    employmentType: "Full-time",
    workplace: "On site",
    postedAt: "2026-11-30",
  },
  {
    id: "tax-specialist",
    title: "Tax specialist",
    href: "/careers/tax-specialist",
    department: "Customer success",
    location: "Addis Ababa",
    employmentType: "Contract",
    workplace: "Hybrid",
    postedAt: "2026-11-12",
  },
];

export function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}
