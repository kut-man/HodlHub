import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import { defineConfig, globalIgnores } from "eslint/config";
import projectRules from "./eslint/project-rules.js";

const FEATURE_DEPENDENCIES = {
  auth: ["profile"],
  coins: [],
  portfolios: ["coins", "transactions"],
  profile: [],
  transactions: ["coins"],
};

const restrictImports = (files, patterns) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            regex: "^\\.\\./|^\\./.+/\\.\\./",
            message: "Use the @/ alias to import from another folder.",
          },
          ...patterns,
        ],
      },
    ],
  },
});

const SHARED_FILES = ["src/{components,hooks,lib,utils}/**/*.{ts,tsx}"];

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
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**", "src/hooks/use-mobile.ts"],
    plugins: { project: projectRules },
    rules: {
      "project/export-names": "error",
      "project/file-location": "error",
      "project/import-order": "error",
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { fixStyle: "inline-type-imports" },
      ],
    },
  },
  restrictImports(["src/**/*.{ts,tsx}"], []),
  restrictImports(SHARED_FILES, [
    {
      regex: "^@/(app|features|pages)/",
      message: "Shared code must not know about features, pages or the app.",
    },
  ]),
  restrictImports(
    ["src/features/**/*.{ts,tsx}"],
    [
      {
        regex: "^@/",
        message:
          "Register the feature in FEATURE_DEPENDENCIES in eslint.config.js.",
      },
    ]
  ),
  ...Object.entries(FEATURE_DEPENDENCIES).map(([feature, dependencies]) =>
    restrictImports(
      [`src/features/${feature}/**/*.{ts,tsx}`],
      [
        {
          regex: "^@/(app|pages)/",
          message: "Features must not import from pages or the app.",
        },
        {
          regex: `^@/features/(?!(${[feature, ...dependencies].join("|")})/)`,
          message: `The "${feature}" feature may only import from: ${dependencies.join(", ") || "no other feature"}.`,
        },
      ]
    )
  ),
  restrictImports(
    ["src/pages/**/*.{ts,tsx}"],
    [
      {
        regex: "^@/(app|pages)/",
        message: "Pages must not import from the app or from other pages.",
      },
    ]
  ),
  {
    files: ["src/components/ui/**/*.{ts,tsx}"],
    rules: {
      "react-refresh/only-export-components": "off",
    },
  },
]);
