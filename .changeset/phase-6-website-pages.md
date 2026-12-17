---
"@tibeb/pages": minor
"@tibeb/blocks": minor
"@tibeb/ui": minor
"@tibeb/feedback": minor
"@tibeb/hooks": minor
---

Website pages for company and product sites. Each page takes typed data and async callbacks:
saving, sending and loading stay in your app.

- `@tibeb/pages`:
  - `ContactPage`: a validated form (topics, company, phone, privacy consent), contact
    channels and office addresses. After sending, focus moves to the confirmation.
  - `BlogPage`: category filter, search and pagination, done on the client or, with
    `manual`, by your API (with `loading`, `error` and `onRetry`). `PostCard` and `PostMeta`
    are exported for custom lists.
  - `ArticlePage`: header, cover, a table of contents that follows the reader, a copy-link
    button, tags and related posts.
  - `CareersPage`, with search, department and location filters and openings grouped by
    department, and `JobPostingPage`, with the role, its details and an application form with
    a CV upload.
  - `LegalPage`: numbered sections, a contents list, links between documents and a print
    button.
  - Shared helpers: `WebsitePage`, `PageIntro`, `TableOfContents` and `formatDate`.
    Date-only strings (`2026-12-01`) are read as local dates.
- `@tibeb/blocks`: `TeamSection`, `MilestonesSection` (a timeline) and `PortfolioSection`
  (filterable case studies).
- `@tibeb/ui`: `Prose`, which styles rich text such as articles and policies.
- `@tibeb/feedback`: `EmptyState`, for empty lists and searches with no results.
- `@tibeb/hooks`: `useScrollSpy`, which reports the section being read.
