import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y-x";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

/** TypeScript rules shared by every TIBEB package and app. */
export const base = defineConfig([
  globalIgnores(["**/dist/**", "**/coverage/**", "**/.turbo/**", "**/node_modules/**"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { prefer: "type-imports" }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_", caughtErrors: "none" },
      ],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      eqeqeq: ["error", "smart"],
    },
  },
  {
    // Build and maintenance scripts report progress on the console.
    files: ["**/scripts/**"],
    rules: { "no-console": "off" },
  },
]);

/** React rules: hooks correctness and JSX accessibility (WCAG 2.2 AA is a product requirement). */
export const react = defineConfig([
  base,
  reactHooks.configs.flat.recommended,
  jsxA11y.configs.recommended,
  {
    files: ["**/*.{jsx,tsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
]);
