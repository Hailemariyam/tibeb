import tailwindcss from "@tailwindcss/vite";
import { getThemeScript } from "@tibeb-ui/themes";
import react from "@vitejs/plugin-react";
import { defaultClientConditions, defineConfig, type Plugin } from "vite";

/** Applies the stored light or dark preference before the first paint. */
function themeScript(): Plugin {
  return {
    name: "aksum-theme-script",
    transformIndexHtml: () => [
      {
        tag: "script",
        children: getThemeScript({ storageKey: "aksum-admin-mode" }),
        injectTo: "head-prepend",
      },
    ],
  };
}

export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss(), themeScript()],
  resolve: {
    // Use TIBEB package sources directly, for instant reloads across the monorepo.
    conditions: ["@tibeb-ui/source", ...defaultClientConditions],
  },
});
