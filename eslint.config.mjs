// Root ESLint config: used by packages/* and root files.
// ESLint picks the nearest config per file, so apps/playground keeps its own Next.js config.
import js from "@eslint/js";
import { defineConfig, globalIgnores } from "eslint/config";
import prettier from "eslint-config-prettier/flat";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["**/dist/**", "**/.next/**", "**/.turbo/**", "**/node_modules/**", "**/coverage/**"]),
  js.configs.recommended,
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "@typescript-eslint/consistent-type-imports": ["error", { fixStyle: "inline-type-imports" }],
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
    },
  },
  // Compound-component rule (CONTRIBUTING.md): only the server-safe entry and the subpath entries
  // (./form, ./editor) may import the client entry; components import each other from their own files.
  {
    files: ["packages/ui/src/**/*.{ts,tsx}"],
    ignores: [
      "packages/ui/src/index.ts",
      "packages/ui/src/form/**",
      "packages/ui/src/editor/**",
      "packages/ui/src/data-table/**",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "(^|/)client$",
              message:
                "Only src/index.ts, src/form/, src/editor/ and src/data-table/ import the client entry. Import the part from its own file.",
            },
          ],
        },
      ],
    },
  },
  // Turn off rules that conflict with Prettier; keep last.
  prettier,
]);
