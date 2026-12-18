import { render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { LinkProvider, type LinkComponentProps } from "@tibeb-ui/ui";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ArticlePage,
  BlogPage,
  CareersPage,
  ContactPage,
  JobPostingPage,
  LegalPage,
  type BlogPost,
  type JobOpening,
} from "../index.js";

function RouterLink({ children, ...props }: LinkComponentProps) {
  return (
    <a data-router="" {...props}>
      {children}
    </a>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("ContactPage", () => {
  it("validates, sends, confirms and starts again", async () => {
    const user = userEvent.setup();
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error("Our inbox is down. Email us instead."))
      .mockResolvedValueOnce(undefined);
    render(
      <ContactPage
        onSubmit={onSubmit}
        collectCompany
        privacyHref="/privacy"
        channels={[
          { title: "Sales", value: "sales@example.com", href: "mailto:sales@example.com" },
        ]}
        offices={[
          {
            name: "Addis Ababa",
            address: ["Bole Road, 4th floor", "Addis Ababa"],
            mapHref: "https://maps.example.com/bole",
          },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 1, name: "Talk to us" })).toBeInTheDocument();
    const form = screen.getByRole("form", { name: "Send us a message" });

    await user.click(within(form).getByRole("button", { name: "Send message" }));
    expect(screen.getByLabelText(/Full name/)).toHaveAccessibleDescription("Enter your name");
    expect(screen.getByLabelText(/Message/)).toHaveAccessibleDescription(
      /Write a message of at least 10 characters/,
    );
    expect(onSubmit).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText(/Full name/), "Hanna Tesfaye");
    await user.type(screen.getByLabelText(/Email/), "hanna@example.com");
    await user.type(screen.getByLabelText(/Message/), "We'd like a demo for our three branches.");
    await user.click(screen.getByRole("checkbox", { name: /privacy policy/ }));
    await user.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Our inbox is down. Email us instead.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Send message" }));
    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Thanks, Hanna. We'll reply to hanna@example.com");
    expect(status).toHaveFocus();
    expect(onSubmit).toHaveBeenLastCalledWith({
      name: "Hanna Tesfaye",
      email: "hanna@example.com",
      company: "",
      phone: "",
      topic: "",
      message: "We'd like a demo for our three branches.",
      consent: true,
    });

    await user.click(screen.getByRole("button", { name: "Send another message" }));
    expect(screen.getByLabelText(/Full name/)).toHaveValue("");
    expect(screen.getByLabelText(/Full name/)).toHaveFocus();
  });

  it("lists channels and offices with addresses", () => {
    render(
      <ContactPage
        onSubmit={() => {}}
        channels={[
          { title: "Sales", value: "sales@example.com", href: "mailto:sales@example.com" },
        ]}
        offices={[
          {
            name: "Addis Ababa",
            address: ["Bole Road, 4th floor", "Addis Ababa"],
            phone: "+251 11 555 0100",
            mapHref: "https://maps.example.com/bole",
          },
        ]}
      />,
    );
    expect(screen.getByRole("link", { name: "sales@example.com" })).toHaveAttribute(
      "href",
      "mailto:sales@example.com",
    );
    expect(screen.getByRole("link", { name: "+251 11 555 0100" })).toHaveAttribute(
      "href",
      "tel:+251115550100",
    );
    const directions = screen.getByRole("link", { name: /Directions Addis Ababa/ });
    expect(directions).toHaveAttribute("target", "_blank");
    expect(directions).toHaveAccessibleName("Directions Addis Ababa (opens in a new tab)");
    expect(screen.getByText("Bole Road, 4th floor").closest("address")).not.toBeNull();
  });
});

const categories = [
  { id: "guides", label: "Guides" },
  { id: "news", label: "Product news" },
];

function post(index: number, overrides: Partial<BlogPost> = {}): BlogPost {
  return {
    id: `post-${index}`,
    title: `Post ${index}`,
    href: `/blog/post-${index}`,
    excerpt: `Excerpt ${index}`,
    category: index % 2 === 0 ? "guides" : "news",
    author: { name: "Selam Bekele" },
    publishedAt: "2026-11-20",
    readingTime: 5,
    ...overrides,
  };
}

