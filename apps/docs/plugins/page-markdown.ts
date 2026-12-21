import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { packagesIn, stylesheetsFor } from "../src/components/packages.js";

/** A sidebar page and where its component lives. */
export interface PageSource {
  path: string;
  title: string;
  group: string;
  description: string;
  /** Absolute path of the page's .tsx file. */
  file: string;
  /** The exported function that renders the page. */
  exportName: string;
}

/** Elements whose content reads as part of a sentence. */
const INLINE = new Set([
  "a",
  "b",
  "br",
  "code",
  "em",
  "i",
  "InlineCode",
  "Kbd",
  "kbd",
  "Link",
  "span",
  "strong",
]);

interface Context {
  srcDir: string;
  source: ts.SourceFile;
}

/**
 * Renders a docs page as Markdown from its source: the title, description, every section with
 * its prose, the examples' full source code, the props tables and the accessibility notes. Live
 * demos that only exist as components (a contrast table, say) are left out.
 */
export function pageToMarkdown(page: PageSource, srcDir: string, siteUrl: string): string {
  const text = readFileSync(page.file, "utf8");
  const source = ts.createSourceFile(
    page.file,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const context: Context = { srcDir, source };
  const docPage = findDocPage(source, page.exportName);
  const body = docPage && ts.isJsxElement(docPage) ? blocks(docPage.children, context) : [];
  return [`# ${page.title}`, page.description, `Live page: ${siteUrl}#${page.path}`, ...body]
    .filter((block) => block.trim() !== "")
    .join("\n\n")
    .concat("\n");
}

function findDocPage(source: ts.SourceFile, exportName: string): ts.JsxElement | undefined {
  let found: ts.JsxElement | undefined;
  const visit = (node: ts.Node, inside: boolean) => {
    if (found) return;
    const isPage = ts.isFunctionDeclaration(node) && node.name?.text === exportName;
    if ((inside || isPage) && ts.isJsxElement(node) && tagName(node) === "DocPage") {
      found = node;
      return;
    }
    ts.forEachChild(node, (child) => visit(child, inside || isPage));
  };
  visit(source, false);
  return found;
}

function tagName(node: ts.JsxElement | ts.JsxSelfClosingElement): string {
  const tag = ts.isJsxElement(node) ? node.openingElement.tagName : node.tagName;
  return tag.getText();
}

function attributes(node: ts.JsxElement | ts.JsxSelfClosingElement): ts.JsxAttributes {
  return ts.isJsxElement(node) ? node.openingElement.attributes : node.attributes;
}

/** The expression of an attribute: `name="x"` gives the string literal, `name={x}` gives x. */
function attribute(
  node: ts.JsxElement | ts.JsxSelfClosingElement,
  name: string,
): ts.Expression | undefined {
  for (const property of attributes(node).properties) {
    if (!ts.isJsxAttribute(property) || property.name.getText() !== name) continue;
    const value = property.initializer;
    if (!value) return undefined;
    if (ts.isStringLiteral(value)) return value;
    if (ts.isJsxExpression(value)) return value.expression;
    return value as ts.Expression;
  }
  return undefined;
}

/** A string an expression stands for, when it is known without running the code. */
function staticString(expression: ts.Node | undefined, context: Context): string | undefined {
  if (!expression) return undefined;
  if (ts.isParenthesizedExpression(expression)) return staticString(expression.expression, context);
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) {
    return expression.text;
  }
  if (ts.isTemplateExpression(expression)) {
    // Keep the literal parts; ${...} values are only known at run time.
    return [expression.head.text, ...expression.templateSpans.map((span) => span.literal.text)]
      .join("")
      .trim();
  }
  if (ts.isIdentifier(expression)) {
    const declaration = findConst(context.source, expression.text);
    return declaration ? staticString(declaration, context) : undefined;
  }
  if (
    ts.isCallExpression(expression) &&
    ts.isPropertyAccessExpression(expression.expression) &&
    expression.expression.name.text === "join" &&
    ts.isArrayLiteralExpression(expression.expression.expression)
  ) {
    const separator = staticString(expression.arguments[0], context) ?? ",";
    const parts = expression.expression.expression.elements.map((element) =>
      staticString(element, context),
    );
    return parts.every((part) => part !== undefined) ? parts.join(separator) : undefined;
  }
  return undefined;
}

