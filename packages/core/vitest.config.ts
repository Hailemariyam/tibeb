import { tibebVitestConfig } from "@tibeb-ui/vitest-config";
import { defineConfig } from "vitest/config";

export default defineConfig(tibebVitestConfig({ environment: "node" }));
