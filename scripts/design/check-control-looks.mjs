#!/usr/bin/env node

/*
 * One component per job, and the look lives in the component. Three rules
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
 *   component, or stays inside the one component that wears it.
 *
 * Today's offenders sit in `control-looks-allow.json`, each with the slice
 * of #516 that removes it. A file's count must match exactly: a new
 * offender fails, and so does a fixed one until its entry is lowered.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootArgument = process.argv.slice(2).find((arg) => !arg.startsWith("--"));
const rootDir = rootArgument
  ? path.resolve(rootArgument)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const allowPath = path.join(
  rootDir,
  "scripts",
  "design",
  "control-looks-allow.json",
);

const primitivesDir = path.join("src", "shared", "components", "ui");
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
  "Checkbox",
  "CheckboxCard",
  "ChoiceChip",
  "ComboboxTrigger",
  "CornerRemoveButton",
  "IconDisc",
  "Input",
  "InputGroup",
  "InputGroupButton",
  "NumberStepper",
  "PasswordInput",
  "PickedMark",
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

/* `md:hover:!h-9!` → `h-9`. Variants in brackets keep their colons. */
const baseClass = (token) => {
  let depth = 0;
  let cut = 0;
  for (let index = 0; index < token.length; index += 1) {
    const char = token[index];
    if (char === "[" || char === "(") depth += 1;
    if (char === "]" || char === ")") depth -= 1;
    if (char === ":" && depth === 0) cut = index + 1;
  }
  return token.slice(cut).replace(/^!|!$/g, "").replace(/^-/, "");
};

const lookClassesIn = (text) =>
  text
    .split(/\s+/)
    .filter(Boolean)
    .filter((token) => {
      const base = baseClass(token);
      return lookClass.test(base) && !layoutException.test(base);
    });

const listSourceFiles = (dir) => {
  const absolute = path.join(rootDir, dir);
  if (!fs.existsSync(absolute)) return [];
  return fs
    .readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter(
      (entry) =>
        entry.isFile() &&
        entry.name.endsWith(".tsx") &&
        !/\.(test|spec)\.tsx$/.test(entry.name),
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
    ts.ScriptKind.TSX,
  );
  const lineOf = (node) =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  const report = (rule, node, detail) =>
    findings.push({ detail, file, line: lineOf(node), rule });

  /* Every `const name = …` in the file, so a class kept aside is read too. */
  const constants = new Map();
  const collect = (node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer
    ) {
      constants.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, collect);
  };
  collect(source);

  /*
   * The class strings an expression holds, following same-file constants.
   * A `buttonVariants(...)` call is the button's own look: its arguments
   * are variant names, not classes.
   */
  const stringsOf = (node, seen = new Set()) => {
    if (!node) return [];
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      return [node.text];
    }
    if (ts.isTemplateExpression(node)) {
      return [
        node.head.text,
        ...node.templateSpans.flatMap((span) => [
          ...stringsOf(span.expression, seen),
          span.literal.text,
        ]),
      ];
    }
    if (ts.isIdentifier(node)) {
      const value = constants.get(node.text);
      if (!value || seen.has(node.text)) return [];
      seen.add(node.text);
      return stringsOf(value, seen);
    }
    if (
      ts.isCallExpression(node) &&
      /Variants$/.test(node.expression.getText(source))
    ) {
      return [];
    }
    if (
      ts.isPropertyAccessExpression(node) ||
      ts.isElementAccessExpression(node)
    ) {
      return stringsOf(node.expression, seen);
    }
    if (ts.isPropertyAssignment(node)) {
      return stringsOf(node.initializer, seen);
    }
    const strings = [];
    ts.forEachChild(node, (child) => {
      strings.push(...stringsOf(child, seen));
    });
    return strings;
  };
  const looksOf = (node) => [
    ...new Set(stringsOf(node).flatMap(lookClassesIn)),
  ];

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

      if (!isSharedComponent && rawControls.has(tag) && name === "className") {
        const looks = looksOf(value);
        const drawn =
          looks.some((token) => /^rounded/.test(baseClass(token))) &&
          looks.some((token) =>
            /^(?:(?:min-)?h-|size-|border|bg-)/.test(baseClass(token)),
          );
        if (drawn) {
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
          if (looks.length) {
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

for (const file of listSourceFiles("src")) {
  if (file.startsWith(galleryDir + path.sep)) continue;
  scanFile(file);
}

const allowed = fs.existsSync(allowPath)
  ? JSON.parse(fs.readFileSync(allowPath, "utf8")).entries
  : [];
const keyOf = ({ file, rule }) => `${file.split(path.sep).join("/")}  ${rule}`;

const counts = new Map();
for (const finding of findings) {
  const key = keyOf(finding);
  counts.set(key, [...(counts.get(key) ?? []), finding]);
}

const problems = [];
const allowKeys = new Set();
for (const entry of allowed) {
  const key = keyOf(entry);
  allowKeys.add(key);
  const found = counts.get(key)?.length ?? 0;
  if (found < entry.count) {
    problems.push(
      `  ${key}: ${entry.count} allowed, ${found} left. Lower or remove its entry in control-looks-allow.json.`,
    );
  }
}
for (const [key, list] of counts) {
  const entry = allowed.find((item) => keyOf(item) === key);
  if (entry && list.length <= entry.count) continue;
  const over = entry ? list.length - entry.count : list.length;
  problems.push(
    `  ${key}: ${over} new${entry ? ` (beyond the ${entry.count} allowed)` : ""}`,
    ...list.map(
      (finding) => `      ${finding.file}:${finding.line}  ${finding.detail}`,
    ),
  );
}

if (process.argv.includes("--list")) {
  for (const [key, list] of counts) console.log(`${list.length}\t${key}`);
  process.exit(0);
}

if (problems.length) {
  console.error(
    "A control's look set outside its component (see the voydex-components skill):\n",
  );
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(
  `Control looks: none set outside their components (${findings.length} allowed while #516 removes them).`,
);
