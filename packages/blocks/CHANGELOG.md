# @tibeb-ui/blocks

## 0.2.0

### Minor Changes

- 4a562fd: Website building blocks and a website frame, enough to build a complete landing page.

  - New `@tibeb-ui/blocks`:
    - `Section` and `SectionHeader`: the frame every block uses, with a `tone` band
      (`default`, `muted`, `primary`) and a content `width`.
    - `HeroSection` (centered, or split beside media) and `HeroBadge`.
    - `FeatureSection` (two to four columns, plain or cards), `FeatureHighlight`,
      `StatsSection` and `LogoCloud`.
    - `PricingSection` with a billing-period switch (controlled or not), `PricingCard`, and
      `PlanComparison`, a feature-by-plan table. Prices are formatted for any currency and
      locale; a plan's action is a link or an `onSelect` callback.
    - `TestimonialSection` (grid or featured), `FaqSection` (native `details`, optionally one
      open at a time), `CtaSection`, `NewsletterForm` and `NewsletterSection`.
  - `@tibeb-ui/layouts`: `SiteLayout` (skip link and main landmark), `SiteHeader` (marks the current
    page; links fold into a menu below 48rem) and `SiteFooter` (link columns, social links,
    legal line). `isCurrentLink` is exported for custom navigation.
  - `@tibeb-ui/ui`: Button `inverse` variant, for actions on a primary-colored panel.

- 4a562fd: Website pages for company and product sites. Each page takes typed data and async callbacks:
  saving, sending and loading stay in your app.

  - `@tibeb-ui/pages`:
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
  - `@tibeb-ui/blocks`: `TeamSection`, `MilestonesSection` (a timeline) and `PortfolioSection`
    (filterable case studies).
  - `@tibeb-ui/ui`: `Prose`, which styles rich text such as articles and policies.
  - `@tibeb-ui/feedback`: `EmptyState`, for empty lists and searches with no results.
  - `@tibeb-ui/hooks`: `useScrollSpy`, which reports the section being read.

### Patch Changes

- Updated dependencies [4a562fd]
- Updated dependencies [e7045d2]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb-ui/ui@0.2.0
  - @tibeb-ui/hooks@0.2.0
  - @tibeb-ui/utils@0.2.0
