---
"@tibeb/ui": minor
"@tibeb/navigation": minor
"@tibeb/feedback": minor
"@tibeb/themes": minor
---

Phase 2 basic component library.

- `@tibeb/ui` adds IconButton, Label, Input, Textarea, Checkbox, RadioGroup, Switch, Slider,
  Select, Avatar, Heading, Text, Separator, AspectRatio, Skeleton, Progress, Dialog,
  DropdownMenu and Tooltip.
- New `@tibeb/navigation` package: Tabs, Breadcrumb and Pagination (with `getPaginationItems`).
- New `@tibeb/feedback` package: Alert, and Toast with `<Toaster />` and the `toast()` API.
- `@tibeb/themes/tailwind.css` adds motion utilities (`animate-fade-in`, `animate-scale-in`,
  `animate-toast-in`, …) and `bg-scrim`, overridable with `--tb-scrim`.

Import the new packages' `styles.css` after `@tibeb/ui/styles.css` so Tailwind generates their
classes.
