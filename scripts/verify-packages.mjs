#!/usr/bin/env node
// Verifies built packages the way a consumer would see them. Run after `pnpm build`.
//
//  1. Every `exports` target (except the internal source condition) exists on disk.
//  2. The `@tibeb-ui/source` condition is listed first and points at a real file.
//  3. Every built entry point imports under plain Node ESM resolution, which catches
//     missing `.js` extensions and broken dependency declarations.
//  4. Every source module that starts with "use client" keeps the directive in dist,
//     so React Server Component frameworks (Next.js) treat it correctly.
//  5. Published files never reference TypeScript sources.

import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

const root = new URL("..", import.meta.url).pathname;
const packagesDir = join(root, "packages");
const SOURCE_CONDITION = "@tibeb-ui/source";

const failures = [];
const fail = (pkg, message) => failures.push(`${pkg}: ${message}`);

function collectTargets(value, path = []) {
  if (typeof value === "string") return [{ path, target: value }];
  if (value && typeof value === "object") {
    return Object.entries(value).flatMap(([key, nested]) => collectTargets(nested, [...path, key]));
  }
  return [];
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

for (const name of readdirSync(packagesDir)) {
  const dir = join(packagesDir, name);
  const manifestPath = join(dir, "package.json");
  if (!existsSync(manifestPath)) continue;
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const pkg = manifest.name;

  if (manifest.type !== "module") fail(pkg, 'package.json must set "type": "module"');
  if (!manifest.exports) {
    fail(pkg, "package.json has no exports map");
    continue;
  }

  // 1 & 2: exports targets.
  for (const [subpath, conditions] of Object.entries(manifest.exports)) {
    if (conditions && typeof conditions === "object") {
      const keys = Object.keys(conditions);
      if (keys.includes(SOURCE_CONDITION) && keys[0] !== SOURCE_CONDITION) {
        fail(pkg, `exports["${subpath}"]: "${SOURCE_CONDITION}" must be the first condition`);
      }
    }
    for (const { path, target } of collectTargets(conditions)) {
      if (!existsSync(join(dir, target))) {
        fail(
          pkg,
          `exports["${subpath}"]${path.map((p) => `["${p}"]`).join("")} → ${target} is missing`,
        );
      }
    }
  }

  // 3: import every built JS entry point.
  for (const [subpath, conditions] of Object.entries(manifest.exports)) {
    const importTarget =
      typeof conditions === "object" && conditions !== null ? conditions.import : undefined;
    if (typeof importTarget !== "string" || !importTarget.endsWith(".js")) continue;
    try {
      await import(pathToFileURL(join(dir, importTarget)).href);
    } catch (error) {
      fail(pkg, `importing exports["${subpath}"] failed: ${error.message.split("\n")[0]}`);
    }
  }

  // 4 & 5: directives and source references.
  const srcDir = join(dir, "src");
  const distDir = join(dir, "dist");
  if (!existsSync(distDir)) {
    fail(pkg, "dist/ is missing; run pnpm build first");
    continue;
  }
  for (const file of walk(srcDir)) {
    if (!/\.tsx?$/.test(file) || /\.test\.tsx?$/.test(file) || file.endsWith(".d.ts")) continue;
    const source = readFileSync(file, "utf8");
    if (!/^\s*["']use client["']/.test(source)) continue;
    const built = join(distDir, relative(srcDir, file).replace(/\.tsx?$/, ".js"));
    if (!existsSync(built)) fail(pkg, `${relative(dir, built)} is missing`);
    else if (!/^\s*["']use client["']/.test(readFileSync(built, "utf8"))) {
      fail(pkg, `${relative(dir, built)} lost its "use client" directive`);
    }
  }
  for (const file of walk(distDir)) {
    if (!file.endsWith(".js") && !file.endsWith(".d.ts")) continue;
    const content = readFileSync(file, "utf8");
    if (/from\s+["'][^"']+\.tsx?["']/.test(content)) {
      fail(pkg, `${relative(dir, file)} imports a .ts file`);
    }
  }
}

if (failures.length > 0) {
  console.error(`Package verification failed:\n  - ${failures.join("\n  - ")}`);
  process.exit(1);
}
console.log("All packages verified: exports resolve, entry points import, directives preserved.");
