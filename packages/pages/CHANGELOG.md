# @tibeb/pages

## 0.2.0

### Minor Changes

- 4a562fd: Analytics pages, a segmented control and change indicators.

  - `@tibeb/pages`:
    - `AnalyticsPage`: a report for any period. Preset buttons (7D, 30D, 90D, 12M) and a
      calendar for a custom range, compared with the previous period, the same period last year
      or nothing. Headline figures show their change, worked out from `value` and `previous`
      (as a percentage, or in points for rates). Highlights, export actions that receive the
      period, "Updated 5 minutes ago" with Refresh, and loading, updating and error states. The
      page reports each period through `onPeriodChange` and never fetches, so any data source
      fits.
    - Building blocks that also work on their own: `PeriodFilter`, `MetricGrid`,
      `BreakdownList` (a ranked list with bars, shares and changes), `AnalyticsSummary` and
      `AnalyticsSection` (a titled panel for report tables).
    - Period helpers: `createPeriod`, `comparisonRange`, `lastDays`, `lastMonths`, `eachDay`,
      `daysInRange`, `isoDate`, `formatRange` and `defaultPeriodPresets`.
  - `@tibeb/ui`: `SegmentedControl`, a row of options side by side built from native radio
    buttons, with sizes, full width, disabled options and `Field` support.
  - `@tibeb/data-display`: `DeltaIndicator` shows a change with an arrow and a sign, colored by
    whether it is good; `relativeChange` works out the fraction from two figures. `StatCard`
    uses it, and its `delta` takes a `format`, such as points.
  - `@tibeb/tables`: `DataTable` takes `pagination={false}` to show every row of a short report
    table without paging controls.

- 4a562fd: Phase 6 begins: ready-made authentication and error pages, the frames around them, and the
  pieces they are built from.

  - New `@tibeb/layouts`:
    - `AuthLayout` in three variants: `split` (form beside a brand panel from 48rem, which can
      sit at either end), `centered` (a card) and `simple`. `AuthQuote` and `AuthHighlights`
      fill the brand panel.
    - `StatusLayout` for standalone error, maintenance and offline pages.
    - Both respond to their own width and can drop their landmarks (`landmark={false}`) when
      embedded.
  - New `@tibeb/pages`:
    - The ten authentication pages: `LoginPage`, `RegisterPage`, `ForgotPasswordPage`,
      `ResetPasswordPage`, `OtpVerificationPage`, `TwoFactorPage`, `EmailVerificationPage`,
      `SessionExpiredPage`, `AuthErrorPage` and `AccountRecoveryPage`.
    - Error pages: `ErrorPage`, plus `NotFoundPage`, `ForbiddenPage`, `ServerErrorPage`,
      `MaintenancePage` and `OfflinePage` presets.
    - Every page is backend-free. Actions are typed async callbacks: resolve to continue, throw
      to show the message. Every string is in `labels`, with exported defaults.
    - Helpers: `maskEmail`, `maskPhone`, `ResendButton`, `AuthHeader`, `AuthProviderButtons` and
      `AuthFormError`.
  - `@tibeb/ui`: `LinkProvider` connects every TIBEB link, button-styled ones included, to your
    router's `linkComponent`; `Link` renders it as a text link or `unstyled`, and
    `useLinkComponent` reads it.
  - `@tibeb/forms`: `PasswordInput` (show/hide toggle, Caps Lock warning), `PasswordStrength` (a
    meter with a requirements checklist), `checkPassword` and `defaultPasswordRules`.
  - `@tibeb/hooks`: `useCountdown` (resend cooldowns), `useNow` (a shared ticking clock) and
    `useOnlineStatus`.

- 4a562fd: Application pages for managing records, and a card grid for data tables.

  - `@tibeb/pages`:
    - `CrudPage`: a list of records with search, filters, sorting, paging, export and an
      optional card grid. Records are created and edited in a drawer form (`form` with a Zod
      schema), and deleted after confirmation, one at a time or in bulk. It has empty, loading
      and error states. Each change is an async callback; throw an Error to show its message.
      After a record is deleted, focus moves to the list instead of the page body.
    - `DetailPage`: one record, with a header (status, actions, a "More actions" menu with
      delete after confirmation), a summary strip, tabs, a side column, and loading and error
      states.
    - Record sections that work on their own: `DetailPanel` (labelled values with copy
      buttons), `RelatedList`, `ActivityFeed` (with "Show earlier activity") and
      `AttachmentList` (upload, open, and remove after confirmation).
    - `AppPage` and `AppPageHeader`: the frame and header (breadcrumbs, title, status,
      actions) for application pages.
    - The package now depends on `@tibeb/tables`, `@tibeb/overlays` and `@tibeb/data-display`.
      Import their `styles.css` too.
  - `@tibeb/tables`: DataTable grid view. With `renderCard` it shows a Table/Grid switch
    (`view`, `defaultView`, `onViewChange`), and in grid view a Sort menu and a labelled
    select-all box. Search, filters, selection, paging and export work in both views. The
    table now fills its container's width, and the rows-per-page menu always offers the current
    page size.
  - `@tibeb/overlays`: `ConfirmDialog` takes `onCloseAutoFocus`, to place focus when the element
    that opened it is gone.

- 4a562fd: Profile pages.

  - `ProfilePage`: a person's profile with a cover, photo, name, pronouns and status, headline,
    location, local time with the difference from the viewer's clock, join date, stats,
    actions and a "More actions" menu, tabs, a side column, and loading and error states.
  - `ProfileAbout` (bio, tags and facts), `ContactPanel` (links, with copy buttons for email and
    phone) and `ProfileCompleteness` (a checklist with progress for one's own profile).
  - `RelatedList` items take `media`, such as an avatar or a logo.
  - `DetailPage` errors now use `role="alert"`, as the other pages do.

- 4a562fd: Settings pages.

  - `@tibeb/pages`:
    - `SettingsPage`: settings in sections, as a list beside the content on wide screens and a
      scrolling row on narrow ones. Sections are routes (`href`) or state (`onSectionChange`).
    - `SettingsForm`: a card that is a form, with a Zod schema, Save and Discard, "Unsaved
      changes", and the saved values as the new starting point. `SettingsCard` and
      `SettingsRow` for settings that apply at once, and `DangerZone` for actions that can't be
      undone, each behind a confirmation.
    - Account security: `PasswordChangeForm`, `TwoFactorCard` and `SessionList`.
    - `NotificationMatrix`: topics by channel, saving each change on its own and changing back
      when saving fails. It restacks on narrow cards instead of scrolling sideways.
    - `ThemeOptionPicker`, `IntegrationList` (search, categories, connect, settings and
      disconnect), billing blocks (`PlanCard`, `UsageList`, `PaymentMethodCard`,
      `InvoiceHistory`) and `AvatarUpload` (type and size checks, preview, remove).
  - `@tibeb/overlays`: `ConfirmDialog` takes `confirmText`, text people type before confirming;
    Enter in the box confirms once it matches.
  - `@tibeb/ui`: a `Field` in a taller grid row keeps its label and control together at the top.

- 4a562fd: Website pages for company and product sites. Each page takes typed data and async callbacks:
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
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
- Updated dependencies [4a562fd]
  - @tibeb/tables@0.2.0
  - @tibeb/ui@0.2.0
  - @tibeb/overlays@0.2.0
  - @tibeb/navigation@0.2.0
  - @tibeb/feedback@0.2.0
  - @tibeb/forms@0.2.0
  - @tibeb/data-display@0.2.0
  - @tibeb/hooks@0.2.0
  - @tibeb/utils@0.2.0
