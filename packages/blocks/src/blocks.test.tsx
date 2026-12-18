import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { describe, expect, it, vi } from "vitest";
import {
  CtaSection,
  FaqSection,
  FeatureHighlight,
  FeatureSection,
  HeroBadge,
  HeroSection,
  LogoCloud,
  MilestonesSection,
  NewsletterSection,
  PlanComparison,
  PortfolioSection,
  PricingSection,
  StatsSection,
  TeamSection,
  TestimonialSection,
  type PricingPlan,
} from "./index.js";

function RouterLink({ children, ...props }: LinkComponentProps) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Starter",
    prices: { monthly: 0, yearly: 0 },
    features: ["5 invoices a month", { label: "Recurring invoices", included: false }],
    action: { label: "Start free", href: "/signup" },
  },
  {
    id: "growth",
    name: "Growth",
    prices: { monthly: 1200, yearly: 960 },
    highlighted: true,
    badge: "Most popular",
    features: ["Unlimited invoices", "Recurring invoices"],
    action: { label: "Start trial", href: "/signup?plan=growth" },
  },
  {
    id: "enterprise",
    name: "Enterprise",
    prices: { monthly: null, yearly: null },
    customPrice: "Let's talk",
    action: { label: "Contact sales", onSelect: vi.fn() },
  },
];

describe("HeroSection and features", () => {
  it("opens the page with a level 1 heading, actions and media", () => {
    render(
      <HeroSection
        eyebrow={<HeroBadge label="New">Recurring invoices</HeroBadge>}
        title="Get paid on time"
        description="Invoices that chase themselves."
        actions={<button type="button">Start free</button>}
        footnote="No card required"
        media={<img src="/screen.png" alt="The invoice dashboard" />}
      />,
    );
    const hero = screen.getByRole("region", { name: "Get paid on time" });
    expect(within(hero).getByRole("heading", { level: 1 })).toHaveTextContent("Get paid on time");
    expect(within(hero).getByText("New")).toBeInTheDocument();
    expect(within(hero).getByRole("img", { name: "The invoice dashboard" })).toBeInTheDocument();
  });

  it("lists features with level 3 headings and named learn-more links", () => {
    render(
      <FeatureSection
        title="Everything to get paid"
        features={[
          { title: "Invoices", description: "In birr or dollars.", href: "/invoices" },
          { title: "Reminders", description: "Polite, then firm." },
        ]}
      />,
    );
    const section = screen.getByRole("region", { name: "Everything to get paid" });
    expect(within(section).getAllByRole("listitem")).toHaveLength(2);
    expect(within(section).getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Learn more: Invoices" })).toHaveAttribute(
      "href",
      "/invoices",
    );
  });

  it("shows a feature in depth, stats as a description list and logos by name", () => {
    render(
      <>
        <FeatureHighlight
          title="Reconcile in minutes"
          points={["Matches bank transfers", "Flags partial payments"]}
          media={<div>Screenshot</div>}
          mediaPosition="start"
        />
        <StatsSection
          title="Numbers"
          stats={[
            { value: "ETB 1.2B", label: "Invoiced last year", description: "Across 2,400 firms" },
          ]}
        />
        <LogoCloud
          title="Trusted by"
          logos={[
            { name: "Abay Coffee" },
            { name: "Tana Freight", logo: <svg aria-hidden="true" /> },
          ]}
        />
      </>,
    );
    expect(screen.getByText("Matches bank transfers")).toBeInTheDocument();
    expect(screen.getByRole("term")).toHaveTextContent("Invoiced last year");
    expect(screen.getAllByRole("definition")[0]).toHaveTextContent("ETB 1.2B");
    const logos = within(screen.getByRole("region", { name: "Trusted by" })).getAllByRole(
      "listitem",
    );
    expect(logos.map((logo) => logo.textContent)).toEqual(["Abay Coffee", "Tana Freight"]);
  });
});

