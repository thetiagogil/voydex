#!/usr/bin/env node

/*
 * Fails when anything from a retired look is still referenced. Soft Clay
 * replaced the journal design in place: the journal tokens and classes, DM
 * Sans and Lora, the valley background and paper texture, the old meaning
 * colours, the realistic type scenery and glows, and the V1 styling docs.
 * Phase 4 then retired the raised "clicky" look: hard lips under surfaces,
 * buttons that move when pressed, and the lip tokens. The source rules below
 * guard the component rules too (see docs/app/design-system.md).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const rootDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);

const scannedRoots = ["src", "docs", "scripts", "public", ".claude"];
const scannedFiles = [
  "package.json",
  "components.json",
  "CLAUDE.md",
  "README.md",
];
const textExtensions = new Set([
  ".css",
  ".js",
  ".json",
  ".md",
  ".mjs",
  ".svg",
  ".ts",
  ".tsx",
]);
/* This guard, its test and the brief name what was retired, so they may mention it. */
const ignoredFiles = new Set([
  path.join("scripts", "design", "check-design-leftovers.mjs"),
  path.join("scripts", "design", "check-design-leftovers.test.mjs"),
  path.join("docs", "design", "soft-clay-brief.md"),
  path.join("docs", "decisions", "0004-soft-clay-design-system.md"),
]);

const retired = [
  { label: "DM Sans font", pattern: /dm[- ]sans/i },
  { label: "Lora font", pattern: /\blora\b/i },
  { label: "serif font utility", pattern: /\bfont-serif\b/ },
  {
    label: "valley background",
    pattern: /bg-(?:day|night)\.webp|\/backgrounds\//,
  },
  { label: "journal paper texture", pattern: /journal-paper-texture/ },
  {
    label: "journal design token or class",
    pattern:
      /\bapp-(?:page-surface|background|nav-[a-z-]+|module-trigger|surface-border|surface-shadow|journal-[a-z-]+)\b|--app-[a-z-]+/,
  },
  {
    label: "journal card variant",
    pattern: /variant(?:=|:\s*)"journal"|^\s*journal:\s*"/m,
  },
  { label: "field-guide type badge", pattern: /field-guide/ },
  {
    label: "retired meaning colour",
    pattern:
      /\b(?:text|bg|border|ring|fill|stroke|from|to)-(?:success|info|warning|rare|legendary|mythic|seen|battle|milestone|decision)(?:\/\d+)?\b/,
  },
  {
    label: "retired game colour variable",
    pattern: /--pokemon-(?:game|type)-color|game-tokens\.css/,
  },
  {
    label: "portrait glow or scenery",
    pattern: /glowClassName|backgroundImageUrl|hover-shadow/,
  },
  {
    label: "journal shadow scale (use a Soft Clay shadow role)",
    pattern: /(?<!drop-)\bshadow-(?:2xs|xs|sm|md|lg|xl|2xl)\b/,
  },
  {
    label: "retired V1 styling doc",
    pattern: /design\/v1\/|v1-screen-flow|visual-language\.md/,
  },
];

/*
 * Rules for the app's own source only (src/), where the components live:
 * each names what replaced the retired look. `allow` lists the files a rule
 * permits on purpose, `only` limits it to some folders, `fileContains`
 * to files whose text matches, and `skipTests` leaves unit tests out.
 */
