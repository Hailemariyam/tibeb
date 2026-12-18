import {
  CtaSection,
  FaqSection,
  FeatureHighlight,
  FeatureSection,
  HeroBadge,
  HeroSection,
  LogoCloud,
  NewsletterForm,
  PlanComparison,
  PricingSection,
  StatsSection,
  TestimonialSection,
  type PricingPlan,
} from "@tibeb-ui/blocks";
import { toast } from "@tibeb-ui/feedback";
import { SiteFooter, SiteHeader, SiteLayout } from "@tibeb-ui/layouts";
import { Badge, Button, Link, LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import {
  ArrowRight,
  Banknote,
  BellRing,
  Calculator,
  CircleCheck,
  FileSpreadsheet,
  Lamp,
  Mail,
  MessagesSquare,
  ReceiptText,
  Rss,
  Smartphone,
  Users,
} from "lucide-react";

// In your app this is your router's link. Here, section links scroll and page links say where
// they would go, so the preview never leaves the docs.
function PreviewLink({ href, onClick, children, ...props }: LinkComponentProps) {
  return (
    <a
      href={href}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        if (href.startsWith("#")) {
          // The docs use the URL hash for routing, so in-page links scroll and move focus
          // themselves: the next Tab continues from the section, as with a native # link.
          const target = document.getElementById(href.slice(1));
          if (!target) return;
          if (!target.hasAttribute("tabindex")) target.tabIndex = -1;
          target.focus({ preventScroll: true });
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        } else {
          toast.info(`Opens ${href}`);
        }
      }}
      {...props}
    >
      {children}
    </a>
  );
}

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    description: "For freelancers sending their first invoices.",
    prices: { monthly: 0, yearly: 0 },
    priceNote: "Free forever",
    features: [
      "5 invoices a month",
      "Bank transfer payments",
      "Receipts by email",
      { label: "Automatic reminders", included: false },
      { label: "Mobile money", included: false },
    ],
    action: { label: "Start free", href: "/signup" },
  },
  {
    id: "growth",
    name: "Growth",
    description: "For shops and agencies that invoice every week.",
    prices: { monthly: 1450, yearly: 1160 },
    priceNote: "Up to 3 team members",
    highlighted: true,
    badge: "Most popular",
    featuresTitle: "Everything in Starter, plus:",
    features: [
      "Unlimited invoices",
      "Automatic reminders",
      "Mobile money and card payments",
      "Recurring invoices",
      "VAT-ready reports",
    ],
    action: { label: "Start 14-day trial", href: "/signup?plan=growth" },
  },
  {
    id: "business",
    name: "Business",
    description: "For finance teams with approvals and many branches.",
    prices: { monthly: null, yearly: null },
    customPrice: "Let's talk",
    priceNote: "Volume pricing from 10 members",
    featuresTitle: "Everything in Growth, plus:",
    features: ["Approval workflows", "Branch accounts", "Bank reconciliation API", "Named support"],
    action: {
      label: "Talk to sales",
      onSelect: (plan) => toast.info(`Opens the ${plan.name} contact form`),
    },
  },
];

