import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";
import { llmsIndex, pageToMarkdown, type PageSource } from "./page-markdown.js";

export interface PageMeta {
  title: string;
  /** The sidebar group the page sits in, such as "Forms". */
  group: string;
  /** The one-sentence description the page passes to `DocPage`. */
  description: string;
}

const MODULE_ID = "virtual:page-meta";
const RESOLVED_ID = `\0${MODULE_ID}`;

const LOADER =
  /const (\w+) = page\(\s*\(\) => import\("\.\/pages\/([\w-]+)\.js"\),\s*"(\w+)",?\s*\)/g;
const GROUP = /\{\s*title: "([^"]+)",\s*items: \[/g;
const ITEM = /\{\s*title: "([^"]+)",\s*path: "([^"]+)",\s*component: (\w+),?\s*\}/g;
const DESCRIPTION = /<DocPage[\s\S]*?description=(?:"([^"]*)"|\{\s*"([^"]*)"\s*\}|\{`([^`]*)`\})/;

/**
 * Reads every sidebar page from `src/nav.ts`, with its title, group, description and source
 * file, so overview pages, search and the Markdown docs stay in step with the pages.
 */
export function readPages(srcDir: string): PageSource[] {
  const nav = readFileSync(join(srcDir, "nav.ts"), "utf8");
  const loaders = new Map<string, { file: string; name: string }>();
  for (const [, constant, file, name] of nav.matchAll(LOADER)) {
    loaders.set(constant!, { file: file!, name: name! });
  }

  const groups = [...nav.matchAll(GROUP)].map((match) => ({
    title: match[1]!,
    start: match.index,
  }));
  const sources = new Map<string, string>();
  return [...nav.matchAll(ITEM)].map((match) => {
    const [, title, path, component] = match;
    const group = groups.findLast((candidate) => candidate.start < match.index)?.title ?? "";
    const loader = loaders.get(component!);
    if (!loader) throw new Error(`page-meta: no page loader named ${component} in nav.ts`);
    const file = join(srcDir, "pages", `${loader.file}.tsx`);
    const source = sources.get(file) ?? readFileSync(file, "utf8");
    sources.set(file, source);
    // Files such as website-pages.tsx hold several pages: start at the page's own function.
    const start = source.indexOf(`export function ${loader.name}`);
    const found = DESCRIPTION.exec(start >= 0 ? source.slice(start) : source);
    const description = found ? (found[1] ?? found[2] ?? found[3] ?? "") : "";
    // A template literal's ${...} parts are only known at run time, so they are left out.
    const text = description.replace(/\$\{[^}]*\}\s*/g, "").replace(/\s+/g, " ");
    return {
      path: path!,
      title: title!,
      group,
      description: text.trim(),
      file,
      exportName: loader.name,
    };
  });
}

/** Each sidebar page's {@link PageMeta}, keyed by path. */
export function readPageMeta(srcDir: string): Record<string, PageMeta> {
  return Object.fromEntries(
    readPages(srcDir).map(({ path, title, group, description }) => [
      path,
      { title, group, description },
    ]),
  );
}

/** Every generated text file of the docs for agents, keyed by its path below the site root. */
function agentDocs(srcDir: string, siteUrl: string): Map<string, string> {
  const pages = readPages(srcDir);
  const files = new Map<string, string>();
  const full: string[] = [];
  for (const page of pages) {
    const markdown = pageToMarkdown(page, srcDir, siteUrl);
    files.set(`md${page.path}.md`, markdown);
    full.push(markdown);
  }
  files.set("llms.txt", `${llmsIndex(pages, siteUrl)}\n`);
  files.set("llms-full.txt", full.join("\n---\n\n"));
  return files;
}

export interface PageMetaOptions {
  /** The published site's address, ending in "/", for absolute links in llms.txt. */
  siteUrl: string;
}

/**
 * Serves `virtual:page-meta` (a map from each sidebar path to its {@link PageMeta}) and the
 * docs for agents: `llms.txt`, `llms-full.txt` and a Markdown version of every page under
 * `md/`, written into the build and served by the dev server.
 */
export function pageMeta({ siteUrl }: PageMetaOptions): Plugin {
  let srcDir = "";
  const isSource = (file: string) =>
    file.startsWith(join(srcDir, "pages")) || file === join(srcDir, "nav.ts");
  return {
    name: "tibeb-page-meta",
    configResolved(config) {
      srcDir = join(config.root, "src");
    },
    resolveId(id) {
      return id === MODULE_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      return `export default ${JSON.stringify(readPageMeta(srcDir))};`;
    },
    handleHotUpdate({ file, server }) {
      if (!isSource(file)) return;
      const module = server.moduleGraph.getModuleById(RESOLVED_ID);
      if (module) server.moduleGraph.invalidateModule(module);
    },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const path = decodeURIComponent((request.url ?? "").split("?")[0] ?? "").replace(/^\//, "");
        if (path !== "llms.txt" && path !== "llms-full.txt" && !/^md\/.+\.md$/.test(path)) {
          next();
          return;
        }
        const file = agentDocs(srcDir, siteUrl).get(path);
        if (file === undefined) {
          next();
          return;
        }
        const type = path.endsWith(".md") ? "text/markdown" : "text/plain";
        response.setHeader("Content-Type", `${type}; charset=utf-8`);
        response.end(file);
      });
    },
    generateBundle() {
      for (const [fileName, source] of agentDocs(srcDir, siteUrl)) {
        this.emitFile({ type: "asset", fileName, source });
      }
    },
  };
}
