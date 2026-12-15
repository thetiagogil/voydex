#!/usr/bin/env node

/*
 * Keeps the component list (the voydex-components skill) true to the code.
 * Fails when a shared component is exported but the list never names it, so
 * a new component can't land without its row, and when a row names a
 * component that no longer exists. Shared means the folders other code
 * builds screens from: the primitives and shared components, the reference
 * module's Pokémon and game pieces, and Mainline's shared pieces.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const sharedFolders = [
  "src/shared/components",
  "src/modules/mainline/shared/components",
];
/* `reference/features/<area>/components`, whatever the area. */
const referenceFeatures = "src/modules/reference/features";
const skillDir = ".claude/skills/voydex-components";

const listFiles = (dir, keep) => {
  const absolute = path.join(rootDir, dir);
  if (!fs.existsSync(absolute)) return [];

  return fs
    .readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && keep(entry.name))
    .map((entry) =>
      path.relative(rootDir, path.join(entry.parentPath, entry.name)),
    );
};

const isComponentFile = (name) =>
  name.endsWith(".tsx") && !/\.(test|spec|stories)\.tsx$/.test(name);

const componentFiles = [
  ...sharedFolders.flatMap((dir) => listFiles(dir, isComponentFile)),
  ...listFiles(referenceFeatures, isComponentFile).filter((file) =>
    file.split(path.sep).includes("components"),
  ),
].sort();

const isComponentName = (name) => /^[A-Z][A-Za-z0-9]*$/.test(name);

/* What a value is when it is a component: a function, or what makes one (`forwardRef`, `cva`-free calls). */
const isComponentValue = (node) =>
  Boolean(
    node &&
    (ts.isArrowFunction(node) ||
      ts.isFunctionExpression(node) ||
      ts.isCallExpression(node)),
  );

const exportsOf = (file) => {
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

const exported = new Map();
for (const file of componentFiles) {
  for (const name of exportsOf(file)) {
    if (!exported.has(name)) exported.set(name, file);
  }
}

const skillFiles = listFiles(skillDir, (name) => name.endsWith(".md"));

if (!skillFiles.length) {
  console.error(`No component list found in ${skillDir}.`);
  process.exit(1);
}

/* Every `Name` the list mentions, and the ones its table rows give as components. */
const mentioned = new Set();
const listed = [];
for (const file of skillFiles) {
  const lines = fs.readFileSync(path.join(rootDir, file), "utf8").split("\n");

  lines.forEach((line, index) => {
    for (const [, name] of line.matchAll(/`([A-Za-z][A-Za-z0-9]*)`/g)) {
      if (!isComponentName(name)) continue;
      mentioned.add(name);

      if (line.startsWith("|")) {
        listed.push({ file, line: index + 1, name });
      }
    }
  });
}

const missing = [...exported].filter(([name]) => !mentioned.has(name));
const gone = listed.filter(({ name }) => !exported.has(name));

if (missing.length || gone.length) {
  if (missing.length) {
    console.error(
      "Shared components missing from the component list (add a row to the voydex-components skill):",
    );
    for (const [name, file] of missing) console.error(`  ${name}  ${file}`);
  }

  if (gone.length) {
    console.error(
      "The component list names components that no longer exist (remove or rename the row):",
    );
    for (const { file, line, name } of gone) {
      console.error(`  ${name}  ${file}:${line}`);
    }
  }

  process.exit(1);
}

console.log(`Component list: ${exported.size} shared components, all listed.`);
