import { useTheme } from "@tibeb-ui/themes";
import { Button, Input } from "@tibeb-ui/ui";
import { InlineCode } from "../components/code-block.js";
import { DocPage, Section } from "../components/doc-page.js";

function TokenTable({ caption, rows }: { caption: string; rows: [string, string, string][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-muted">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Utility
            </th>
            <th scope="col" className="px-4 py-2.5 text-start font-medium">
              Variable
            </th>
            <th scope="col" className="px-4 py-2.5 text-end font-medium">
              Value
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([utility, variable, value]) => (
            <tr key={variable} className="border-t">
              <th scope="row" className="px-4 py-2.5 text-start font-normal">
                <InlineCode>{utility}</InlineCode>
              </th>
              <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{variable}</td>
              <td className="px-4 py-2.5 text-end font-mono text-xs">{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LayoutPage() {
  const { theme } = useTheme();
  const { density, layout } = theme;

  return (
    <DocPage
      eyebrow="Foundations"
      title="Density & layout"
      description={
        <>
          Density scales control heights and component spacing together. The {theme.label} theme is
          currently <InlineCode>{density.density}</InlineCode>.
        </>
      }
    >
      <Section
        title="Control heights"
        description="Buttons, inputs and other controls share these heights so they line up in any density."
      >
        <div className="grid gap-3 rounded-xl border bg-surface p-6">
          {(["sm", "md", "lg"] as const).map((size) => (
            <div key={size} className="flex items-center gap-2">
              <Input
                size={size}
                aria-label={`Search, ${size} control`}
                placeholder="Search invoices"
                className="max-w-64 min-w-0"
              />
              <Button size={size} variant="outline">
                Filter
              </Button>
              <Button size={size}>h-control-{size}</Button>
            </div>
          ))}
        </div>
        <TokenTable
          caption="Density tokens"
          rows={[
            ["h-control-sm", "--tb-control-sm", density.controlHeightSm],
            ["h-control-md", "--tb-control-md", density.controlHeightMd],
            ["h-control-lg", "--tb-control-lg", density.controlHeightLg],
            ["p-card", "--tb-card-padding", density.cardPadding],
            ["px-gutter", "--tb-page-gutter", density.pageGutter],
            ["gap-section", "--tb-section-gap", density.sectionGap],
          ]}
        />
      </Section>

      <Section title="Layout">
        <TokenTable
          caption="Layout tokens"
          rows={[
            ["max-w-page", "--tb-container-width", layout.containerWidth],
            ["max-w-content", "--tb-content-width", layout.contentWidth],
            ["w-sidebar", "--tb-sidebar-width", layout.sidebarWidth],
            ["w-sidebar-collapsed", "--tb-sidebar-collapsed-width", layout.sidebarCollapsedWidth],
            ["h-header", "--tb-header-height", layout.headerHeight],
          ]}
        />
      </Section>

      <Section
        title="Breakpoints"
        description="TIBEB uses the Tailwind CSS defaults. Media queries cannot read CSS variables, so breakpoints are fixed at build time and exposed in the theme for JavaScript."
      >
        <ul className="flex flex-wrap gap-2">
          {Object.entries(layout.breakpoints).map(([name, px]) => (
            <li key={name} className="rounded-md border bg-surface px-3 py-1.5 text-sm">
              <InlineCode>{name}</InlineCode> {px}px
            </li>
          ))}
        </ul>
      </Section>
    </DocPage>
  );
}
