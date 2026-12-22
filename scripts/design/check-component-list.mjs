#!/usr/bin/env node

/*
 * Keeps the component list (the voydex-components skill) true to the code.
 * Fails when a shared component is exported but the list never names it, so
 * a new component can't land without its row, and when a row names a
 * component that no longer exists. Shared means the folders other code
 * builds screens from: the primitives and shared components, the reference
 * module's Pokémon and game pieces, and Mainline's shared pieces.
 *
 * It also holds the shared components to one folder per family: every file
 * sits in `src/shared/components/<family>/`, and the family is the one whose
 * reference file lists its component.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const sharedComponentsDir = "src/shared/components";
const sharedFolders = [
  sharedComponentsDir,
  "src/modules/mainline/shared/components",
];
/* `reference/features/<area>/components`, whatever the area. */
const referenceFeatures = "src/modules/reference/features";
const skillDir = ".claude/skills/voydex-components";
/* The folders of `src/shared/components`, each named after its reference file. */
const families = [
  "actions",
  "fields",
  "choices",
  "overlays",
  "surfaces",
  "rows",
  "labels",
  "tips",
  "page",
];
/* The primitives keep their own folder, whatever their family. */
const primitivesFolder = "ui";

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

/* The components a family's rows give for a job: the names that open the Component column. */
const listedInFamily = (family) => {
  const file = path.join(rootDir, skillDir, "references", `${family}.md`);
  if (!fs.existsSync(file)) return new Set();

  const names = fs
    .readFileSync(file, "utf8")
    .split("\n")
    .filter((line) => line.startsWith("|"))
    .flatMap((line) => {
      const component = line.split(/(?<!\\)\|/)[2] ?? "";
      const [opening] = component
        .trim()
        .match(/^(?:`[A-Za-z0-9]+`(?:, with | with |, | and )?)*/);
      return [...opening.matchAll(/`([A-Za-z0-9]+)`/g)].map(([, name]) => name);
    });

  return new Set(names);
};

const componentsByFamily = new Map(
  families.map((family) => [family, listedInFamily(family)]),
);

const outsideFamily = [];
const wrongFamily = [];
for (const file of listFiles(
  sharedComponentsDir,
  (name) => !name.startsWith("."),
).sort()) {
  const [folder, ...rest] = path
    .relative(sharedComponentsDir, file)
    .split(path.sep);
  if (folder === primitivesFolder && rest.length) continue;

  if (!families.includes(folder) || !rest.length) {
    outsideFamily.push(file);
    continue;
  }

  if (!isComponentFile(file)) continue;

  const names = exportsOf(file);
  const listedIn = families.filter((family) =>
    names.some((name) => componentsByFamily.get(family).has(name)),
  );
  if (names.length && !listedIn.includes(folder)) {
    wrongFamily.push({ file, listedIn });
  }
}

if (
  missing.length ||
  gone.length ||
  outsideFamily.length ||
  wrongFamily.length
) {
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

  if (outsideFamily.length) {
    console.error(
      `Shared component files outside a family folder (move them into ${sharedComponentsDir}/ ${families.join(", ")}):`,
    );
    for (const file of outsideFamily) console.error(`  ${file}`);
  }

  if (wrongFamily.length) {
    console.error(
      "Shared component files in another family's folder (the folder is the family whose reference file lists the component):",
    );
    for (const { file, listedIn } of wrongFamily) {
      console.error(
        `  ${file}  ${listedIn.length ? `belongs in ${listedIn.join(" or ")}` : "no family lists it"}`,
      );
    }
  }

  process.exit(1);
}

console.log(`Component list: ${exported.size} shared components, all listed.`);
