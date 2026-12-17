import { expect, test } from "@playwright/test";
import { applyTheme, example, openRoute, scan } from "./helpers.js";

test("contact page: validation, a thrown error, success and sending another", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/contact");
  const contact = example(page, 0);
  const send = contact.getByRole("button", { name: "Send message" });

  await send.click();
  await expect(contact.getByText("Enter your name")).toBeVisible();
  await expect(contact.getByText("Choose what your message is about")).toBeVisible();
  await expect(contact.getByText("Accept the privacy policy to send your message")).toBeVisible();
  await expect(contact.getByRole("textbox", { name: "Full name" })).toHaveAttribute(
    "aria-invalid",
    "true",
  );

  await contact.getByRole("textbox", { name: "Full name" }).fill("Selam Bekele");
  await contact.getByRole("textbox", { name: "Email" }).fill("selam@blocked.example");
  await contact.getByRole("combobox", { name: "Topic" }).click();
  await page.getByRole("option", { name: "Help with my account" }).click();
  await contact
    .getByRole("textbox", { name: "Message" })
    .fill("Our March invoices show the wrong VAT number.");
  await contact.getByRole("checkbox", { name: /I agree to the privacy policy/ }).check();

  // The consuming app throws; its message shows above the form.
  await send.click();
  await expect(
    contact.getByText("We couldn't send this message. Email hello@example.com instead."),
  ).toBeVisible();

  await contact.getByRole("textbox", { name: "Email" }).fill("selam@example.com");
  await send.click();
  // The form is replaced, so focus moves to the confirmation instead of falling to the body.
  const status = contact.getByRole("status").filter({ hasText: "Message sent" });
  await expect(status).toBeFocused();
  await expect(status).toContainText("We'll reply to selam@example.com");

  await contact.getByRole("button", { name: "Send another message" }).click();
  await expect(contact.getByRole("textbox", { name: "Full name" })).toBeFocused();
  await expect(contact.getByRole("textbox", { name: "Full name" })).toHaveValue("");

  expect(await scan(page)).toEqual([]);
});

test("blog: categories, search, empty results and page focus", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/blog");
  const blog = example(page, 0);
  const count = blog.getByRole("status").first();
  const featured = blog.getByRole("article", {
    name: "Mobile money payouts now arrive in two hours",
  });
  await expect(count).toHaveText("13 posts");
  await expect(featured).toBeVisible();

  // A category hides the featured post and retitles the list.
  const categories = blog.getByRole("group", { name: "Categories" });
  const tax = categories.getByRole("button", { name: "Tax & VAT" });
  await tax.click();
  await expect(tax).toHaveAttribute("aria-pressed", "true");
  await expect(count).toHaveText("3 posts");
  await expect(blog.getByRole("heading", { name: "Results" })).toBeVisible();
  await expect(featured).toHaveCount(0);

  await categories.getByRole("button", { name: "All" }).click();
  const search = blog.getByLabel("Search posts");
  await search.fill("receipts");
  await expect(count).toHaveText("1 post");
  await expect(
    blog.getByRole("article", { name: "Receipts that satisfy the tax office" }),
  ).toBeVisible();

  await search.fill("zebra");
  await expect(blog.getByRole("heading", { name: "No posts match" })).toBeVisible();
  await blog.getByRole("button", { name: "Clear filters" }).click();
  await expect(search).toHaveValue("");
  await expect(count).toHaveText("13 posts");

  // A new page starts reading from the list heading.
  await blog.getByRole("button", { name: "Page 2" }).click();
  await expect(blog.getByRole("heading", { name: "Latest posts" })).toBeFocused();
  await expect(
    blog.getByRole("article", { name: "Tana Freight's month-end, from four days to one" }),
  ).toBeVisible();

  expect(await scan(page)).toEqual([]);
});

test("server-side blog: a failed request shows an error and retries", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/blog");
  const blog = example(page, 1);
  await blog.scrollIntoViewIfNeeded();
  const failNext = blog.getByRole("switch", { name: "Make the next request fail" });

  await failNext.click();
  await blog.getByRole("button", { name: "Page 2" }).click();
  await expect(blog.getByText("The blog service didn't answer in time.")).toBeVisible();

  await failNext.click();
  await blog.getByRole("button", { name: "Try again" }).click();
  await expect(
    blog.getByRole("article", { name: "Writing payment reminders people answer" }),
  ).toBeVisible();
  await expect(blog.getByRole("status").first()).toHaveText("13 posts");

  expect(await scan(page)).toEqual([]);
});

