import { generate, parse, type ParseOptions, type TokenType } from "sugar-high/core";
import * as css from "sugar-high/lang/css";
import * as html from "sugar-high/lang/html";
import * as javascript from "sugar-high/lang/javascript";
import * as json from "sugar-high/lang/json";
import * as plaintext from "sugar-high/lang/plaintext";
import * as shell from "sugar-high/lang/shell";
import * as typescript from "sugar-high/lang/typescript";

/** Languages the code block highlights. `bash` and `shell` are the same; `text` is plain. */
export const codeBlockLanguages = [
  "tsx",
  "ts",
  "jsx",
  "js",
  "json",
  "css",
  "html",
  "bash",
  "shell",
  "text",
] as const;

export type CodeBlockLanguage = (typeof codeBlockLanguages)[number];

// Only the grammars above are imported, so an app does not bundle every sugar-high language.
// The grammar modules type their tokenizer options loosely, so they are cast once here.
const grammars = {
  tsx: { ...typescript },
  ts: { ...typescript },
  jsx: { ...javascript },
  js: { ...javascript },
  json: { ...json },
  css: { ...css },
  html: { ...html },
  bash: { ...shell },
  shell: { ...shell },
  text: { ...plaintext },
} as unknown as Record<CodeBlockLanguage, ParseOptions>;

/** Readable names, used for the default accessible name of the code region. */
export const codeBlockLanguageNames: Record<CodeBlockLanguage, string> = {
  tsx: "TSX",
  ts: "TypeScript",
  jsx: "JSX",
  js: "JavaScript",
  json: "JSON",
  css: "CSS",
  html: "HTML",
  bash: "Shell",
  shell: "Shell",
  text: "Plain text",
};

const aliases: Record<string, CodeBlockLanguage> = {
  typescript: "ts",
  javascript: "js",
  mjs: "js",
  cjs: "js",
  jsonc: "json",
  htm: "html",
  xml: "html",
  sh: "bash",
  zsh: "bash",
  console: "bash",
  terminal: "bash",
  plaintext: "text",
  txt: "text",
};

/**
 * Turns a fence tag such as "TypeScript", "sh" or "jsonc" into a supported language, or `text`
 * when it is unknown.
 */
export function toCodeBlockLanguage(name: string | undefined): CodeBlockLanguage {
  const key = (name ?? "").trim().toLowerCase();
  if ((codeBlockLanguages as readonly string[]).includes(key)) return key as CodeBlockLanguage;
  return aliases[key] ?? "text";
}

export interface HighlightedToken {
  type: TokenType;
  value: string;
}

/**
 * Splits code into lines of typed tokens. Rendering them as React text keeps the output escaped
 * by construction: no HTML string is ever parsed.
 */
export function highlightLines(code: string, language: CodeBlockLanguage): HighlightedToken[][] {
  return generate(parse(code, grammars[language])).map((line) =>
    line.children.map((token) => ({
      type: token.tokenType,
      value: token.children.map((child) => child.value).join(""),
    })),
  );
}
