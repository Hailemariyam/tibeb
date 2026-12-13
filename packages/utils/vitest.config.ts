import { tibebVitestConfig } from "@tibeb/vitest-config";
import { defineConfig } from "vitest/config";

export default defineConfig(tibebVitestConfig({ environment: "node" }));
