import path from "node:path";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FEATURE_FILES = ["api.ts", "constants.ts", "context.ts", "types.ts"];
const TYPE_FILES = ["types.ts", "context.ts"];
const VERBS =
  "Add|Apply|Change|Choose|Confirm|Create|Delete|Edit|Get|Hide|Manage|Open|Pick|Register|Remove|Save|Select|Show|Submit|Toggle|Update|Upsert|Verify|View";
const VERB_FIRST_COMPONENT = new RegExp(`^(${VERBS})([A-Z]|$)`);

const ALLOWED_PATHS = [
  /^(main\.tsx|vite-env\.d\.ts)$/,
  /^app\/app\.tsx$/,
  /^components\/(shared|ui)\/[^/]+\.tsx$/,
  /^hooks\/use-[^/]+\.ts$/,
  /^(lib|utils)\/[^/]+\.ts$/,
  /^pages\/([^/]+)\/\1-page\.tsx$/,
  /^pages\/[^/]+\/components\/[^/]+\.tsx$/,
  new RegExp(`^features/[^/]+/(${FEATURE_FILES.join("|")})$`),
  /^features\/[^/]+\/components\/[^/]+\.tsx$/,
  /^features\/[^/]+\/hooks\/use-[^/]+\.ts$/,
  /^features\/[^/]+\/utils\/[^/]+\.ts$/,
];

const toKebabCase = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();

const getSourcePath = (context) =>
  path
    .relative(path.join(context.cwd, "src"), context.filename)
    .split(path.sep)
    .join("/");

const isType = ({ type }) =>
  type === "TSInterfaceDeclaration" || type === "TSTypeAliasDeclaration";

const getDeclaredNames = (declaration) =>
  declaration.type === "VariableDeclaration"
    ? declaration.declarations.map(({ id }) => id.name)
    : [declaration.id.name];

const fileLocation = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      location:
        '"{{file}}" is not an allowed location. See "Folder structure" in AGENTS.md.',
      case: '"{{file}}" must use kebab-case for every folder and file name.',
    },
  },
  create: (context) => ({
    Program(node) {
      const file = getSourcePath(context);
      const segments = file.replace(/(\.d)?\.tsx?$/, "").split("/");
      if (!segments.every((segment) => KEBAB_CASE.test(segment))) {
        context.report({ node, messageId: "case", data: { file } });
      } else if (!ALLOWED_PATHS.some((pattern) => pattern.test(file))) {
        context.report({ node, messageId: "location", data: { file } });
      }
    },
  }),
};

const exportNames = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      default: "Use a named export.",
      reExport: "Import from the source file instead of re-exporting.",
      mismatch:
        'Export "{{name}}" must match the file name "{{file}}" (or start with it, for compound components).',
      type: 'Move exported type "{{name}}" to types.ts.',
      verb: 'Component "{{name}}" must be a noun ending in its UI element, e.g. "PortfolioForm".',
    },
  },
  create(context) {
    const file = path.basename(context.filename);
    const baseName = file.replace(/\.tsx?$/, "");
    const canExportAnyName = FEATURE_FILES.includes(file);

    return {
      ExportDefaultDeclaration: (node) =>
        context.report({ node, messageId: "default" }),
      ExportAllDeclaration: (node) =>
        context.report({ node, messageId: "reExport" }),
      ExportNamedDeclaration(node) {
        if (!node.declaration) {
          context.report({ node, messageId: "reExport" });
          return;
        }

        const names = getDeclaredNames(node.declaration);
        if (isType(node.declaration)) {
          if (!TYPE_FILES.includes(file)) {
            context.report({
              node,
              messageId: "type",
              data: { name: names[0] },
            });
          }
          return;
        }

        for (const name of names) {
          const kebabName = toKebabCase(name);
          if (
            !canExportAnyName &&
            kebabName !== baseName &&
            !kebabName.startsWith(`${baseName}-`)
          ) {
            context.report({
              node,
              messageId: "mismatch",
              data: { name, file },
            });
          }
          if (file.endsWith(".tsx") && VERB_FIRST_COMPONENT.test(name)) {
            context.report({ node, messageId: "verb", data: { name } });
          }
        }
      },
    };
  },
};

const getImportRank = (source) => {
  if (source === "react") return 0;
  if (source.startsWith("@/")) return 2;
  if (source.startsWith(".")) return 3;
  return 1;
};

const compareImports = (a, b) =>
  getImportRank(a.source.value) - getImportRank(b.source.value) ||
  (a.source.value < b.source.value ? -1 : 1);

const importOrder = {
  meta: {
    type: "layout",
    fixable: "code",
    schema: [],
    messages: {
      order:
        "Sort imports: react, packages, @/ paths, ./ paths; alphabetically within each group.",
    },
  },
  create: (context) => ({
    Program(program) {
      const imports = program.body.filter(
        ({ type }) => type === "ImportDeclaration"
      );
      const sorted = imports.toSorted(compareImports);
      if (imports.every((node, index) => node === sorted[index])) return;

      context.report({
        node: imports[0],
        messageId: "order",
        fix: (fixer) =>
          fixer.replaceTextRange(
            [imports[0].range[0], imports.at(-1).range[1]],
            sorted.map((node) => context.sourceCode.getText(node)).join("\n")
          ),
      });
    },
  }),
};

export default {
  rules: {
    "export-names": exportNames,
    "file-location": fileLocation,
    "import-order": importOrder,
  },
};