export default function SaasLandingPage() {
  return (
    <LinkProvider linkComponent={PreviewLink}>
      <SiteLayout
        landmark={false}
        className="min-h-0 overflow-hidden rounded-lg border"
        header={
          <SiteHeader
            landmark={false}
            sticky={false}
            brand={<Brand />}
            links={[
              { label: "Features", href: "#features" },
              { label: "Customers", href: "#customers" },
              { label: "Pricing", href: "#pricing" },
              { label: "FAQ", href: "#faq" },
            ]}
            actions={
              <>
                <Button asChild variant="ghost">
                  <Link unstyled href="/login">
                    Sign in
                  </Link>
                </Button>
                <Button asChild>
                  <Link unstyled href="/signup">
                    Start free
                  </Link>
                </Button>
              </>
            }
          />
        }
        footer={<Footer />}
      >
        <HeroSection
          variant="split"
          eyebrow={<HeroBadge label="New">Mobile money payouts in 2 hours</HeroBadge>}
          title="Send the invoice today. Get paid this week."
          description="Kuraz turns invoices into payments: customers pay by bank transfer, mobile money or card, and polite reminders go out for you."
          actions={
            <>
              <Button asChild size="lg" startIcon={<ArrowRight className="rtl:rotate-180" />}>
                <Link unstyled href="/signup">
                  Start free
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link unstyled href="/demo">
                  Book a demo
                </Link>
              </Button>
            </>
          }
          footnote="Free for your first 5 invoices a month · No card required"
          media={<ProductPreview />}
        />
        <LogoCloud
          title="Trusted by 2,400 businesses across Ethiopia"
          logos={[
            { name: "Abay Coffee" },
            { name: "Lalibela Tours" },
            { name: "Sheba Leather" },
            { name: "Entoto Labs" },
            { name: "Tana Freight" },
          ]}
        />
        <FeatureSection
          id="features"
          className="scroll-mt-4"
          tone="muted"
          variant="cards"
          eyebrow="Features"
          title="Everything between “sent” and “paid”"
          description="Built with Ethiopian businesses for the way they actually get paid."
          features={[
            {
              icon: <ReceiptText />,
              title: "Invoices in birr or dollars",
              description: "Your logo, your TIN and 15% VAT worked out on every line.",
              href: "/features/invoices",
            },
            {
              icon: <BellRing />,
              title: "Reminders that sound like you",
              description: "A friendly nudge before the due date, a firmer one after it.",
            },
            {
              icon: <Smartphone />,
              title: "Pay by phone",
              description: "Customers pay from the invoice by mobile money, card or transfer.",
            },
            {
              icon: <Banknote />,
              title: "Payouts in 2 hours",
              description: "Money reaches your bank account the same working day.",
            },
            {
              icon: <Calculator />,
              title: "VAT-ready reports",
              description: "Monthly sales and VAT summaries your accountant can file from.",
            },
            {
              icon: <Users />,
              title: "Room for the team",
              description: "Roles for sales, finance and owners, with an audit log.",
            },
          ]}
        />
        <FeatureHighlight
          eyebrow="Reconciliation"
          title="Match payments to invoices in minutes, not days"
          description="Kuraz reads your bank and mobile money statements and pairs every payment with its invoice, even when the amount is short."
          points={[
            "Matches by amount, reference and customer name",
            "Flags partial and duplicate payments for review",
            "Exports straight to your accounting software",
          ]}
          mediaPosition="start"
          media={<ReconciliationPreview />}
        />
        <StatsSection
          tone="primary"
          title="Businesses get paid faster on Kuraz"
          stats={[
            {
              value: "11 days",
              label: "Sooner, on average",
              description: "Than before using Kuraz",
            },
            {
              value: "ETB 1.8B",
              label: "Invoiced in 2026",
              description: "Across 2,400 businesses",
            },
            { value: "94%", label: "Paid on time", description: "With automatic reminders on" },
            { value: "2 h", label: "Typical payout", description: "On working days" },
          ]}
        />
        <TestimonialSection
          id="customers"
          className="scroll-mt-4"
          variant="featured"
          eyebrow="Customers"
          title="Owners sleep better on the 30th"
          testimonials={[
            {
              quote:
                "We used to spend the last week of every month calling customers. Now the reminders do it, and we spend that week roasting coffee.",
              name: "Hanna Tesfaye",
              title: "Owner, Sidama Roast House",
              rating: 5,
            },
            {
              quote: "Our tour deposits arrive by mobile money before the guests land.",
              name: "Yonas Girma",
              title: "Operations, Lalibela Tours",
              rating: 5,
            },
            {
              quote: "Month-end VAT used to take two days. It takes an hour now.",
              name: "Meron Alemu",
              title: "Accountant, Sheba Leather",
              rating: 5,
            },
            {
              quote: "Reconciliation found ETB 240,000 in payments we had missed.",
              name: "Dawit Haile",
              title: "Finance lead, Tana Freight",
              rating: 4,
            },
          ]}
        />
        <PricingSection
          id="pricing"
          className="scroll-mt-4"
          tone="muted"
          eyebrow="Pricing"
          title="Start free. Upgrade when it pays for itself."
          description="Every plan includes unlimited customers and free payouts to Ethiopian banks."
          currency="ETB"
          locale="en-US"
          periods={[
            { id: "monthly", label: "Monthly", suffix: "/ month" },
            { id: "yearly", label: "Yearly", suffix: "/ month, billed yearly", note: "Save 20%" },
          ]}
          defaultPeriod="yearly"
          plans={plans}
          footer={
            <>
              Prices exclude 15% VAT. <Link href="#compare">Compare every feature</Link>
            </>
          }
        />
        <PlanComparison
          id="compare"
          className="scroll-mt-4"
          title="Compare plans"
          plans={[
            { id: "starter", name: "Starter" },
            { id: "growth", name: "Growth", highlighted: true },
            { id: "business", name: "Business" },
          ]}
          groups={[
            {
              title: "Invoicing",
              rows: [
                {
                  feature: "Invoices a month",
                  values: { starter: "5", growth: "Unlimited", business: "Unlimited" },
                },
                {
                  feature: "Recurring invoices",
                  values: { starter: false, growth: true, business: true },
                },
                {
                  feature: "Automatic reminders",
                  description: "Before and after the due date",
                  values: { starter: false, growth: true, business: true },
                },
              ],
            },
            {
              title: "Payments",
              rows: [
                {
                  feature: "Bank transfer",
                  values: { starter: true, growth: true, business: true },
                },
                {
                  feature: "Mobile money and cards",
                  values: { starter: false, growth: true, business: true },
                },
                {
                  feature: "Payout time",
                  values: { starter: "Next day", growth: "2 hours", business: "2 hours" },
                },
              ],
            },
            {
              title: "Team",
              rows: [
                {
                  feature: "Members",
                  values: { starter: "1", growth: "3", business: "Unlimited" },
                },
                {
                  feature: "Approval workflows",
                  values: { starter: false, growth: false, business: true },
                },
              ],
            },
          ]}
        />
        <FaqSection
          id="faq"
          className="scroll-mt-4"
          layout="split"
          exclusive
          eyebrow="FAQ"
          title="Questions before you start"
          description="Can't find an answer? Our team in Addis Ababa replies within a working day."
          footer={<Link href="/contact">Contact support</Link>}
          items={[
            {
              question: "Do my customers need a Kuraz account to pay?",
              answer:
                "No. They open the invoice link and pay by bank transfer, mobile money or card.",
            },
            {
              question: "Can I invoice in US dollars?",
              answer: "Yes. Each invoice can be in birr or dollars, and reports show both.",
            },
            {
              question: "Is VAT worked out for me?",
              answer:
                "Yes. Add your TIN once and Kuraz applies 15% VAT and prints it on each invoice.",
            },
            {
              question: "Can I cancel any time?",
              answer: "Yes. Monthly plans end with the month; yearly plans are refunded pro rata.",
            },
          ]}
        />
        <CtaSection
          title="Your next invoice could be your fastest-paid one"
          description="Set up in ten minutes. Your first five invoices every month are free."
          actions={
            <>
              <Button asChild size="lg" variant="inverse">
                <Link unstyled href="/signup">
                  Start free
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="ghost"
                className="text-primary-foreground underline-offset-4 hover:bg-transparent hover:text-primary-foreground hover:underline"
              >
                <Link unstyled href="/demo">
                  Book a demo
                </Link>
              </Button>
            </>
          }
        />
      </SiteLayout>
    </LinkProvider>
  );
}

