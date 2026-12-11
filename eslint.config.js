import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";

export default defineConfig([
  globalIgnores(["dist"]),
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports", fixStyle: "inline-type-imports" },
      ],
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      complexity: ["warn", { max: 15 }],
      "max-depth": ["error", 4],
      eqeqeq: ["error", "always"],
      "no-console": ["error", { allow: ["warn", "error"] }],
      "no-debugger": "error",
      "no-alert": "error",
      "no-empty": ["error", { allowEmptyCatch: false }],
      "prefer-const": "error",
    },
  },
  {
    // shadcn/ui generated files and app router — complexity is off, HMR rule irrelevant
    files: ["src/components/ui/**/*.{ts,tsx}", "src/app/router.tsx"],
    rules: {
      "react-refresh/only-export-components": "off",
      complexity: "off",
    },
  },
  {
    // DataTable primitives: inherently complex (virtualization, controlled state branches).
    // These are infrastructure, not business logic — disable complexity warnings.
    files: [
      "src/components/data-table/DataTable.tsx",
      "src/components/data-table/DataTableBody.tsx",
    ],
    rules: {
      complexity: "off",
    },
  },
  {
    files: ["src/components/data-table/DataTableBody.tsx"],
    rules: {
      "react-hooks/incompatible-library": "off",
    },
  },
]);
