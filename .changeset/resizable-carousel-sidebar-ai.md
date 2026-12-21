---
"@tibeb-ui/ai": minor
"@tibeb-ui/layouts": minor
"@tibeb-ui/data-display": minor
"@tibeb-ui/dashboard": minor
---

Resizable panels, a carousel, a composable sidebar, a code block and a new AI package.

- **New package `@tibeb-ui/ai`**: chat and assistant components that render what any model or
  AI SDK returns. `Conversation` is a live log that stays pinned to the newest message and
  offers "Scroll to latest" when the reader scrolls up. `Message`, `MessageContent` and
  `MessageActions` lay out a turn. `MessageResponse` renders Markdown as React elements, never
  as HTML, including half-written Markdown while a reply streams (headings, lists, tables, safe
  links and fenced code). `PromptInput` sends on Enter but never while an input method is
  composing (Amharic, Japanese), switches between send, stop and retry by `status`, and takes
  attachments. `Reasoning`, `Tool`, `Sources`, `Suggestions` and `Loader` cover thinking, tool
  calls, citations, starter prompts and waiting.
- **`@tibeb-ui/layouts`**: `ResizablePanelGroup`, `ResizablePanel` and `ResizableHandle` on
  react-resizable-panels, horizontal or vertical, with an optional grip, keyboard resizing,
  right-to-left support and an `autoSaveId` that remembers the layout.
- **`@tibeb-ui/data-display`**: `Carousel` on Embla, with previous/next buttons inside, outside
  or inline, dots, vertical slides, arrow-key navigation, "Slide 2 of 5" announcements and
  instant moves under reduced motion. `CodeBlock` and `CodeBlockGroup` highlight code as React
  elements (no injected HTML), with file names, line numbers, highlighted lines, wrapping, tabs
  and a copy button.
- **`@tibeb-ui/dashboard`**: a composable `Sidebar` (`SidebarProvider`, `Sidebar`,
  `SidebarTrigger`, `SidebarRail`, `SidebarInset`, groups, menus, sub-menus, badges, actions and
  skeletons) that collapses off-canvas or to icons with tooltips, opens as a drawer on phones,
  remembers its state when given a `storageKey`, and toggles with ⌘B or Ctrl+B.
