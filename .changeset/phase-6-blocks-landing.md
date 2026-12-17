---
"@tibeb/blocks": minor
"@tibeb/layouts": minor
"@tibeb/ui": minor
---

Website building blocks and a website frame, enough to build a complete landing page.

- New `@tibeb/blocks`:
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
- `@tibeb/layouts`: `SiteLayout` (skip link and main landmark), `SiteHeader` (marks the current
  page; links fold into a menu below 48rem) and `SiteFooter` (link columns, social links,
  legal line). `isCurrentLink` is exported for custom navigation.
- `@tibeb/ui`: Button `inverse` variant, for actions on a primary-colored panel.