function Brand() {
  return (
    <Link
      unstyled
      href="/"
      className="flex items-center gap-2 rounded-md font-heading text-lg font-semibold"
    >
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Lamp aria-hidden="true" className="size-4" />
      </span>
      Kuraz
    </Link>
  );
}

function Footer() {
  return (
    <SiteFooter
      landmark={false}
      brand={<Brand />}
      description="Invoicing and payments for growing businesses in Ethiopia. Demo content."
      columns={[
        {
          title: "Product",
          links: [
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "Changelog", href: "/changelog" },
          ],
        },
        {
          title: "Company",
          links: [
            { label: "About", href: "/about" },
            { label: "Careers", href: "/careers" },
            { label: "Contact", href: "/contact" },
          ],
        },
        {
          title: "Resources",
          links: [
            { label: "Help centre", href: "/help" },
            { label: "VAT guide", href: "/guides/vat" },
            { label: "API", href: "/developers" },
          ],
        },
        {
          title: "Legal",
          links: [
            { label: "Privacy", href: "/legal/privacy" },
            { label: "Terms", href: "/legal/terms" },
          ],
        },
      ]}
      social={[
        { label: "Kuraz blog", href: "/blog", icon: <Rss /> },
        { label: "Email Kuraz", href: "/contact", icon: <Mail /> },
        { label: "Kuraz community", href: "/community", icon: <MessagesSquare /> },
      ]}
      legal={<span>© 2026 Kuraz Technologies PLC. A fictional company.</span>}
    >
      <NewsletterForm
        className="mt-2"
        note="Monthly notes on getting paid. No spam."
        onSubscribe={() => new Promise<void>((resolve) => setTimeout(resolve, 700))}
      />
    </SiteFooter>
  );
}

