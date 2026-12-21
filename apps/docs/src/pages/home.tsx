import { Badge, Button } from "@tibeb-ui/ui";
import { ArrowRight, Blocks, Bot, Contrast, Languages, Package, Palette } from "lucide-react";
import { Showcase } from "../home/showcase.js";
import { href } from "../router.js";

const reasons = [
  {
    icon: Contrast,
    title: "Accessible, and measured",
    detail:
      "Every theme preset passes an automated WCAG 2.2 AA contrast audit in light and dark mode, and every docs page is scanned with axe.",
  },
  {
    icon: Languages,
    title: "Every language, every direction",
    detail:
      "Ethiopic script and calendar, right-to-left layouts and localized numbers are built in, not bolted on.",
  },
  {
    icon: Package,
    title: "Install, or copy the source",
    detail:
      "Nineteen versioned npm packages that get fixes with a version bump, and every example also installs with npx shadcn add.",
  },
  {
    icon: Palette,
    title: "One theme object",
    detail:
      "Eleven presets, custom modes, density and radius. Restyle the whole product without touching a component.",
  },
  {
    icon: Blocks,
    title: "Beyond primitives",
    detail:
      "Data tables, charts, kanban, rich text and Ethiopian-calendar pickers, plus ready pages and a complete admin template.",
  },
  {
    icon: Bot,
    title: "Ready for AI",
    detail:
      "Chat components that stream Markdown safely, and llms.txt plus a Markdown copy of every page for your coding assistant.",
  },
];

export function HomePage() {
  return (
    <div>
      <section className="mx-auto flex max-w-4xl flex-col items-center gap-5 px-6 pt-14 pb-12 text-center md:pt-20 lg:pt-24">
        <Badge
          asChild
          tone="neutral"
          appearance="soft"
          size="lg"
          className="h-auto min-h-7 max-w-full gap-1.5 py-1 text-center font-medium whitespace-normal"
        >
          <a href={href("/ai/chat")}>
            New: AI chat components, Sidebar and npx shadcn add
            <ArrowRight aria-hidden="true" className="rtl:rotate-180" />
          </a>
        </Badge>
        <h1
          id="page-title"
          tabIndex={-1}
          className="text-4xl leading-[1.1] font-semibold tracking-tighter text-balance outline-none sm:text-5xl lg:text-6xl"
        >
          Beautiful components, accessible in every language
        </h1>
        <p className="max-w-2xl text-base text-balance text-muted-foreground sm:text-lg">
          TIBEB (<span lang="am">ጥበብ</span>) is a React design system with themes you can measure,
          components you install, and pages and templates ready to ship.
        </p>
        <div className="flex flex-wrap justify-center gap-2 pt-1">
          <Button asChild size="lg">
            <a href={href("/getting-started/installation")}>Get started</a>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <a href={href("/components")}>Browse components</a>
          </Button>
        </div>
      </section>

      <section aria-labelledby="showcase-heading" className="border-y bg-muted/50 py-10 md:py-14">
        <h2 id="showcase-heading" className="sr-only">
          Component showcase
        </h2>
        <div className="mx-auto max-w-[90rem] px-4 lg:px-8">
          <Showcase />
        </div>
      </section>

      <section aria-labelledby="reasons-heading" className="mx-auto max-w-6xl px-6 py-16 md:py-24">
        <div className="mx-auto mb-12 max-w-2xl text-center">
          <h2
            id="reasons-heading"
            className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Why teams choose TIBEB
          </h2>
          <p className="mt-3 text-base text-balance text-muted-foreground sm:text-lg">
            The polish of a modern component library, with the guarantees a product needs.
          </p>
        </div>
        <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((reason) => (
            <li key={reason.title} className="space-y-2">
              <span className="grid size-9 place-items-center rounded-lg border bg-surface shadow-xs">
                <reason.icon aria-hidden="true" className="size-4" />
              </span>
              <h3 className="pt-2 font-semibold">{reason.title}</h3>
              <p className="text-sm leading-6 text-muted-foreground">{reason.detail}</p>
            </li>
          ))}
        </ul>
        <div className="mt-14 flex justify-center">
          <Button asChild variant="outline" endIcon={<ArrowRight className="rtl:rotate-180" />}>
            <a href={href("/introduction")}>Read the introduction</a>
          </Button>
        </div>
      </section>
    </div>
  );
}
