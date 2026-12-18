import { CodeBlock, InlineCode } from "../components/code-block.js";
import { DocPage, Prose, Section } from "../components/doc-page.js";

export function InstallationPage() {
  return (
    <DocPage
      eyebrow="Getting started"
      title="Installation"
      description="Add TIBEB to a React 19 application that uses Tailwind CSS v4, with Vite or Next.js."
    >
      <Section title="1. Add the packages">
        <Prose>
          <p>
            Packages are distributed from the private TIBEB repository. Inside the monorepo, depend
            on them with the workspace protocol. Outside it, install them from the private registry
            once package publishing is enabled.
          </p>
        </Prose>
        <CodeBlock
          label="Install command"
          code={`pnpm add @tibeb-ui/ui @tibeb-ui/themes @tibeb-ui/utils
# optional component packages
pnpm add @tibeb-ui/navigation @tibeb-ui/feedback @tibeb-ui/overlays @tibeb-ui/forms
pnpm add @tibeb-ui/tables @tibeb-ui/charts @tibeb-ui/data-display @tibeb-ui/editor
pnpm add @tibeb-ui/dashboard
pnpm add @tibeb-ui/layouts @tibeb-ui/pages @tibeb-ui/blocks
# peer dependencies
pnpm add react react-dom
pnpm add -D tailwindcss @tailwindcss/vite`}
        />
      </Section>

      <Section
        title="2. Connect Tailwind CSS"
        description="TIBEB ships source-mapped utility classes, not a precompiled stylesheet. Your Tailwind build generates exactly the classes your app and the TIBEB components use."
      >
        <CodeBlock
          label="src/styles.css"
          code={`@import "tailwindcss";

/* Maps TIBEB design tokens to utilities such as bg-primary and h-control-md. */
@import "@tibeb-ui/themes/tailwind.css";

/* Tells Tailwind to scan the TIBEB component sources. Add one line per UI package. */
@import "@tibeb-ui/ui/styles.css";
@import "@tibeb-ui/navigation/styles.css";
@import "@tibeb-ui/feedback/styles.css";
/* …and the same for each optional package you install, e.g. */
@import "@tibeb-ui/charts/styles.css";
@import "@tibeb-ui/editor/styles.css";
@import "@tibeb-ui/dashboard/styles.css";
@import "@tibeb-ui/layouts/styles.css";
@import "@tibeb-ui/pages/styles.css";
@import "@tibeb-ui/blocks/styles.css";`}
        />
        <Prose>
          <p>
            Each UI package exposes a <InlineCode>styles.css</InlineCode> that registers its sources
            with an <InlineCode>@source</InlineCode> directive, so you never maintain paths into{" "}
            <InlineCode>node_modules</InlineCode>.
          </p>
        </Prose>
      </Section>

      <Section title="3. Apply a theme">
        <CodeBlock
          label="src/main.tsx"
          code={`import { createTheme, ThemeProvider } from "@tibeb-ui/themes";
import { Button } from "@tibeb-ui/ui";
import "./styles.css";

const theme = createTheme({ preset: "modern-saas" });

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <Button>Get started</Button>
    </ThemeProvider>
  );
}`}
        />
      </Section>

      <Section
        title="4. Prevent a flash of the wrong mode"
        description="Apply the stored light or dark preference before the first paint."
      >
        <Prose>
          <p>Vite: inject the script into index.html with a tiny plugin.</p>
        </Prose>
        <CodeBlock
          label="vite.config.ts"
          code={`import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { getThemeScript } from "@tibeb-ui/themes";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "tibeb-theme-script",
      transformIndexHtml: () => [
        { tag: "script", children: getThemeScript(), injectTo: "head-prepend" },
      ],
    },
  ],
});`}
        />
        <Prose>
          <p>Next.js App Router: render the script in the root layout.</p>
        </Prose>
        <CodeBlock
          label="app/layout.tsx"
          code={`import { createTheme, ThemeProvider, ThemeScript } from "@tibeb-ui/themes";
import "./globals.css";

const theme = createTheme({ preset: "corporate" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </body>
    </html>
  );
}`}
        />
      </Section>

      <Section title="Without JavaScript theming">
        <Prose>
          <p>
            For static pages, import the default theme as plain CSS variables instead of rendering{" "}
            <InlineCode>ThemeProvider</InlineCode>. Add the <InlineCode>dark</InlineCode> class to{" "}
            <InlineCode>{"<html>"}</InlineCode> for dark mode.
          </p>
        </Prose>
        <CodeBlock label="CSS-only setup" code={`@import "@tibeb-ui/themes/tokens.css";`} />
      </Section>

      <Section title="Requirements">
        <ul className="max-w-content list-disc space-y-2 ps-6">
          <li>React 19 and React DOM 19.</li>
          <li>Tailwind CSS 4.1 or newer.</li>
          <li>An ESM bundler (Vite, Next.js, or any tool that understands package exports).</li>
        </ul>
      </Section>
    </DocPage>
  );
}
