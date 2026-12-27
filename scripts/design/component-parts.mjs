/*
 * Every component the app's source declares, with the elements it draws, for
 * the checks that compare them. A shared component is one the component list
 * holds (`shared-components.mjs`), any other is a screen's own part.
 */

import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

import { createClassReader } from "./class-strings.mjs";
import {
  isComponentFile,
  isComponentName,
  listFiles,
  readSharedComponents,
} from "./shared-components.mjs";

/* The dev-only gallery draws mock-ups and samples on purpose. */
const isGallery = (file) => file.split(path.sep).includes("gallery");

/* The components a file declares at its top level: a name and its code. */
const declarationsOf = (source) =>
  source.statements.flatMap((statement) => {
    if (ts.isFunctionDeclaration(statement) && statement.name) {
      return [{ name: statement.name.text, node: statement }];
    }
    if (!ts.isVariableStatement(statement)) return [];

    return statement.declarationList.declarations.flatMap((declaration) =>
      ts.isIdentifier(declaration.name) && declaration.initializer
        ? [{ name: declaration.name.text, node: declaration.initializer }]
        : [],
    );
  });

/*
 * Each component as `{ name, file, line, isShared, elements }`. An element is
 * `{ tag, classes, line, children }`; one handed over in a prop (a `footer`)
 * counts as a child.
 */
export const readComponentParts = (rootDir) => {
  const shared = readSharedComponents(rootDir);
  /* What a shared file keeps to itself is part of its shared component. */
  const sharedFiles = new Set(shared.values());
  const parts = [];

  for (const file of listFiles(rootDir, "src", isComponentFile).sort()) {
    if (isGallery(file)) continue;

    const source = ts.createSourceFile(
      file,
      fs.readFileSync(path.join(rootDir, file), "utf8"),
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    const stringsOf = createClassReader(source);
    const lineOf = (node) =>
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    const classesOf = (opening) =>
      opening.attributes.properties
        .filter(
          (attribute) =>
            ts.isJsxAttribute(attribute) &&
            attribute.name.getText(source) === "className",
        )
        .flatMap((attribute) => stringsOf(attribute.initializer))
        .flatMap((text) => text.split(/\s+/))
        .filter(Boolean);

    const elementsOf = (node) => {
      const inside = [];
      const collect = (child) => {
        inside.push(...elementsOf(child));
      };

      if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
        const opening = ts.isJsxElement(node) ? node.openingElement : node;

        ts.forEachChild(opening.attributes, collect);
        if (ts.isJsxElement(node)) node.children.forEach(collect);

        return [
          {
            children: inside,
            classes: classesOf(opening),
            line: lineOf(node),
            tag: opening.tagName.getText(source),
          },
        ];
      }

      ts.forEachChild(node, collect);
      return inside;
    };

    for (const { name, node } of declarationsOf(source)) {
      if (!isComponentName(name)) continue;

      const elements = elementsOf(node);
      if (!elements.length) continue;

      parts.push({
        elements,
        file,
        isShared: sharedFiles.has(file),
        line: lineOf(node),
        name,
      });
    }
  }

  return { parts, shared };
};

/* "TeamMemberQuickActions" and "team-member-quick-actions" as their words. */
export const wordsOfName = (name) =>
  name
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

/* Every element of a tree, the outer ones first. */
export const flattenElements = (elements) =>
  elements.flatMap((element) => [
    element,
    ...flattenElements(element.children),
  ]);