const invoices = [
  { customer: "Abay Coffee", amount: "ETB 48,300", status: "Paid", tone: "success" },
  { customer: "Entoto Labs", amount: "ETB 12,750", status: "Due in 3 days", tone: "warning" },
  { customer: "Sheba Leather", amount: "ETB 96,000", status: "Paid", tone: "success" },
] as const;

/** A picture of the product, made from components. Read as one image by screen readers. */
function ProductPreview() {
  return (
    <div
      role="img"
      aria-label="The Kuraz dashboard: ETB 157,050 invoiced this month, 2 of 3 invoices paid."
      className="@container/preview rounded-2xl border bg-surface p-2 text-surface-foreground shadow-2xl ring-1 ring-primary/10"
    >
      <div className="flex items-center gap-1.5 px-2 pt-1 pb-2.5">
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
        <span className="size-2.5 rounded-full bg-border" />
      </div>
      <div className="grid gap-3 rounded-xl border bg-background p-3 @sm/preview:gap-4 @sm/preview:p-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="grid min-w-0 gap-1 rounded-lg border bg-surface p-3">
            <span className="text-xs text-muted-foreground">Invoiced this month</span>
            <span className="font-heading text-lg font-semibold whitespace-nowrap tabular-nums @sm/preview:text-xl">
              ETB 157,050
            </span>
          </div>
          <div className="grid min-w-0 gap-1 rounded-lg border bg-surface p-3">
            <span className="text-xs text-muted-foreground">Average days to pay</span>
            <span className="font-heading text-lg font-semibold tabular-nums @sm/preview:text-xl">
              6.2
            </span>
          </div>
        </div>
        <ul className="divide-y rounded-lg border bg-surface">
          {invoices.map((invoice) => (
            <li
              key={invoice.customer}
              className="flex items-center justify-between gap-3 px-3 py-2.5 text-sm"
            >
              <span className="flex min-w-0 items-center gap-2">
                <FileSpreadsheet className="size-4 shrink-0 text-muted-foreground" />
                <span className="truncate font-medium">{invoice.customer}</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="whitespace-nowrap tabular-nums">{invoice.amount}</span>
                <Badge
                  tone={invoice.tone}
                  appearance="soft"
                  className="hidden @sm/preview:inline-flex"
                >
                  {invoice.status}
                </Badge>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const matches = [
  { payment: "Transfer · ABAY COFFEE PLC", invoice: "INV-1042", amount: "48,300" },
  { payment: "Mobile money · 0911 •• 4412", invoice: "INV-1045", amount: "12,750" },
  { payment: "Transfer · SHEBA LEATHER", invoice: "INV-1039", amount: "96,000" },
];

function ReconciliationPreview() {
  return (
    <div
      role="img"
      aria-label="Three statement lines matched to invoices INV-1042, INV-1045 and INV-1039."
      className="grid gap-3 rounded-2xl border bg-surface p-4 text-surface-foreground shadow-xl"
    >
      {matches.map((match) => (
        <div
          key={match.invoice}
          className="flex items-center gap-3 rounded-xl border bg-background p-3 text-sm"
        >
          <CircleCheck className="size-5 shrink-0 text-success" />
          <span className="grid min-w-0 flex-1">
            <span className="truncate font-medium">{match.payment}</span>
            <span className="text-muted-foreground">Matched to {match.invoice}</span>
          </span>
          <span className="font-medium tabular-nums">ETB {match.amount}</span>
        </div>
      ))}
    </div>
  );
}