test("article: table of contents moves focus, and the link copies", async ({ page }) => {
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/blog");
  const article = example(page, 2);
  await article.scrollIntoViewIfNeeded();
  const url = page.url();

  const toc = article.getByRole("navigation", { name: "On this page" });
  const tone = toc.getByRole("link", { name: "Finding the tone" });
  await tone.click();
  const heading = article.getByRole("heading", { name: "Finding the tone" });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(tone).toHaveAttribute("aria-current", "location");
  // The docs use a hash router, so this example keeps the URL as it is.
  expect(page.url()).toBe(url);

  await article.getByRole("button", { name: "Copy link" }).click();
  await expect(article.getByRole("status").filter({ hasText: "Link copied" })).toBeVisible();

  expect(await scan(page)).toEqual([]);
});

test("careers: department filter, empty results and clearing", async ({ page }) => {
  await applyTheme(page, "dark");
  await openRoute(page, "#/pages/careers");
  const careers = example(page, 0);
  const count = careers.getByRole("status").first();
  await expect(count).toHaveText("6 open positions");

  await careers.getByRole("combobox", { name: "Department" }).click();
  await page.getByRole("option", { name: "Design" }).click();
  await expect(count).toHaveText("1 open position");
  await expect(careers.getByRole("link", { name: /Product designer/ })).toBeVisible();
  await expect(careers.getByRole("link", { name: /Senior frontend engineer/ })).toHaveCount(0);

  await careers.getByLabel("Search roles").fill("pilot");
  await expect(careers.getByRole("heading", { name: "No roles match" })).toBeVisible();
  await careers.getByRole("button", { name: "Clear filters" }).click();
  await expect(count).toHaveText("6 open positions");
  await expect(careers.getByRole("combobox", { name: "Department" })).toHaveText("All departments");

  expect(await scan(page)).toEqual([]);
});

test("job posting: apply link, validation, CV upload and confirmation", async ({ page }) => {
  await applyTheme(page, "light");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/careers");
  const job = example(page, 1);
  await job.scrollIntoViewIfNeeded();
  const url = page.url();

  await job.getByRole("link", { name: "Apply now" }).click();
  const applyHeading = job.getByRole("heading", { name: "Apply for this role" });
  await expect(applyHeading).toBeFocused();
  expect(page.url()).toBe(url);

  const submit = job.getByRole("button", { name: "Submit application" });
  await job.getByRole("textbox", { name: "Portfolio or profile link" }).fill("selam.example");
  await submit.click();
  await expect(job.getByText("Attach your CV")).toBeVisible();
  await expect(job.getByText("Enter a full link, starting with https://")).toBeVisible();
  await expect(job.getByText("Accept the privacy notice to apply")).toBeVisible();

  await job.getByRole("textbox", { name: "Full name" }).fill("Selam Bekele");
  await job.getByRole("textbox", { name: "Email" }).fill("selam@example.com");
  await job.getByRole("textbox", { name: "Phone" }).fill("+251 91 123 4567");
  await job
    .getByRole("textbox", { name: "Portfolio or profile link" })
    .fill("https://selam.example");
  await job.locator("input[type=file]").setInputFiles({
    name: "selam-bekele-cv.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\n% Curriculum vitae\n"),
  });
  await expect(job.getByRole("list", { name: "Selected files" })).toContainText(
    "selam-bekele-cv.pdf",
  );
  await job.getByRole("checkbox", { name: /candidate privacy notice/ }).check();

  await submit.click();
  const status = job.getByRole("status").filter({ hasText: "Application received" });
  await expect(status).toBeFocused({ timeout: 5000 });
  await expect(status).toContainText("We've sent a confirmation to selam@example.com");

  expect(await scan(page)).toEqual([]);
});

test("legal page: current document and contents links", async ({ page }) => {
  await applyTheme(page, "dark");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openRoute(page, "#/pages/legal");
  const legal = example(page, 0);
  const url = page.url();

  await expect(
    legal
      .getByRole("navigation", { name: "Legal documents" })
      .getByRole("link", { name: "Privacy policy" }),
  ).toHaveAttribute("aria-current", "page");

  await legal
    .getByRole("navigation", { name: "Contents" })
    .getByRole("link", { name: /Who we share it with/ })
    .click();
  const heading = legal.getByRole("heading", { name: /Who we share it with/ });
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  expect(page.url()).toBe(url);

  expect(await scan(page)).toEqual([]);
});
