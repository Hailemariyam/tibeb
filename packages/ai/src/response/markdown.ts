/**
 * A small Markdown parser for model output. It understands the subset assistants write
 * (paragraphs, headings, emphasis, inline code, links, lists, quotes, rules, fenced code and
 * GitHub tables) and is forgiving about text that is still streaming in: an unclosed code fence
 * is code, and an unclosed `**bold` or `` `code `` runs to the end of the paragraph.
 *
 * It returns a tree of plain objects. Nothing here produces HTML, so rendering the tree with
 * React keeps every character escaped.
 */

export type MarkdownInline =
  | { type: "text"; value: string }
  | { type: "break" }
  | { type: "code"; value: string }
  | { type: "strong" | "emphasis" | "delete"; children: MarkdownInline[] }
  | { type: "link"; href: string; children: MarkdownInline[] };

export type MarkdownAlign = "start" | "center" | "end" | null;

export type MarkdownBlock =
  | { type: "paragraph"; children: MarkdownInline[] }
  | { type: "heading"; depth: 1 | 2 | 3 | 4 | 5 | 6; children: MarkdownInline[] }
  | { type: "code"; language: string | undefined; value: string; closed: boolean }
  | { type: "list"; ordered: boolean; start: number; items: MarkdownBlock[][] }
  | { type: "blockquote"; children: MarkdownBlock[] }
  | { type: "table"; align: MarkdownAlign[]; head: MarkdownInline[][]; rows: MarkdownInline[][][] }
  | { type: "rule" };

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)/;
const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?\s*#*\s*$/;
const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
const QUOTE = /^ {0,3}>/;
const LIST_ITEM = /^( *)([-*+]|\d{1,9}[.)])(?:\s+(.*))?$/;
const TABLE_DIVIDER = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;

/** Parses Markdown into blocks. Safe to call on every streamed chunk. */
export function parseMarkdown(source: string): MarkdownBlock[] {
  return parseBlocks(source.replace(/\r\n?/g, "\n").split("\n"));
}

function parseBlocks(lines: string[]): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (!line.trim()) {
      index++;
      continue;
    }

    const fence = FENCE.exec(line);
    if (fence) {
      const marker = fence[1] ?? "```";
      const closing = new RegExp(`^ {0,3}${marker[0] === "`" ? "`" : "~"}{${marker.length},}\\s*$`);
      const body: string[] = [];
      let closed = false;
      index++;
      while (index < lines.length) {
        const current = lines[index] ?? "";
        index++;
        if (closing.test(current)) {
          closed = true;
          break;
        }
        body.push(current);
      }
      blocks.push({
        type: "code",
        language: fence[2] || undefined,
        value: body.join("\n"),
        closed,
      });
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const depth = (heading[1] ?? "#").length as 1 | 2 | 3 | 4 | 5 | 6;
      blocks.push({ type: "heading", depth, children: parseInline(heading[2] ?? "") });
      index++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push({ type: "rule" });
      index++;
      continue;
    }

    if (QUOTE.test(line)) {
      const inner: string[] = [];
      while (index < lines.length && QUOTE.test(lines[index] ?? "")) {
        inner.push((lines[index] ?? "").replace(/^ {0,3}> ?/, ""));
        index++;
      }
      blocks.push({ type: "blockquote", children: parseBlocks(inner) });
      continue;
    }

    if (LIST_ITEM.test(line)) {
      index = parseList(lines, index, blocks);
      continue;
    }

    if (isTableStart(lines, index)) {
      index = parseTable(lines, index, blocks);
      continue;
    }

    const paragraph: string[] = [];
    while (index < lines.length) {
      const current = lines[index] ?? "";
      if (!current.trim() || (paragraph.length > 0 && startsBlock(lines, index))) break;
      paragraph.push(current.trim());
      index++;
    }
    blocks.push({ type: "paragraph", children: parseInline(paragraph.join("\n")) });
  }
  return blocks;
}

function startsBlock(lines: string[], index: number): boolean {
  const line = lines[index] ?? "";
  return (
    FENCE.test(line) ||
    HEADING.test(line) ||
    RULE.test(line) ||
    QUOTE.test(line) ||
    LIST_ITEM.test(line) ||
    isTableStart(lines, index)
  );
}

function indentOf(line: string): number {
  return line.length - line.trimStart().length;
}

