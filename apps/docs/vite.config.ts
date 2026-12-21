import tailwindcss from "@tailwindcss/vite";
import { getThemeScript } from "@tibeb-ui/themes";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig, type Plugin } from "vite";
import { pageMeta } from "./plugins/page-meta.js";
import { registry } from "./plugins/registry.js";

const SITE_URL = "https://hailemariyam.github.io/tibeb/";

/** Applies the stored light/dark preference before the first paint (no flash of the wrong mode). */
function tibebThemeScript(): Plugin {
  return {
    name: "tibeb-theme-script",
    transformIndexHtml: () => [
      {
        tag: "script",
        children: getThemeScript({ storageKey: "tibeb-docs-mode" }),
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig({
  base: "./",
  plugins: [
    react(),
    tailwindcss(),
    tibebThemeScript(),
    pageMeta({ siteUrl: SITE_URL }),
    registry({ siteUrl: SITE_URL }),
  ],
  resolve: {
    // Use TIBEB package sources directly for instant HMR across the monorepo.
    conditions: ["@tibeb-ui/source", ...defaultClientConditions],
  },
  build: {
    // TinyMCE is one 1.9 MB chunk (520 KB gzipped), downloaded only when a rich text editor
    // first renders. Every other chunk stays well under this limit.
    chunkSizeWarningLimit: 2048,
  },
});
