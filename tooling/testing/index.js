import { fileURLToPath } from "node:url";
import { defaultClientConditions } from "vite";

/**
 * Packages are consumed from source during tests through the `@tibeb-ui/source`
 * export condition, so tests never depend on a stale `dist/` build.
 */
const conditions = ["@tibeb-ui/source", ...defaultClientConditions];

/**
 * Shared Vitest configuration for TIBEB packages.
 *
 * @param {{ environment?: "jsdom" | "node" }} [options]
 * @returns {import("vitest/config").ViteUserConfig}
 */
export function tibebVitestConfig(options = {}) {
  const environment = options.environment ?? "jsdom";

  return {
    resolve: { conditions },
    ssr: { resolve: { conditions } },
    test: {
      environment,
      include: ["src/**/*.test.{ts,tsx}"],
      setupFiles:
        environment === "jsdom" ? [fileURLToPath(new URL("./setup.js", import.meta.url))] : [],
      restoreMocks: true,
      unstubGlobals: true,
      // `pnpm check` runs every package's suite at once, and a jsdom interaction test can pass
      // the 5 s default on a busy machine even though it takes well under a second alone.
      testTimeout: 15_000,
    },
  };
}
