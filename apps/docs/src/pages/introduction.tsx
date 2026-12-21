import { Badge, Button, Card, CardDescription, CardHeader, CardTitle } from "@tibeb-ui/ui";
import { ArrowRight, Blocks, Palette, ShieldCheck } from "lucide-react";
import { InlineCode } from "../components/code-block.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";
import { href } from "../router.js";
import { ScrollRegion } from "../components/scroll-region.js";

const packages = [
  {
    name: "@tibeb-ui/core",
    purpose: "Shared types, component contracts and theme interfaces",
    phase: 1,
  },
  {
    name: "@tibeb-ui/utils",
    purpose: "Class merging, locale-aware formatting, type-safe helpers",
    phase: 1,
  },
  {
    name: "@tibeb-ui/hooks",
    purpose: "Controllable state, media queries, disclosure, clipboard",
    phase: 1,
  },
  {
    name: "@tibeb-ui/themes",
    purpose: "Design tokens, 11 presets, theme engine and contrast audit",
    phase: 1,
  },
  {
    name: "@tibeb-ui/ui",
    purpose: "Foundational components: actions, form controls, overlays, layout, data display",
    phase: 2,
  },
  {
    name: "@tibeb-ui/navigation",
    purpose: "Tabs, breadcrumbs, pagination, stepper, navigation menus and menubar",
    phase: 2,
  },
  { name: "@tibeb-ui/feedback", purpose: "Alerts and toasts", phase: 2 },
  {
    name: "@tibeb-ui/overlays",
    purpose: "Popover, hover card, drawer, confirm dialog, command palette, context menu",
    phase: 3,
  },
  {
    name: "@tibeb-ui/forms",
    purpose:
      "Validated and multi-step forms, date and time pickers, combobox, cascading select, color picker, rating, file uploads",
    phase: 3,
  },
  {
    name: "@tibeb-ui/editor",
    purpose: "Rich text editor: self-hosted TinyMCE that follows the theme",
    phase: 3,
  },
  {
    name: "@tibeb-ui/tables",
    purpose: "Data tables with sorting, search, filters, paging and bulk actions",
    phase: 3,
  },
  { name: "@tibeb-ui/charts", purpose: "Line, area, bar, composed and donut charts", phase: 3 },
  {
    name: "@tibeb-ui/data-display",
    purpose: "Carousel, code block, tree view, virtualized list, gallery, kanban and timeline",
    phase: 3,
  },
  { name: "@tibeb-ui/sound", purpose: "Opt-in interface sounds with a mute preference", phase: 3 },
  {
    name: "@tibeb-ui/dashboard",
    purpose: "A composable sidebar, and app shells from configuration with header and widgets",
    phase: 5,
  },
  {
    name: "@tibeb-ui/layouts · pages · blocks",
    purpose:
      "Website, auth and status frames; authentication, error and landing pages; website sections",
    phase: 6,
  },
  {
    name: "@tibeb-ui/ai",
    purpose: "Chat: conversation, streaming Markdown, prompt input, reasoning and tool calls",
    phase: 6,
  },
  { name: "templates/*", purpose: "E-commerce, SaaS, ERP, CRM, restaurant and more", phase: 7 },
  { name: "@tibeb-ui/cli", purpose: "create-tibeb-app project generator", phase: 9 },
];

const phases = [
  ["Foundation", "complete"],
  ["Basic component library", "complete"],
  ["Advanced component library", "complete"],
  ["Design system engine", "complete"],
  ["Dashboard engine", "complete"],
  ["Page and block library", "partly delivered"],
  ["Industry templates", "planned"],
  ["Documentation and playground", "partly delivered"],
  ["CLI and project generator", "planned"],
  ["Stabilization and 1.0 release", "planned"],
] as const;

const statusTone = {
  complete: "success",
  "in progress": "primary",
  "partly delivered": "info",
  planned: "neutral",
} as const;

export function IntroductionPage() {
  return (
    <DocPage
      eyebrow="Getting started"
      title={
        <>
          TIBEB{" "}
          <span lang="am" className="text-muted-foreground">
            ጥበብ
          </span>
        </>
      }
      description="A modular, configurable frontend engineering foundation for React, TypeScript and Tailwind CSS. Craftsmanship meets technology."
    >
      <div className="flex flex-wrap gap-3">
        <Button asChild endIcon={<ArrowRight className="rtl:rotate-180" />}>
          <a href={href("/getting-started/installation")}>Get started</a>
        </Button>
        <Button asChild variant="outline">
          <a href={href("/getting-started/theming")}>Explore theming</a>
        </Button>
      </div>

      <Section
        title="Build once. Configure everywhere. Reuse intelligently."
        description="Every component, page and template is designed for reuse rather than tied to one project."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <Palette aria-hidden="true" className="mb-2 size-6 text-primary" />
              <CardTitle>Configurable</CardTitle>
              <CardDescription>
                Components read semantic design tokens, so one theme object restyles an entire
                application without touching a component.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <ShieldCheck aria-hidden="true" className="mb-2 size-6 text-primary" />
              <CardTitle>Accessible by default</CardTitle>
              <CardDescription>
                Targets WCAG 2.2 AA. Every preset passes an automated contrast audit in light and
                dark mode before it can ship.
              </CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <Blocks aria-hidden="true" className="mb-2 size-6 text-primary" />
              <CardTitle>Independent packages</CardTitle>
              <CardDescription>
                Install only what you need. Nothing assumes a backend, a router or a project
                structure.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </Section>

      <Section
        title="Packages"
        description="The monorepo grows phase by phase. Packages appear when they are ready, never as empty placeholders."
      >
        <ScrollRegion label="Package status">
          <table className="w-full min-w-[36rem] text-sm">
            <caption className="sr-only">TIBEB packages and their status</caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className="px-4 py-2.5 text-start font-medium">
                  Package
                </th>
                <th scope="col" className="px-4 py-2.5 text-start font-medium">
                  Purpose
                </th>
                <th scope="col" className="px-4 py-2.5 text-start font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {packages.map((pkg) => (
                <tr key={pkg.name} className="border-t">
                  <th scope="row" className="px-4 py-3 text-start font-normal whitespace-nowrap">
                    <InlineCode>{pkg.name}</InlineCode>
                  </th>
                  <td className="px-4 py-3">{pkg.purpose}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {pkg.phase <= 6 ? (
                      <Badge tone="success">Available</Badge>
                    ) : (
                      <Badge>Phase {pkg.phase}</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollRegion>
      </Section>

      <Section title="Roadmap">
        <ol className="grid gap-2 sm:grid-cols-2">
          {phases.map(([name, status], index) => (
            <li
              key={name}
              className="flex items-center justify-between gap-3 rounded-lg border bg-surface px-4 py-3 text-surface-foreground"
            >
              <span>
                <span className="me-2 text-muted-foreground tabular-nums">{index + 1}.</span>
                {name}
              </span>
              <Badge tone={statusTone[status]} size="sm">
                {status}
              </Badge>
            </li>
          ))}
        </ol>
        <Prose>
          <p className="text-sm text-muted-foreground">
            The theme engine, all ten presets, density and radius shipped with the foundation, and
            this site, with a live example for every component, is the start of the Phase 8
            documentation platform.
          </p>
        </Prose>
      </Section>
    </DocPage>
  );
}