function findConst(source: ts.SourceFile, name: string): ts.Expression | undefined {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      if (ts.isIdentifier(declaration.name) && declaration.name.text === name) {
        return declaration.initializer;
      }
    }
  }
  return undefined;
}

/** Text of a description or note that may be a string or JSX. */
function richText(expression: ts.Node | undefined, context: Context): string {
  if (!expression) return "";
  const text = staticString(expression, context);
  if (text !== undefined) return text;
  if (ts.isParenthesizedExpression(expression)) return richText(expression.expression, context);
  if (ts.isJsxElement(expression) || ts.isJsxFragment(expression)) {
    return blocks(expression.children, context).join("\n\n");
  }
  if (ts.isJsxSelfClosingElement(expression)) return inline([expression], context);
  return "";
}

function isInline(node: ts.JsxChild): boolean {
  if (ts.isJsxText(node)) return true;
  if (ts.isJsxExpression(node)) return true;
  if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) return INLINE.has(tagName(node));
  return false;
}

const ENTITIES: Record<string, string> = {
  amp: "&",
  apos: "'",
  quot: '"',
  lt: "<",
  gt: ">",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  ldquo: "“",
  rdquo: "”",
  mdash: "—",
  ndash: "–",
  hellip: "…",
};

/** JSX text keeps HTML entities as written, such as &apos; for an apostrophe. */
function decodeEntities(text: string): string {
  return text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (entity, code: string) => {
    if (code.startsWith("#x") || code.startsWith("#X")) {
      return String.fromCodePoint(Number.parseInt(code.slice(2), 16));
    }
    if (code.startsWith("#")) return String.fromCodePoint(Number(code.slice(1)));
    return ENTITIES[code.toLowerCase()] ?? entity;
  });
}

function inline(nodes: readonly ts.JsxChild[], context: Context): string {
  let out = "";
  for (const node of nodes) {
    if (ts.isJsxText(node)) {
      out += decodeEntities(node.text.replace(/\s+/g, " "));
    } else if (ts.isJsxExpression(node)) {
      const text = staticString(node.expression, context);
      if (text !== undefined) out += text;
    } else if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const name = tagName(node);
      const children = ts.isJsxElement(node) ? inline(node.children, context).trim() : "";
      if (name === "br") out += " ";
      else if (["code", "InlineCode", "Kbd", "kbd"].includes(name)) out += `\`${children}\``;
      else if (name === "strong" || name === "b") out += `**${children}**`;
      else if (name === "em" || name === "i") out += `*${children}*`;
      else if (name === "a" || name === "Link") {
        const href = staticString(attribute(node, "href"), context);
        out += href ? `[${children}](${href})` : children;
      } else out += children;
    } else if (ts.isJsxFragment(node)) {
      out += inline(node.children, context);
    }
  }
  return out.replace(/ {2,}/g, " ");
}

function blocks(nodes: readonly ts.JsxChild[], context: Context): string[] {
  const out: string[] = [];
  let run: ts.JsxChild[] = [];
  const flush = () => {
    const text = inline(run, context).trim();
    if (text) out.push(text);
    run = [];
  };
  for (const node of nodes) {
    if (isInline(node)) {
      run.push(node);
      continue;
    }
    flush();
    if (ts.isJsxFragment(node)) out.push(...blocks(node.children, context));
    else if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      out.push(...element(node, context));
    }
  }
  flush();
  return out;
}