function parseList(lines: string[], start: number, blocks: MarkdownBlock[]): number {
  const first = LIST_ITEM.exec(lines[start] ?? "");
  if (!first) return start + 1;
  const indent = (first[1] ?? "").length;
  const marker = first[2] ?? "-";
  const ordered = /\d/.test(marker);
  // Lines indented past the marker belong to the item (continuations and nested lists).
  const contentIndent = indent + marker.length + 1;
  const items: string[][] = [];
  let index = start;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const item = LIST_ITEM.exec(line);
    if (item && (item[1] ?? "").length <= indent + 1 && /\d/.test(item[2] ?? "") === ordered) {
      items.push([item[3] ?? ""]);
      index++;
      continue;
    }
    const current = items[items.length - 1];
    if (!current) break;
    if (!line.trim()) {
      // A blank line continues the list only if the list (or the item) goes on after it.
      const next = lines[index + 1];
      if (next === undefined || !next.trim()) break;
      const nextItem = LIST_ITEM.exec(next);
      const continues =
        indentOf(next) > indent ||
        (nextItem &&
          (nextItem[1] ?? "").length <= indent + 1 &&
          /\d/.test(nextItem[2] ?? "") === ordered);
      if (!continues) break;
      current.push("");
      index++;
      continue;
    }
    if (indentOf(line) > indent) {
      current.push(line.slice(Math.min(indentOf(line), contentIndent)));
      index++;
      continue;
    }
    // A lazy continuation of the item's paragraph.
    if (!startsBlock(lines, index) && current[current.length - 1]?.trim()) {
      current.push(line.trim());
      index++;
      continue;
    }
    break;
  }

  blocks.push({
    type: "list",
    ordered,
    start: ordered ? Number.parseInt(marker, 10) : 1,
    items: items.map((itemLines) => parseBlocks(itemLines)),
  });
  return index;
}

function isTableStart(lines: string[], index: number): boolean {
  const line = lines[index] ?? "";
  const divider = lines[index + 1];
  if (!line.includes("|") || divider === undefined) return false;
  const complete =
    divider.includes("-") &&
    TABLE_DIVIDER.test(divider) &&
    splitRow(divider).length === splitRow(line).length;
  // While streaming, a header row followed by the start of its divider is already a table.
  const arriving =
    index + 2 === lines.length && line.trim().startsWith("|") && /^\s*\|[\s:|-]*$/.test(divider);
  return complete || arriving;
}

function splitRow(line: string): string[] {
  let row = line.trim();
  if (row.startsWith("|")) row = row.slice(1);
  if (row.endsWith("|") && !row.endsWith("\\|")) row = row.slice(0, -1);
  return row.split(/(?<!\\)\|/).map((cell) => cell.trim().replace(/\\\|/g, "|"));
}

function parseTable(lines: string[], start: number, blocks: MarkdownBlock[]): number {
  const head = splitRow(lines[start] ?? "");
  const align = splitRow(lines[start + 1] ?? "").map((cell): MarkdownAlign => {
    const left = cell.startsWith(":");
    const right = cell.endsWith(":");
    return left && right ? "center" : right ? "end" : left ? "start" : null;
  });
  const rows: MarkdownInline[][][] = [];
  let index = start + 2;
  while (index < lines.length) {
    const line = lines[index] ?? "";
    if (!line.trim() || !line.includes("|")) break;
    const cells = splitRow(line);
    rows.push(head.map((_, column) => parseInline(cells[column] ?? "")));
    index++;
  }
  blocks.push({ type: "table", align, head: head.map((cell) => parseInline(cell)), rows });
  return index;
}

interface InlineRule {
  pattern: RegExp;
  build: (match: RegExpExecArray) => MarkdownInline | MarkdownInline[];
}

