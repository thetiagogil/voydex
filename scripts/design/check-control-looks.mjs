#!/usr/bin/env node

/*
 * One component per job, and the look lives in the component. Four rules
 * hold it, on the app's source:
 *
 * - `layout only`: on a shared control or label (a Button, a select's
 *   trigger, a chip, a badge...) a screen sets only where it sits: margins,
 *   widths, grid and flex placement, order, hiding. Never its corner,
 *   height, padding, edge, fill, text or shadow. Classes kept in a constant
 *   of the same file count too.
 * - `hand-drawn control`: a raw button or link outside the shared
 *   components never draws a control's look (a rounded pill with a height,
 *   an edge or a fill). It is a `Button`, a `ChoiceChip` or another shared
 *   control, or the control gets the option.
 * - `exported look`: a class string exported for others to wear (a
 *   `fooClassName`) hands a component's look to raw elements. It becomes a
 *   component, or stays inside the one component that wears it. In a
 *   plain `.ts` file only a whole control's look counts (a corner with a
 *   height, an edge or a fill), so a single mark or colour stays free.
 * - `borrowed look`: `buttonVariants()` on anything outside the shared
 *   components dresses it as a button the browser check can't see (it finds
 *   controls by their `data-control`). A link is a `ButtonLink`, anything
 *   else a `Button`.
 *
 * Any finding fails: there is no list of known ones (#516 emptied it).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import { baseClass, createClassReader } from "./class-strings.mjs";

const rootArgument = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const rootDir = rootArgument
  ? path.resolve(rootArgument)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const sharedComponentsDir = path.join("src", "shared", "components");
const primitivesDir = path.join(sharedComponentsDir, "ui");
/* Dev-only specimens draw mock-ups on purpose. */
const galleryDir = path.join(
  "src",
  "features",
  "system",
  "components",
  "gallery",
);

/* The shared controls and labels whose look is theirs alone. */
const controlHosts = new Set([
  "BackLink",
  "Badge",
  "Button",
  "ButtonLink",
  "Checkbox",
  "CheckboxCard",
  "ChoiceChip",
  "ComboboxTrigger",
  "CornerRemoveButton",
  "IconDisc",
  "Input",
  "InputGroup",
  "InputGroupButton",
  "NewPlayTrigger",
  "NumberStepper",
  "PageTab",
  "PageTabMenu",
  "PageTabs",
  "PasswordInput",
  "PickedMark",
  "RadioCard",
  "RemovableChip",
  "ResetListButton",
  "SearchControl",
  "SegmentedControl",
  "SelectControl",
  "SelectTrigger",
  "SlotPicker",
  "StatusBadge",
  "StepNumber",
  "Switch",
  "TagLabel",
  "TextLink",
  "Textarea",
]);
const controlClassProps = new Set(["className", "triggerClassName"]);

/* Raw elements that act: drawn as a control, they should be one. */
const rawControls = new Set(["a", "button", "Link", "label"]);

/*
 * A class that draws a look rather than placing a thing. Alignment,
 * wrapping and stretching to the parent stay layout.
 */
const lookClass =
  /^(?:rounded(?:-.+)?|(?:min-|max-)?h-.+|size-.+|p[xytblrse]?-.+|border(?:-.+)?|bg-.+|text-.+|font-.+|shadow(?:-.+)?|ring(?:-.+)?|copy-.+|leading-.+|tracking-.+|sticker|plain-card|card-frame|bubble|tile(?:-link)?)$/;
const layoutException =
  /^(?:text-(?:left|center|right|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)|(?:min-|max-)?h-(?:full|auto|0|fit|dvh|svh|screen)|size-full|max-h-.+|p[xytblrse]?-0|border-none)$/;

const lookClassesIn = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => {
      const base = baseClass(token);
      return lookClass.test(base) && !layoutException.test(base);
    });

/* A whole control's look: a corner with a height, an edge or a fill. */
const drawsControl = (looks) =>
  looks.some((token) => /^rounded/.test(baseClass(token))) &&
  looks.some((token) =>
    /^(?:(?:min-)?h-|size-|border|bg-)/.test(baseClass(token)),
  );

