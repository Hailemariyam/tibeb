---
"@tibeb/pages": minor
---

Profile pages.

- `ProfilePage`: a person's profile with a cover, photo, name, pronouns and status, headline,
  location, local time with the difference from the viewer's clock, join date, stats,
  actions and a "More actions" menu, tabs, a side column, and loading and error states.
- `ProfileAbout` (bio, tags and facts), `ContactPanel` (links, with copy buttons for email and
  phone) and `ProfileCompleteness` (a checklist with progress for one's own profile).
- `RelatedList` items take `media`, such as an avatar or a logo.
- `DetailPage` errors now use `role="alert"`, as the other pages do.