// Each pattern may close at the end of the text ($), so an unfinished `**bold` or `code` that
// is still streaming in already renders formatted. Earlier rules win when two start together.
const inlineRules: InlineRule[] = [
  {
    pattern: /\\([\\`*_{}[\]()#+\-.!~|>])/,
    build: (match) => ({ type: "text", value: match[1] ?? "" }),
  },
  {
    pattern: /(`+)(?!`)([\s\S]*?[^`])\1(?!`)|`([^`]+)$/,
    build: (match) => ({ type: "code", value: (match[2] ?? match[3] ?? "").trim() || " " }),
  },
  {
    pattern: /!?\[([^\]\n]*)\]\(\s*<?([^\s)>]*)>?(?:\s+["'][^"'\n]*["'])?\s*\)/,
    build: (match) => {
      const href = safeHref(match[2] ?? "");
      const children = parseInline(match[1] || match[2] || "");
      return href ? { type: "link", href, children } : children;
    },
  },
  {
    // A link whose address is still streaming in shows its text only.
    pattern: /\[([^\]\n]+)\](?:\([^)\s]*)?$/,
    build: (match) => parseInline(match[1] ?? ""),
  },
  {
    pattern: /<(https?:\/\/[^\s>]+|mailto:[^\s>]+)>/,
    build: (match) => link(match[1] ?? ""),
  },
  {
    pattern: /\*\*\*(?=\S)([\s\S]*?\S)(?:\*\*\*|$)/,
    build: (match) => ({
      type: "strong",
      children: [{ type: "emphasis", children: parseInline(match[1] ?? "") }],
    }),
  },
  {
    pattern: /\*\*(?=\S)([\s\S]*?\S)(?:\*\*|$)|(?<!\w)__(?=\S)([\s\S]*?\S)(?:__(?!\w)|$)/,
    build: (match) => ({ type: "strong", children: parseInline(match[1] ?? match[2] ?? "") }),
  },
  {
    pattern: /~~(?=\S)([\s\S]*?\S)(?:~~|$)/,
    build: (match) => ({ type: "delete", children: parseInline(match[1] ?? "") }),
  },
  {
    // An unclosed `*` only runs to the end after a space, so "3*4" stays as typed.
    pattern:
      /\*(?=[^\s*])([\s\S]*?[^\s*])\*|(?<![\w*])\*(?=[^\s*])([\s\S]*[^\s*])$|(?<!\w)_(?=[^\s_])([\s\S]*?[^\s_])(?:_(?!\w)|$)/,
    build: (match) => ({
      type: "emphasis",
      children: parseInline(match[1] ?? match[2] ?? match[3] ?? ""),
    }),
  },
  {
    pattern: /https?:\/\/[^\s<>()]*[^\s<>().,:;!?"'*_~]/,
    build: (match) => link(match[0]),
  },
];

function link(url: string): MarkdownInline | MarkdownInline[] {
  const href = safeHref(url);
  const text: MarkdownInline = { type: "text", value: url.replace(/^mailto:/, "") };
  return href ? { type: "link", href, children: [text] } : text;
}

/** Parses the inline formatting of one paragraph, heading or table cell. */
export function parseInline(text: string): MarkdownInline[] {
  const nodes: MarkdownInline[] = [];
  let rest = text;
  while (rest) {
    let best: { index: number; length: number; node: MarkdownInline | MarkdownInline[] } | null =
      null;
    for (const rule of inlineRules) {
      const match = rule.pattern.exec(rest);
      if (match && match[0].length > 0 && (best === null || match.index < best.index)) {
        best = { index: match.index, length: match[0].length, node: rule.build(match) };
      }
    }
    if (!best) {
      pushText(nodes, rest);
      break;
    }
    if (best.index > 0) pushText(nodes, rest.slice(0, best.index));
    for (const node of Array.isArray(best.node) ? best.node : [best.node]) {
      if (node.type === "text") pushText(nodes, node.value);
      else nodes.push(node);
    }
    rest = rest.slice(best.index + best.length);
  }
  return nodes;
}

/** Adds text, turning line breaks into break nodes and merging neighbouring text. */
function pushText(nodes: MarkdownInline[], value: string) {
  value.split("\n").forEach((part, index) => {
    if (index > 0) nodes.push({ type: "break" });
    if (!part) return;
    const last = nodes[nodes.length - 1];
    if (last?.type === "text") last.value += part;
    else nodes.push({ type: "text", value: part });
  });
}

/**
 * Returns the address if it is safe to link to: http(s), mailto, tel, or a relative path.
 * Anything with another scheme (`javascript:`, `data:`, …) returns null and is shown as text.
 */
export function safeHref(raw: string): string | null {
  // Browsers ignore control characters and whitespace in a scheme, so remove them before checking.
  // eslint-disable-next-line no-control-regex
  const href = raw.replace(/[\u0000-\u0020\u007f-\u009f]/g, "");
  if (!href) return null;
  if (/^(https?:|mailto:|tel:)/i.test(href)) return href;
  if (href.startsWith("//")) return null;
  if (/^[a-z][a-z\d+.-]*:/i.test(href)) return null;
  return href;
}