const listSourceFiles = (dir, extension) => {
  const absolute = path.join(rootDir, dir);
  if (!fs.existsSync(absolute)) return [];
  return fs
    .readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(extension) &&
        !/\.(test|spec)\.tsx?$/.test(entry.name),
    )
    .map((entry) =>
      path.relative(rootDir, path.join(entry.parentPath, entry.name)),
    )
    .sort();
};

const findings = [];

const scanFile = (file) => {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(rootDir, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const lineOf = (node) =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const report = (rule, node, detail) =>
    findings.push({ detail, file, line: lineOf(node), rule });

  const stringsOf = createClassReader(source);
  const looksOf = (node) => [
    ...new Set(stringsOf(node).flatMap(lookClassesIn)),
  ];

  /* Constants of this file made by `buttonVariants()`. */
  const buttonLooks = new Set();
  const callsButtonVariants = (node) =>
    Boolean(node) &&
    ((ts.isCallExpression(node) &&
      node.expression.getText(source) === "buttonVariants") ||
      Boolean(ts.forEachChild(node, callsButtonVariants)));
  const borrowsButtonLook = (node) =>
    callsButtonVariants(node) ||
    Boolean(
      node &&
      ((ts.isIdentifier(node) && buttonLooks.has(node.text)) ||
        ts.forEachChild(node, borrowsButtonLook)),
    );
  const findButtonLooks = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer &&
      ts.isCallExpression(node.initializer) &&
      callsButtonVariants(node.initializer)
    ) {
      buttonLooks.add(node.name.text);
    }
    ts.forEachChild(node, findButtonLooks);
  };
  findButtonLooks(source);

  const inPrimitives = file.startsWith(primitivesDir + path.sep);
  const sharedComponentDirs = [
    path.join("src", "shared", "components"),
    path.join("src", "modules", "mainline", "shared", "components"),
  ];
  const isSharedComponent =
    sharedComponentDirs.some((dir) => file.startsWith(dir + path.sep)) ||
    (file.startsWith(path.join("src", "modules", "reference") + path.sep) &&
      file.split(path.sep).includes("components"));

  const visit = (node) => {
    if (ts.isJsxAttribute(node) && node.initializer) {
      const element = node.parent.parent;
      const tag = element.tagName.getText(source);
      const name = node.name.getText(source);
      const value = ts.isJsxExpression(node.initializer)
        ? node.initializer.expression
        : node.initializer;

      if (
        !inPrimitives &&
        controlHosts.has(tag) &&
        controlClassProps.has(name)
      ) {
        const looks = looksOf(value);
        if (looks.length) {
          report("layout only", node, `<${tag}> ${looks.join(" ")}`);
        }
      }

      if (
        !file.startsWith(sharedComponentsDir + path.sep) &&
        !controlHosts.has(tag) &&
        name === "className" &&
        borrowsButtonLook(value)
      ) {
        report("borrowed look", node, `<${tag}> buttonVariants()`);
      }

      if (!isSharedComponent && rawControls.has(tag) && name === "className") {
        const looks = looksOf(value);
        if (drawsControl(looks)) {
          report("hand-drawn control", node, `<${tag}> ${looks.join(" ")}`);
        }
      }
    }

    if (
      !inPrimitives &&
      ts.isVariableStatement(node) &&
      node.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
      )
    ) {
      for (const declaration of node.declarationList.declarations) {
        if (
          ts.isIdentifier(declaration.name) &&
          /ClassNames?$/.test(declaration.name.text)
        ) {
          const looks = looksOf(declaration.initializer);
          if (file.endsWith(".tsx") ? looks.length : drawsControl(looks)) {
            report(
              "exported look",
              declaration,
              `${declaration.name.text} ${looks.slice(0, 6).join(" ")}`,
            );
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);
};

for (const file of [
  ...listSourceFiles("src", ".tsx"),
  ...listSourceFiles("src", ".ts"),
]) {
  if (file.startsWith(galleryDir + path.sep)) continue;
  scanFile(file);
}

if (findings.length) {
  console.error(
    "A control's look set outside its component (see the voydex-components skill):\n",
  );
  console.error(
    findings
      .map(
        (finding) =>
          `  ${finding.file.split(path.sep).join("/")}:${finding.line}  ${finding.rule}: ${finding.detail}`,
      )
      .join("\n"),
  );
  process.exit(1);
}

console.log("Control looks: none set outside their components.");