describe("PricingSection", () => {
  it("switches billing periods and formats prices", async () => {
    const user = userEvent.setup();
    const onPeriodChange = vi.fn();
    render(
      <LinkProvider linkComponent={RouterLink}>
        <PricingSection
          title="Simple pricing"
          plans={plans}
          currency="ETB"
          locale="en-US"
          periods={[
            { id: "monthly", label: "Monthly", suffix: "/ month" },
            { id: "yearly", label: "Yearly", suffix: "/ month, billed yearly", note: "Save 20%" },
          ]}
          onPeriodChange={onPeriodChange}
        />
      </LinkProvider>,
    );
    const growth = screen.getByRole("article", { name: "Growth" });
    expect(growth).toHaveTextContent("ETB 1,200/ month");
    expect(growth).toHaveTextContent("Most popular");
    expect(screen.getByRole("article", { name: "Starter" })).toHaveTextContent("Free");
    expect(screen.getByRole("article", { name: "Enterprise" })).toHaveTextContent("Let's talk");

    await user.click(screen.getByRole("radio", { name: /Yearly/ }));
    expect(onPeriodChange).toHaveBeenCalledWith("yearly");
    expect(growth).toHaveTextContent("ETB 960/ month, billed yearly");
    expect(screen.getByRole("group", { name: "Billing period" })).toBeInTheDocument();
  });

  it("names each plan's action and lists what it includes", async () => {
    const user = userEvent.setup();
    render(
      <LinkProvider linkComponent={RouterLink}>
        <PricingSection title="Pricing" plans={plans} currency="ETB" defaultPeriod="yearly" />
      </LinkProvider>,
    );
    const trial = screen.getByRole("link", { name: "Start trial" });
    expect(trial).toHaveAccessibleDescription("Growth");
    expect(trial).toHaveAttribute("data-router");
    expect(trial).toHaveAttribute("href", "/signup?plan=growth");

    const starter = screen.getByRole("article", { name: "Starter" });
    expect(
      within(starter)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual(["Included: 5 invoices a month", "Not included: Recurring invoices"]);

    await user.click(screen.getByRole("button", { name: "Contact sales" }));
    const action = plans[2]?.action;
    expect(action?.onSelect).toHaveBeenCalledWith(plans[2], "yearly");
  });
});

describe("PlanComparison", () => {
  it("is a table with plan columns, feature rows and group headers", () => {
    render(
      <PlanComparison
        title="Compare plans"
        plans={[
          { id: "starter", name: "Starter" },
          { id: "growth", name: "Growth", highlighted: true },
        ]}
        groups={[
          {
            title: "Invoicing",
            rows: [
              { feature: "Invoices a month", values: { starter: "5", growth: "Unlimited" } },
              { feature: "Recurring invoices", values: { starter: false, growth: true } },
            ],
          },
        ]}
      />,
    );
    const table = screen.getByRole("table", { name: "Compare plans" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((cell) => cell.textContent),
    ).toEqual(["Feature", "Starter", "Growth", "Invoicing"]);
    const row = within(table).getByRole("row", { name: /Recurring invoices/ });
    expect(
      within(row)
        .getAllByRole("cell")
        .map((cell) => cell.textContent),
    ).toEqual(["Not included", "Included"]);
    expect(screen.getByRole("region", { name: "Plan comparison" })).toHaveAttribute(
      "tabindex",
      "0",
    );
  });
});

describe("TestimonialSection and FaqSection", () => {
  it("attributes quotes and reads ratings as words", () => {
    render(
      <TestimonialSection
        variant="featured"
        title="Loved by finance teams"
        testimonials={[
          {
            quote: "We close the month in two days.",
            name: "Hanna Tesfaye",
            title: "CFO",
            rating: 5,
          },
          { quote: "Reminders paid for themselves.", name: "Dawit Haile", rating: 4 },
        ]}
      />,
    );
    expect(screen.getAllByRole("figure")).toHaveLength(2);
    expect(screen.getByRole("img", { name: "Rated 5 out of 5" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Rated 4 out of 5" })).toBeInTheDocument();
    expect(screen.getByText("We close the month in two days.").tagName).toBe("BLOCKQUOTE");
    // Only the remaining quotes are cards.
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  it("opens answers from their questions", async () => {
    const user = userEvent.setup();
    render(
      <FaqSection
        title="Questions"
        exclusive
        items={[
          { question: "Can I invoice in dollars?", answer: "Yes, in 30 currencies." },
          { question: "Is there a contract?", answer: "No, cancel any time." },
        ]}
      />,
    );
    const question = screen.getByText("Can I invoice in dollars?");
    const details = question.closest("details");
    expect(details).not.toHaveAttribute("open");
    await user.click(question);
    expect(details).toHaveAttribute("open");
    expect(details?.getAttribute("name")).toBe(
      screen.getByText("Is there a contract?").closest("details")?.getAttribute("name"),
    );
  });
});

describe("CtaSection and NewsletterSection", () => {
  it("closes with a call to action", () => {
    render(
      <CtaSection
        title="Start getting paid"
        description="Free for your first 5 invoices."
        actions={<a href="/signup">Create an account</a>}
      />,
    );
    const cta = screen.getByRole("region", { name: "Start getting paid" });
    expect(within(cta).getByRole("link", { name: "Create an account" })).toBeInTheDocument();
  });

  it("validates, subscribes and confirms, or shows the failure", async () => {
    const user = userEvent.setup();
    const onSubscribe = vi
      .fn()
      .mockRejectedValueOnce(new Error("That address bounced."))
      .mockResolvedValueOnce(undefined);
    render(
      <NewsletterSection
        title="Monthly notes on getting paid"
        onSubscribe={onSubscribe}
        note="One email a month."
      />,
    );
    const email = screen.getByRole("textbox", { name: "Email address" });
    expect(email).toHaveAccessibleDescription("One email a month.");
    await user.type(email, "hanna@");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(email).toHaveAccessibleDescription(/Enter an email like name@example.com/);
    expect(email).toHaveFocus();
    expect(onSubscribe).not.toHaveBeenCalled();

    await user.type(email, "example.com");
    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    expect(await screen.findByText("That address bounced.")).toBeInTheDocument();
    await waitFor(() => expect(email).toHaveFocus());

    await user.click(screen.getByRole("button", { name: "Subscribe" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("You're subscribed"));
    // The form was replaced, so focus moves to the confirmation instead of the page body.
    expect(screen.getByRole("status")).toHaveFocus();
    expect(onSubscribe).toHaveBeenLastCalledWith("hanna@example.com");
  });
});

describe("Company and portfolio blocks", () => {
  it("introduces the team with names, roles and named links", () => {
    render(
      <TeamSection
        title="The team"
        members={[
          {
            name: "Hanna Tesfaye",
            role: "Co-founder, CEO",
            links: [{ label: "Profile", href: "/team/hanna", icon: <svg /> }],
          },
          { name: "Dawit Haile", role: "Head of engineering", photoSrc: "/dawit.jpg" },
        ]}
      />,
    );
    const team = screen.getByRole("region", { name: "The team" });
    expect(
      within(team).getByRole("heading", { level: 3, name: "Hanna Tesfaye" }),
    ).toBeInTheDocument();
    expect(within(team).getByRole("link", { name: "Hanna Tesfaye: Profile" })).toHaveAttribute(
      "href",
      "/team/hanna",
    );
    // Photos are decorative next to the name.
    expect(team.querySelector("img")).toHaveAttribute("alt", "");
  });

  it("tells the company's history in order", () => {
    render(
      <MilestonesSection
        title="Our story"
        milestones={[
          { date: "2019", title: "Founded in Addis Ababa" },
          { date: "2024", title: "10,000 businesses", description: "Across four countries." },
        ]}
      />,
    );
    const items = within(screen.getByRole("list")).getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent("2019Founded in Addis Ababa");
    expect(screen.getByRole("list").tagName).toBe("OL");
  });

  it("filters work by category and links each project", async () => {
    const user = userEvent.setup();
    const onCategoryChange = vi.fn();
    render(
      <LinkProvider linkComponent={RouterLink}>
        <PortfolioSection
          title="Selected work"
          onCategoryChange={onCategoryChange}
          items={[
            {
              id: "a",
              title: "Teff market app",
              href: "/work/teff",
              category: "Mobile app",
              results: ["3× orders"],
            },
            { id: "b", title: "Coffee brand", href: "/work/coffee", category: "Branding" },
            { id: "c", title: "Clinic booking", href: "/work/clinic", category: "Mobile app" },
          ]}
        />
      </LinkProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("3 projects");
    expect(screen.getByRole("link", { name: "Teff market app" })).toHaveAttribute("data-router");
    expect(screen.getByRole("list", { name: "Results" })).toHaveTextContent("3× orders");

    await user.click(screen.getByRole("button", { name: "Branding" }));
    expect(onCategoryChange).toHaveBeenCalledWith("Branding");
    expect(screen.getByRole("button", { name: "Branding" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("status")).toHaveTextContent("1 project");
    expect(screen.queryByRole("link", { name: "Teff market app" })).not.toBeInTheDocument();
  });
});