/** The source of the example a node names with `name`, as a fenced code block. */
function exampleFence(node: ts.JsxElement | ts.JsxSelfClosingElement, context: Context): string[] {
  const exampleName = staticString(attribute(node, "name"), context);
  if (!exampleName) return [];
  const file = join(context.srcDir, "examples", `${exampleName}.tsx`);
  if (!existsSync(file)) return [];
  return [fence(readFileSync(file, "utf8"), "tsx", `Example: ${exampleName}`)];
}

function element(node: ts.JsxElement | ts.JsxSelfClosingElement, context: Context): string[] {
  const name = tagName(node);
  const children = ts.isJsxElement(node) ? node.children : [];
  switch (name) {
    case "Section": {
      const title = staticString(attribute(node, "title"), context) ?? "";
      const description = richText(attribute(node, "description"), context);
      return [`## ${title}`, description, ...blocks(children, context)];
    }
    case "Example":
    case "ChartCard":
      return exampleFence(node, context);
    case "BlockPreview": {
      // A block preview is its own section: a heading, a description and the block's source.
      const title = staticString(attribute(node, "title"), context) ?? "";
      const description = richText(attribute(node, "description"), context);
      return [`## ${title}`, description, ...exampleFence(node, context)];
    }
    case "ImportSection": {
      const code = staticString(attribute(node, "code"), context) ?? "";
      return importSection(code);
    }
    case "PropsTable":
      return propsTable(node, context);
    case "AccessibilityNotes": {
      const items = attribute(node, "items");
      if (!items || !ts.isArrayLiteralExpression(items)) return [];
      const list = items.elements.map(
        (item) => `- ${richText(item, context).replace(/\n+/g, " ")}`,
      );
      return ["## Accessibility", list.join("\n")];
    }
    case "CodeBlock": {
      const code = staticString(attribute(node, "code"), context);
      if (code === undefined) return [];
      const language = staticString(attribute(node, "language"), context) ?? "tsx";
      const title = staticString(attribute(node, "title"), context);
      return [fence(code, language, title)];
    }
    // Calls to action and live controls read as noise without the page around them.
    case "Button":
    case "IconButton":
    case "PageArrows":
      return [];
    case "CardTitle":
      return [`**${inline(children, context).trim()}**`];
    case "table":
      return table(node, context);
    case "ul":
    case "ol":
      return [
        children
          .filter((child) => ts.isJsxElement(child) && tagName(child) === "li")
          .map((child, index) => {
            const marker = name === "ol" ? `${index + 1}.` : "-";
            const text = ts.isJsxElement(child) ? inline(child.children, context).trim() : "";
            return `${marker} ${text}`;
          })
          .join("\n"),
      ];
    case "h3":
    case "h4":
      return [`${name === "h3" ? "###" : "####"} ${inline(children, context).trim()}`];
    case "p":
      return [inline(children, context).trim()];
    default:
      return blocks(children, context);
  }
}

/**
 * A table whose rows are written out in the source. Tables built with `.map()` only have their
 * rows at run time, so they are left out rather than shown as a lone header.
 */
function table(node: ts.JsxElement | ts.JsxSelfClosingElement, context: Context): string[] {
  const rows: string[][] = [];
  const visit = (child: ts.Node) => {
    if (ts.isJsxElement(child) && tagName(child) === "tr") {
      rows.push(
        child.children
          .filter(
            (cell): cell is ts.JsxElement =>
              ts.isJsxElement(cell) && ["th", "td"].includes(tagName(cell)),
          )
          .map((cell) => inline(cell.children, context).replace(/\|/g, "\\|").trim()),
      );
      return;
    }
    // Rows inside {...} come from code such as .map(); their cells are not known here.
    if (ts.isJsxExpression(child)) return;
    ts.forEachChild(child, visit);
  };
  visit(node);
  if (rows.length < 2 || !rows[0]?.length) return [];
  const [head, ...body] = rows as [string[], ...string[][]];
  return [
    [
      `| ${head.join(" | ")} |`,
      `| ${head.map(() => "---").join(" | ")} |`,
      ...body.map((row) => `| ${row.join(" | ")} |`),
    ].join("\n"),
  ];
}