describe("BlogPage", () => {
  it("filters by category and search, pages and recovers from no results", async () => {
    const user = userEvent.setup();
    const posts = Array.from({ length: 12 }, (_, index) => post(index + 1));
    const featured = post(0, { title: "Getting paid faster", category: "guides" });
    render(
      <LinkProvider linkComponent={RouterLink}>
        <BlogPage
          posts={[featured, ...posts]}
          featured={featured}
          categories={categories}
          pageSize={5}
          locale="en-GB"
        />
      </LinkProvider>,
    );
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("12 posts");
    expect(
      screen.getByRole("heading", { level: 2, name: "Getting paid faster" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Post 1" })).toHaveAttribute("data-router");
    expect(screen.getAllByText("20 Nov 2026")[0]!.closest("time")).toHaveAttribute(
      "datetime",
      "2026-11-20",
    );

    await user.click(screen.getByRole("button", { name: "Page 2" }));
    expect(screen.getByRole("heading", { name: "Latest posts" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "Post 6" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Post 1" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Guides" }));
    expect(screen.getByRole("button", { name: "Guides" })).toHaveAttribute("aria-pressed", "true");
    // Filtering starts again at page 1 and shows the featured post in the results.
    expect(status).toHaveTextContent("7 posts");
    expect(screen.getByRole("heading", { level: 2, name: "Results" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Getting paid faster" })).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search posts" }), "nothing like this");
    expect(status).toHaveTextContent("0 posts");
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("searchbox", { name: "Search posts" })).toHaveValue("");
    expect(status).toHaveTextContent("12 posts");
  });

  it("leaves filtering to the server in manual mode, with loading and errors", async () => {
    const user = userEvent.setup();
    const onCategoryChange = vi.fn();
    const onPageChange = vi.fn();
    const onRetry = vi.fn();
    const { rerender } = render(
      <BlogPage
        manual
        posts={[post(1), post(2)]}
        totalPosts={20}
        pageSize={2}
        categories={categories}
        onCategoryChange={onCategoryChange}
        onPageChange={onPageChange}
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("20 posts");
    await user.click(screen.getByRole("button", { name: "Product news" }));
    expect(onCategoryChange).toHaveBeenCalledWith("news");
    // Both posts stay: the server decides what matches.
    expect(screen.getByRole("link", { name: "Post 2" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange).toHaveBeenLastCalledWith(3);

    rerender(<BlogPage manual loading posts={[]} totalPosts={0} />);
    expect(screen.getByRole("status")).toHaveTextContent("Loading posts…");

    rerender(<BlogPage manual posts={[]} error="The blog service timed out." onRetry={onRetry} />);
    expect(screen.getByText("The blog service timed out.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});

describe("ArticlePage", () => {
  it("renders the header, contents that move focus, sharing and related posts", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    const replaceState = vi.spyOn(window.history, "replaceState");
    render(
      <LinkProvider linkComponent={RouterLink}>
        <ArticlePage
          title="How to send your first invoice"
          description="A five-minute guide."
          category="Guides"
          author={{ name: "Selam Bekele", role: "Product lead" }}
          publishedAt="2026-11-20"
          updatedAt="2026-12-01"
          readingTime={6}
          backHref="/blog"
          shareUrl="https://example.com/blog/first-invoice"
          toc={[
            { id: "create", label: "Create the invoice" },
            { id: "send", label: "Send it", level: 3 },
          ]}
          tags={[{ label: "Invoicing", href: "/blog/tags/invoicing" }]}
          related={[post(3)]}
          categories={categories}
        >
          <h2 id="create">Create the invoice</h2>
          <p>Choose a customer.</p>
          <h3 id="send">Send it</h3>
        </ArticlePage>
      </LinkProvider>,
    );
    const article = screen.getByRole("article", { name: "How to send your first invoice" });
    expect(within(article).getByText("Selam Bekele")).toBeInTheDocument();
    expect(within(article).getByText("Updated")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All posts" })).toHaveAttribute("href", "/blog");

    const contents = screen.getByRole("navigation", { name: "On this page" });
    await user.click(within(contents).getByRole("link", { name: "Send it" }));
    expect(screen.getByRole("heading", { level: 3, name: "Send it" })).toHaveFocus();
    expect(replaceState).toHaveBeenLastCalledWith(window.history.state, "", "#send");

    await user.click(screen.getByRole("button", { name: "Copy link" }));
    expect(writeText).toHaveBeenCalledWith("https://example.com/blog/first-invoice");
    expect(await screen.findByText("Link copied")).toBeInTheDocument();

    expect(screen.getByRole("link", { name: "Invoicing" })).toHaveAttribute("data-router");
    const related = screen.getByRole("region", { name: "Keep reading" });
    expect(within(related).getByRole("article", { name: "Post 3" })).toBeInTheDocument();
    replaceState.mockRestore();
  });
});

describe("LegalPage", () => {
  it("numbers sections, marks the current document and prints", async () => {
    const user = userEvent.setup();
    const print = vi.fn();
    vi.stubGlobal("print", print);
    render(
      <LegalPage
        title="Privacy policy"
        updatedAt="2026-12-01"
        syncHash={false}
        documents={[
          { label: "Privacy policy", href: "/legal/privacy" },
          { label: "Terms of service", href: "/legal/terms" },
        ]}
        currentHref="/legal/privacy"
        sections={[
          { id: "collect", title: "What we collect", content: <p>Your name and email.</p> },
          { id: "rights", title: "Your rights", content: <p>Ask for a copy at any time.</p> },
        ]}
      />,
    );
    expect(screen.getByRole("heading", { level: 2, name: "2. Your rights" })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "1. What we collect" })).toBeInTheDocument();
    const documents = screen.getByRole("navigation", { name: "Legal documents" });
    expect(within(documents).getByRole("link", { name: "Privacy policy" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    const contents = screen.getByRole("navigation", { name: "Contents" });
    await user.click(within(contents).getByRole("link", { name: "2. Your rights" }));
    expect(screen.getByRole("heading", { name: "2. Your rights" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Print" }));
    expect(print).toHaveBeenCalledTimes(1);
  });
});

const jobs: JobOpening[] = [
  {
    id: "fe",
    title: "Senior frontend engineer",
    href: "/careers/fe",
    department: "Engineering",
    location: "Addis Ababa",
    employmentType: "Full-time",
    workplace: "Hybrid",
  },
  {
    id: "be",
    title: "Backend engineer",
    href: "/careers/be",
    department: "Engineering",
    location: "Remote, East Africa",
    workplace: "Remote",
  },
  {
    id: "pd",
    title: "Product designer",
    href: "/careers/pd",
    department: "Design",
    location: "Addis Ababa",
  },
];

describe("CareersPage", () => {
  it("groups roles by department and filters them", async () => {
    const user = userEvent.setup();
    const onFiltersChange = vi.fn();
    render(
      <CareersPage
        jobs={jobs}
        onFiltersChange={onFiltersChange}
        generalApplicationHref="/careers/apply"
      >
        <p>Why work with us</p>
      </CareersPage>,
    );
    expect(screen.getByText("Why work with us")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("3 open positions");
    const engineering = screen.getByRole("region", { name: /Engineering/ });
    expect(within(engineering).getAllByRole("link")).toHaveLength(2);
    expect(within(engineering).getByText("Remote, East Africa")).toBeInTheDocument();

    await user.type(screen.getByRole("searchbox", { name: "Search roles" }), "design");
    expect(screen.getByRole("status")).toHaveTextContent("1 open position");
    expect(screen.queryByRole("region", { name: /Engineering/ })).not.toBeInTheDocument();
    expect(onFiltersChange).toHaveBeenLastCalledWith({
      query: "design",
      department: null,
      location: null,
    });

    await user.type(screen.getByRole("searchbox", { name: "Search roles" }), "ers in space");
    expect(screen.getByRole("heading", { name: "No roles match" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByRole("status")).toHaveTextContent("3 open positions");
    expect(screen.getByRole("link", { name: "Send a general application" })).toHaveAttribute(
      "href",
      "/careers/apply",
    );
  });
});

describe("JobPostingPage", () => {
  it("requires a CV, applies and confirms", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn().mockResolvedValue(undefined);
    render(
      <JobPostingPage
        job={{ ...jobs[0]!, salary: "ETB 120,000 a month" }}
        onApply={onApply}
        backHref="/careers"
      >
        <h2>What you'll do</h2>
        <p>Build the invoicing app.</p>
      </JobPostingPage>,
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Senior frontend engineer" }),
    ).toBeInTheDocument();
    const details = screen.getByRole("complementary", { name: "About the role" });
    expect(within(details).getByText("ETB 120,000 a month")).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Apply now" }));
    expect(screen.getByRole("heading", { name: "Apply for this role" })).toHaveFocus();

    const form = screen.getByRole("form", { name: "Apply for this role" });
    await user.type(within(form).getByLabelText(/Full name/), "Abel Tadesse");
    await user.type(within(form).getByLabelText(/Email/), "abel@example.com");
    await user.type(within(form).getByLabelText(/Phone/), "+251 91 123 4567");
    await user.type(within(form).getByLabelText(/Portfolio/), "not a link");
    await user.click(within(form).getByRole("button", { name: "Submit application" }));
    expect(within(form).getByText("Attach your CV")).toBeInTheDocument();
    expect(within(form).getByLabelText(/Portfolio/)).toHaveAccessibleDescription(
      "Enter a full link, starting with https://",
    );

    await user.clear(within(form).getByLabelText(/Portfolio/));
    const cv = new File(["cv"], "abel-tadesse.pdf", { type: "application/pdf" });
    const input = form.querySelector<HTMLInputElement>("input[type=file]")!;
    await user.upload(input, cv);
    await user.click(within(form).getByRole("button", { name: "Submit application" }));
    await waitFor(() => expect(onApply).toHaveBeenCalledTimes(1));
    expect(onApply.mock.calls[0]![0]).toMatchObject({
      name: "Abel Tadesse",
      phone: "+251 91 123 4567",
      portfolio: "",
      resume: [cv],
    });
    const status = await screen.findByRole("status");
    expect(status).toHaveTextContent("Application received");
    expect(screen.queryByRole("link", { name: "Apply now" })).not.toBeInTheDocument();
  });
});
