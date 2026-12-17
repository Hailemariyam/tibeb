---
"@tibeb/pages": minor
"@tibeb/tables": minor
"@tibeb/overlays": minor
---

Application pages for managing records, and a card grid for data tables.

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
