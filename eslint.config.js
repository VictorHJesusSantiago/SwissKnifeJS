import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "coverage/**",
      "packages/*/dist/**",
      "packages/snippet-manager/renderer/**",
      "**/*.d.ts"
    ]
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.ts"],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        process: "readonly",
        console: "readonly",
        Buffer: "readonly",
        fetch: "readonly",
        URL: "readonly",
        URLSearchParams: "readonly",
        AbortSignal: "readonly",
        AbortController: "readonly",
        performance: "readonly",
        setTimeout: "readonly",
        clearTimeout: "readonly",
        setInterval: "readonly",
        clearInterval: "readonly"
      }
    },
    rules: {
      "no-console": "off",
      "no-empty": ["error", { allowEmptyCatch: true }],
      "eqeqeq": ["error", "smart"],
      "no-var": "error",
      "prefer-const": "error",
      "@typescript-eslint/no-floating-promises": "off",
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "@typescript-eslint/no-non-null-assertion": "off"
    }
  },
  {
    files: ["**/renderer/**/*.js", "**/*.spec.ts", "**/e2e/**/*.ts", "**/visual/**/*.ts"],
    languageOptions: {
      globals: { document: "readonly", window: "readonly", navigator: "readonly" }
    }
  },
  {
    files: ["**/scripts/**/*.mjs", "**/*.config.js", "**/*.config.mjs"],
    languageOptions: {
      globals: { process: "readonly", console: "readonly", Buffer: "readonly", __dirname: "readonly" }
    }
  },
  {
    files: [
      "packages/multicloud-cli/src/providers.ts",
      "packages/sprint-retro/src/providers.ts",
      "packages/e2e-flakiness/src/report.ts",
      "tests/**/*.ts"
    ],
    rules: { "@typescript-eslint/no-explicit-any": "off" }
  }
);