const sourceRules = [
  {
    label:
      "a white band sized by hand (controls wear no band; corner marks take bubble)",
    pattern:
      /\b(?:border|ring)-[1-9](?:\.\d+)?\s+(?:border|ring)-white\b|\b(?:border|ring)-white\s+(?:border|ring)-[1-9]\b|0_0_0_[\d.]+px_#fff/,
    /*
     * The controls: primitives, the top bar, a Play's tabs and the marks
     * on a card's corner. Pictures (covers, portraits) keep their own frame.
     */
    only: [
      path.join("src", "shared", "components", "ui"),
      path.join("src", "shared", "components", "labels", "picked-mark.tsx"),
      path.join("src", "shared", "components", "labels", "corner-bubble.tsx"),
      path.join("src", "features", "app-shell"),
      path.join(
        "src",
        "modules",
        "mainline",
        "features",
        "plays",
        "hub",
        "shell",
      ),
    ],
  },
  {
    label:
      "a white band drawn by hand in a shadow (use bubble, sticker or moment-ring)",
    pattern: /0_0_0_[\d.]+px_#fff/,
  },
  {
    label:
      "a hand-sized text, tracking or line height (use a title step, the type scale or a named leading)",
    pattern: /\btext-\[\d[\d.]*(?:px|rem)\]|\btracking-\[|\bleading-\[/,
  },
  {
    label:
      "a card's line or edge drawn by hand (use Card, Card interactive for what opens, or plain-card)",
    pattern:
      /(?<![-\w])shadow-(?:card|open)(?![-\w])|(?:var)?\(--shadow-(?:card|open)\)/,
    /* A test may name the class it expects a card to wear. */
    skipTests: true,
    /*
     * The card itself, the toolbar's pill, the gallery's token specimens and
     * the front page's picture of a History row.
     */
    allow: [
      path.join(
        "src",
        "features",
        "site",
        "components",
        "intro",
        "intro-stages.tsx",
      ),
      path.join("src", "shared", "components", "ui", "card.tsx"),
      path.join("src", "shared", "components", "rows", "filter-toolbar.tsx"),
      path.join(
        "src",
        "features",
        "system",
        "components",
        "gallery",
        "gallery-foundations.tsx",
      ),
      path.join(
        "src",
        "features",
        "system",
        "components",
        "gallery",
        "gallery-parts.tsx",
      ),
    ],
  },
  {
    label: "a focus ring by hand (use focus-ring or focus-ring-inset)",
    pattern: /(?<![-\w])focus-visible:outline-3\b/,
  },
  {
    label:
      "an edge drawn by hand (a card you can open takes shadow-open, sticker, plain-card or card-frame)",
    pattern: /(?:shadow-\[|,)0_[1-9][\d.]*px_0(?:_|,|\])/,
  },
  {
    label: "retired lip token (use shadow-card, shadow-open or shadow-button)",
    pattern:
      /\bshadow-(?:quiet|action|game)\b|--shadow-quiet-value|--clay-edge|--sticker-lip/,
  },
  {
    label:
      "a band on a pick (a selected tab, chip or segment is filled, with no bubble)",
    pattern:
      /\bbg-(?:calm|select-soft)\s+bubble\b|\bbubble\s+bg-(?:calm|select-soft)\b/,
    /* Marks on a card (the picked tick, a fold's dot) keep their band. */
    allow: [
      path.join("src", "shared", "components", "labels", "picked-mark.tsx"),
      path.join("src", "shared", "components", "surfaces", "fold.tsx"),
    ],
  },
  {
    label:
      "a button's wait drawn by hand (give the Button pending: it keeps its words and its spinner takes the icon's place)",
    pattern:
      /<Spinner\s+data-icon=|\?\s*"(?:Saving|Deleting|Importing|Restoring|Backing up|Sending|Logging in|Recording|Updating|Adding)(?:\.\.\.|…)"/,
    skipTests: true,
    allow: [
      path.join(
        "src",
        "shared",
        "components",
        "ui",
        "button-pending-spinner.tsx",
      ),
    ],
  },
  {
    label: "a press that moves (buttons settle onto what they sit on)",
    pattern: /\bactive:[^\s"'`]*translate-y/,
  },
  {
    label: "gradient fill (colour is flat; gradients only mask or texture)",
    pattern: /\bbg-(?:linear|radial|conic|gradient)-/,
  },
  { label: "glass (no blur behind surfaces)", pattern: /\bbackdrop-blur/ },
  {
    label: "Button link variant (words that go somewhere are a TextLink)",
    pattern: /variant(?:=|:\s*)"link"/,
    /* The catalogue names it as what never to use. */
    allow: [
      path.join("src", "features", "system", "catalogue", "data", "actions.ts"),
    ],
  },
  {
    label:
      "a focus lift by hand (focus-ring already lifts the focused element above its siblings)",
    pattern: /focus(?:-visible|-within)?:(?:relative|z-)/,
    allow: [path.join("src", "shared", "components", "ui", "button-group.tsx")],
  },
  {
    label:
      "a control that changes position by breakpoint beside focus-ring (focus-ring sets position: relative while focused, so give it a plain absolute, fixed or sticky class)",
    pattern:
      /(?=.*\bfocus-ring\b)(?=.*(?:^|[\s"'`])(?:max-)?(?:sm|md|lg|xl|2xl):(?:absolute|fixed|sticky)\b)/,
  },
  /*
   * The overlay rule (Design System, Dialog or sheet): every sheet is an
   * `OverlaySheet` and every dialog an `OverlayDialog`, so the title, corner
   * close, footer and scrolling match. A yes-or-no question is a
   * `ConfirmDialog`.
   */
  {
    label:
      "a sheet or dialog built on the primitive's content (use OverlaySheet, OverlayDialog or ConfirmDialog)",
    pattern: /<(?:AlertDialog|Dialog|Sheet)Content\b/,
    allow: [
      path.join(
        "src",
        "shared",
        "components",
        "overlays",
        "confirm-dialog.tsx",
      ),
      path.join(
        "src",
        "shared",
        "components",
        "overlays",
        "overlay-dialog.tsx",
      ),
      path.join("src", "shared", "components", "overlays", "overlay-sheet.tsx"),
    ],
  },
  /*
   * One place for each style (2026-11-19): a screen never sets a text size
   * and a weight together (it takes one of the `copy-*` text styles), and
   * never draws an inset tile by hand (it takes `tile`, `tile-link` or an
   * inset `Card`). Otherwise a restyle reaches only part of the app.
   */
  {
    label:
      "a text size and weight set by hand (use copy-strong, -body, -note, -label, -meta, -mark or -number)",
    pattern:
      /"(?![^"]*(?:font-display|(?:sm|md|lg):text-))[^"]*(?:(?<![-\w:])text-1[2-6](?![-\w])[^"]*(?<![-\w:])font-(?:semibold|bold|extrabold)(?![-\w])|(?<![-\w:])font-(?:semibold|bold|extrabold)(?![-\w])[^"]*(?<![-\w:])text-1[2-6](?![-\w]))[^"]*"/,
    only: [path.join("src", "modules"), path.join("src", "features")],
  },
  /*
   * Four text sizes under the titles (12, 13, 15, 17) and eight gap steps
   * (2, 4, 6, 8, 12, 16, 24, 32px, with 40px and up for page layout). A field
   * alone keeps 16px on phones, where a smaller size makes iOS zoom in.
   */
  {
    label: "a retired text size (use 12, 13, 15 or 17)",
    pattern: /(?<![-\w.])text-14(?![-\w])|(?<![-\w.])text-16(?![-\w])/,
    allow: [
      path.join("src", "shared", "components", "ui", "input.tsx"),
      path.join("src", "shared", "components", "ui", "input-group.tsx"),
      path.join("src", "shared", "components", "ui", "textarea.tsx"),
    ],
  },
  {
    label: "a retired gap step (use 0.5, 1, 1.5, 2, 3, 4, 6 or 8)",
    pattern:
      /(?<![-\w.\[])gap(?:-[xy])?-(?:0\.75|1\.25|1\.75|2\.25|2\.5|3\.5|4\.5|5|5\.5|6\.5|7|7\.5)(?![-\w.])/,
  },
  /*
   * Four icon sizes (14, 16, 20, 24px; emblems above that). A primitive sizes
   * the icons inside it with one of them, never 12, 18 or 22px.
   */
  {
    label: "a retired icon size (use 3.5, 4, 5 or 6)",
    pattern:
      /(?:\[&_svg[^\]]*\]|\[&>svg\]|\*:\[svg\]):size-(?:2|2\.5|3|4\.5|5\.5)(?![-\w.])/,
  },
  /*
   * Two control heights, the same on every screen: 48px and 36px. A small
   * control no longer grows to 40px on phones.
   */
  {
    label: "a phone-only control height (small controls are 36px everywhere)",
    pattern:
      /(?<![-\w:])(?:min-)?h-10(?![-\w])[^"]*(?<![-\w])(?:sm|md):(?:min-)?h-(?:8|9)!?(?![-\w])/,
  },
  /*
   * Three label heights: 24px (a mark in a row or on a card), 28px (a
   * status that stands alone) and 36px (a type chip beside controls). A
   * rounded label never sits between them.
   */
  {
    label: "a label height between 24, 28 and 36px",
    pattern:
      /"[^"]*(?:(?<![-\w:])h-(?:5|5\.5|7\.5|8|8\.5)(?![-\w.])[^"]*(?<![-\w:])rounded-full(?![-\w])|(?<![-\w:])rounded-full(?![-\w])[^"]*(?<![-\w:])h-(?:5|5\.5|7\.5|8|8\.5)(?![-\w.]))[^"]*"/,
    only: [
      path.join("src", "modules"),
      path.join("src", "features"),
      path.join("src", "shared", "components"),
    ],
  },
  {
    label: "an inset tile drawn by hand (use tile, tile-link or an inset Card)",
    pattern:
      /"[^"]*(?:(?<![-\w:])bg-surface-2(?![-\w])[^"]*(?<![-\w:])rounded-(?:sm|lg)(?![-\w])|(?<![-\w:])rounded-(?:sm|lg)(?![-\w])[^"]*(?<![-\w:])bg-surface-2(?![-\w]))[^"]*"/,
    only: [
      path.join("src", "modules", "mainline"),
      path.join("src", "modules", "codex"),
      path.join("src", "features"),
    ],
    allow: [
      path.join(
        "src",
        "features",
        "system",
        "components",
        "gallery",
        "samples",
        "label-samples.tsx",
      ),
    ],
  },
  /*
   * Four corner sizes (Design System, Depth): 6, 14, 24 and 32px, and the
   * pill. The two steps between them were retired on 2026-11-19, so nested
   * corners stop drifting apart.
   */
  {
    label: "a retired corner size (use rounded-xs, -sm, -lg, -2xl or -full)",
    pattern: /(?<![-\w])rounded(?:-[tblrse]{1,2})?-(?:md|xl)(?![-\w])/,
  },
  /*
   * The card-corner rule (Design System, Card corners): a Pokémon card's
   * marks (slot number, warning, shiny, state, Pokédex number) are drawn by
   * the shared marks in `corner-bubble.tsx` and placed by `CornerBubble`,
   * never by hand.
   */
  {
    label:
      "a corner mark placed by hand on a Pokémon card (use CornerBubble with SlotMark, WarningMark or ShinyMark)",
    pattern:
      /(?<![-\w])absolute\b[^"'`]*(?<![-\w])-?(?:top|right|bottom|left|start|end)-(?:\d|\[)|(?<![-\w])-?(?:top|right|bottom|left|start|end)-(?:\d|\[)[^"'`]*(?<![-\w])absolute\b/,
    fileContains: /\bPokemon(?:Card|CollectorCard)\b/,
  },
  {
    label:
      "a corner mark's band or shadow drawn by hand on a Pokémon card (use the shared mark, drawn with bubble)",
    pattern:
      /(?<![-\w])bubble\b[^"'`]*(?<![-\w])absolute\b|(?<![-\w])absolute\b[^"'`]*(?<![-\w])bubble\b/,
    fileContains: /\bPokemon(?:Card|CollectorCard)\b/,
  },
  /*
   * Small facts are never strung on middle dots (#473): `FactRow` sets
   * facts apart by space and names of one kind by a thin line, and text
   * that can't draw either says it in words. The type matrix's neutral
   * mark is a mark in its own cell, not a separator.
   */
  {
    label:
      "a middle dot between facts (use FactRow: space for facts, a thin line for names, words in plain text)",
    pattern: /\u00b7/,
    skipTests: true,
    allow: [
      path.join(
        "src",
        "modules",
        "mainline",
        "shared",
        "components",
        "type-matchup-cell.tsx",
      ),
    ],
  },
];

/* Vendored third-party skills describe their own examples, not Voydex. */
const ignoredDirectories = [path.join(".claude", "skills", "shadcn")];

const collectFiles = (relativeDir) => {
  const absoluteDir = path.join(rootDir, relativeDir);

  if (!fs.existsSync(absoluteDir) || ignoredDirectories.includes(relativeDir)) {
    return [];
  }

  return fs
    .readdirSync(absoluteDir, { withFileTypes: true })
    .flatMap((entry) => {
      const relativePath = path.join(relativeDir, entry.name);

      if (entry.isDirectory()) {
        return collectFiles(relativePath);
      }

      return textExtensions.has(path.extname(entry.name)) ? [relativePath] : [];
    });
};

const files = [
  ...scannedRoots.flatMap(collectFiles),
  ...scannedFiles.filter((file) => fs.existsSync(path.join(rootDir, file))),
].filter((file) => !ignoredFiles.has(file));

const findings = [];

for (const file of files) {
  const lines = fs.readFileSync(path.join(rootDir, file), "utf8").split("\n");

  const text = lines.join("\n");
  const rules = file.startsWith(`src${path.sep}`)
    ? [
        ...retired,
        ...sourceRules.filter(
          (rule) =>
            !rule.allow?.includes(file) &&
            !(rule.skipTests && /\.test\.tsx?$/.test(file)) &&
            (!rule.only || rule.only.some((scope) => file.startsWith(scope))) &&
            (!rule.fileContains || rule.fileContains.test(text)),
        ),
      ]
    : retired;

  lines.forEach((line, index) => {
    for (const { label, pattern } of rules) {
      if (pattern.test(line)) {
        findings.push(`${file}:${index + 1}  ${label}`);
      }
    }
  });
}

/*
 * Hover labels are the shared `Tooltip` (`IconTip`), never the browser's
 * `title` attribute: it opens late, never on touch, ignores Soft Clay and can
 * make a screen reader say a name twice. A `title` prop on our own components
 * (a heading, a dialog name) is fine; on a DOM element, a wrapper of one or
 * as an SVG's <title> it is not.
 */
const domTitleHosts = new Set([
  "Badge",
  "Button",
  "DropdownMenuItem",
  "Image",
  "Link",
]);

for (const file of files) {
  if (!file.startsWith(`src${path.sep}`) || !file.endsWith(".tsx")) {
    continue;
  }

  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(rootDir, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const visit = (node) => {
    /* A <title> element (an SVG's hover label) is a native hover too. */
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(source) === "title"
    ) {
      const { line } = source.getLineAndCharacterOfPosition(node.getStart());

      findings.push(
        `${file}:${line + 1}  a native title element, a hover in an svg (use Tooltip or IconTip)`,
      );
    }

    if (ts.isJsxAttribute(node) && node.name.getText(source) === "title") {
      const tag = node.parent.parent.tagName.getText(source);

      if (/^[a-z]/.test(tag) || domTitleHosts.has(tag)) {
        const { line } = source.getLineAndCharacterOfPosition(node.getStart());

        findings.push(
          `${file}:${line + 1}  a native title hover on <${tag}> (use Tooltip or IconTip)`,
        );
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);
}

/*
 * A card sets its own padding: 20px on phones and 24px from 640px for a
 * section, 16px for a card in a list or grid (\`size="sm"\`). A screen may
 * only take it away (\`p-0\`, \`px-0\`) when the content pads itself. An
 * \`AppIcon\` takes one of its four named sizes, never a number or a size
 * class between them. A \`Spinner\` never takes the action red.
 */
const cardHosts = new Set(["Card", "DetailSectionCard", "OfferCard"]);
const cardPadding =
  /(?<![-\w\[(])(?:[a-z0-9]+:)*p[xytblrse]?-(?!0(?![.\d]))[\d.]+(?![-\w.])/;
const retiredIconClass = /(?<![-\w])size-(?:2|2\.5|3|4\.5|5\.5)(?![-\w.])/;

for (const file of files) {
  if (!file.startsWith(`src${path.sep}`) || !file.endsWith(".tsx")) {
    continue;
  }

  const source = ts.createSourceFile(
    file,
    fs.readFileSync(path.join(rootDir, file), "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const report = (node, message) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());

    findings.push(`${file}:${line + 1}  ${message}`);
  };
  const visit = (node) => {
    if (ts.isJsxAttribute(node) && node.initializer) {
      const tag = node.parent.parent.tagName.getText(source);
      const name = node.name.getText(source);
      const value = node.initializer.getText(source);

      if (
        cardHosts.has(tag) &&
        name === "className" &&
        cardPadding.test(value)
      ) {
        report(node, `padding set by hand on <${tag}> (use size="sm" or p-0)`);
      }

      if (tag === "AppIcon" && name === "size" && /^\{\s*\d/.test(value)) {
        report(node, "a numeric AppIcon size (use sm, md, lg or xl)");
      }

      if (
        tag === "AppIcon" &&
        name === "className" &&
        retiredIconClass.test(value)
      ) {
        report(node, "a retired icon size (use AppIcon size sm, md, lg or xl)");
      }

      if (
        tag === "Spinner" &&
        name === "className" &&
        /(?<![-\w])text-action/.test(value)
      ) {
        report(
          node,
          "a red loading spinner (on its own it is the progress blue, text-progress; red is the bar and actions)",
        );
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(source);
}

if (findings.length) {
  console.error(
    "A retired look or a native title hover is still referenced:\n",
  );
  console.error(findings.map((finding) => `  ${finding}`).join("\n"));
  process.exit(1);
}

console.log(`No retired design references in ${files.length} files.`);
