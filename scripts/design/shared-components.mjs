/*
 * The shared components as the code has them: every component exported from
 * the folders other code builds screens from. Those are the primitives and
 * shared components, the reference module's Pokémon and game pieces, and
 * Mainline's shared pieces.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

export const sharedComponentsDir = "src/shared/components";
const sharedFolders = [
  sharedComponentsDir,
  "src/modules/mainline/shared/components",
];
/* `reference/features/<area>/components`, whatever the area. */
const referenceFeatures = "src/modules/reference/features";
export const listFiles = (rootDir, dir, keep) => {
  const absolute = path.join(rootDir, dir);
  if (!fs.existsSync(absolute)) return [];

  return fs
    .readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && keep(entry.name))
    .map((entry) =>
      path.relative(rootDir, path.join(entry.parentPath, entry.name)),
    );
};

export const isComponentFile = (name) =>
  name.endsWith(".tsx") && !/\.(test|spec|stories)\.tsx$/.test(name);

/* A route's own files place a screen, and the dev-only gallery draws samples. */
const routeFile =
  /(?:^|\/)(?:page|layout|loading|error|global-error|not-found|template|default)\.tsx$/;

/* Whether a new file at this path (from `src/`) is a new component. */
export const isNewComponentPath = (file) =>
  file.startsWith("src/") &&
  isComponentFile(file) &&
  !routeFile.test(file) &&
  !file.split("/").includes("gallery");

export const isComponentName = (name) => /^[A-Z][A-Za-z0-9]*$/.test(name);

/* What a value is when it is a component: a function, or what makes one (`forwardRef`, `cva`-free calls). */
const isComponentValue = (node) =>
  Boolean(
    node &&
    (ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node) ||
      ts.isCallExpression(node)),
  );

/* The components a file exports. */
export const exportsOf = (rootDir, file) => {
  const text = fs.readFileSync(path.join(rootDir, file), "utf8");
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const names = [];

  for (const statement of source.statements) {
    if (
      ts.isExportDeclaration(statement) &&
      !statement.isTypeOnly &&
      statement.exportClause &&
      ts.isNamedExports(statement.exportClause)
    ) {
      for (const element of statement.exportClause.elements) {
        if (!element.isTypeOnly && isComponentName(element.name.text)) {
          names.push(element.name.text);
        }
      }
      continue;
    }

    const exported = statement.modifiers?.some(
      (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
    );
    if (!exported) continue;

    if (
      ts.isFunctionDeclaration(statement) &&
      statement.name &&
      isComponentName(statement.name.text)
    ) {
      names.push(statement.name.text);
    }

    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations) {
        if (
          ts.isIdentifier(declaration.name) &&
          isComponentName(declaration.name.text) &&
          isComponentValue(declaration.initializer)
        ) {
          names.push(declaration.name.text);
        }
      }
    }
  }

  return names;
};

/* Every shared component's name and the file it is exported from. */
export const readSharedComponents = (rootDir) => {
  const files = [
    ...sharedFolders.flatMap((dir) => listFiles(rootDir, dir, isComponentFile)),
    ...listFiles(rootDir, referenceFeatures, isComponentFile).filter((file) =>
      file.split(path.sep).includes("components"),
    ),
  ].sort();
  const exported = new Map();

  for (const file of files) {
    for (const name of exportsOf(rootDir, file)) {
      if (!exported.has(name)) exported.set(name, file);
    }
  }

  return exported;
};
