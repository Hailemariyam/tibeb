// Writes dist/tokens.css: the default theme as static CSS variables, for apps that want
// TIBEB styling without rendering <ThemeProvider>. Runs after `tsc` as part of `build`.
import { writeFileSync } from "node:fs";
import { createTheme } from "../dist/create-theme.js";
import { themeToCss } from "../dist/css.js";

const header = `/* @tibeb-ui/themes — default theme (Modern SaaS). Generated at build time; do not edit. */\n\n`;
const target = new URL("../dist/tokens.css", import.meta.url);
writeFileSync(target, header + themeToCss(createTheme()) + "\n");
console.log("Wrote dist/tokens.css");
