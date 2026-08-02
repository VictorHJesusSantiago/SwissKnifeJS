import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "html", "lcov"],
      include: ["packages/*/src/**/*.ts"],
      exclude: [
        "**/*.d.ts",
        "packages/*/src/cli.ts",
        "packages/cli/src/**",
        "packages/vscode-productivity/**",
        "packages/snippet-manager/src/main.ts",
        "packages/snippet-manager/src/preload.ts"
      ],
      thresholds: {
        statements: 74,
        branches: 70,
        functions: 80,
        lines: 74
      }
    }
  }
});