function fence(code: string, language: string, title?: string): string {
  const lang = language === "shell" ? "bash" : language;
  const ticks = code.includes("```") ? "````" : "```";
  const label = title ? `${title}\n\n` : "";
  return `${label}${ticks}${lang}\n${code.trimEnd()}\n${ticks}`;
}

function importSection(code: string): string[] {
  const packages = packagesIn(code);
  const styled = stylesheetsFor(packages);
  const out: string[] = [];
  if (packages.length > 0) {
    out.push("## Installation", fence(`pnpm add ${packages.join(" ")}`, "bash"));
    if (styled.length > 0) {
      const css = [
        '@import "tailwindcss";',
        '@import "@tibeb-ui/themes/tailwind.css";',
        ...styled.map((name) => `@import "${name}/styles.css";`),
      ].join("\n");
      out.push("Then import the styles once in your CSS:", fence(css, "css", "globals.css"));
    }
  }
  out.push("## Usage", fence(code, "tsx"));
  return out;
}

function propsTable(node: ts.JsxElement | ts.JsxSelfClosingElement, context: Context): string[] {
  const caption = staticString(attribute(node, "caption"), context);
  const rows = attribute(node, "rows");
  if (!rows || !ts.isArrayLiteralExpression(rows)) return [];
  const cell = (value: string | undefined) =>
    (value ?? "").replace(/\|/g, "\\|").replace(/\s+/g, " ").trim() || "—";
  const lines = rows.elements.flatMap((row) => {
    if (!ts.isObjectLiteralExpression(row)) return [];
    const field = (key: string) => {
      const property = row.properties.find(
        (candidate): candidate is ts.PropertyAssignment =>
          ts.isPropertyAssignment(candidate) && candidate.name.getText() === key,
      );
      return property ? richText(property.initializer, context) : undefined;
    };
    return [
      `| \`${cell(field("name"))}\` | \`${cell(field("type"))}\` | ${cell(field("default"))} | ${cell(field("description"))} |`,
    ];
  });
  return [
    caption ? `### ${caption}` : "",
    ["| Prop | Type | Default | Description |", "| --- | --- | --- | --- |", ...lines].join("\n"),
  ];
}

/**
 * The llms.txt index (https://llmstxt.org): what TIBEB is, then every page as a link to its
 * Markdown version with its description, grouped like the sidebar.
 */
export function llmsIndex(pages: PageSource[], siteUrl: string): string {
  const groups = new Map<string, PageSource[]>();
  for (const page of pages) groups.set(page.group, [...(groups.get(page.group) ?? []), page]);
  const sections = [...groups].map(
    ([group, items]) =>
      `## ${group}\n\n${items
        .map((page) => `- [${page.title}](${markdownUrl(page.path, siteUrl)}): ${page.description}`)
        .join("\n")}`,
  );
  return [
    "# TIBEB",
    "> Accessible React components for Tailwind CSS v4: themeable from one configuration, right-to-left and Ethiopic ready, and checked against WCAG 2.2 AA. MIT licensed and published on npm as @tibeb-ui/* packages.",
    "Every page below is Markdown. Component pages list the package to install, the import, each example's full source, the props and accessibility notes. Start with Installation. Components only read semantic theme tokens (bg-primary, text-muted-foreground, border-input), so never hard-code colors.",
    ...sections,
    `## Optional\n\n- [Full documentation](${siteUrl}llms-full.txt): every page above in one file\n- [Source code](https://github.com/Hailemariyam/tibeb): the monorepo on GitHub`,
  ].join("\n\n");
}

/** Where a page's Markdown is served: "/components/button" → "<site>md/components/button.md". */
export function markdownUrl(path: string, siteUrl: string): string {
  return `${siteUrl}md${path}.md`;
}
