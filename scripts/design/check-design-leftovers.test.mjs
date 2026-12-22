import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

/*
 * The design check run as it is on a small made-up project, so each rule is
 * seen to fail on the look it retires and to let the right way through. A
 * pattern that stops matching would otherwise pass every file in silence.
 *
 * The copy sits under node_modules, so the script still finds TypeScript.
 */
const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const scriptPath = path.join("scripts", "design", "check-design-leftovers.mjs");

/* [file, its text, the finding it must raise, or null for none]. */
const cases = [
  /* The retired journal look, anywhere. */
  ["docs/fonts.md", "Headings were set in DM Sans.", "DM Sans font"],
  ["docs/plain.md", "Headings are set in Baloo 2.", null],
  [
    "src/modules/mainline/serif.tsx",
    '<p className="font-serif" />',
    "serif font utility",
  ],

  /* One place for each style: copy-* text styles, not size and weight. */
  [
    "src/modules/mainline/hand-text.tsx",
    '<p className="text-13 font-semibold" />',
    "a text size and weight set by hand",
  ],
  ["src/modules/mainline/copy-text.tsx", '<p className="copy-strong" />', null],
  [
    "src/modules/mainline/heading-text.tsx",
    '<h2 className="font-display text-15 font-bold" />',
    null,
  ],
  [
    "src/modules/mainline/retired-size.tsx",
    '<p className="text-14" />',
    "a retired text size",
  ],
  ["src/modules/mainline/kept-size.tsx", '<p className="text-15" />', null],
  [
    "src/shared/components/ui/input.tsx",
    '<input className="text-16 sm:text-15" />',
    null,
  ],

  /* A button's wait is its pending look, never drawn by hand. */
  [
    "src/modules/mainline/hand-spinner.tsx",
    '<Button>{saving ? <Spinner data-icon="inline-start" /> : null}Save</Button>',
    "a button's wait drawn by hand",
  ],
  [
    "src/modules/mainline/hand-words.tsx",
    '<Button>{saving ? "Saving…" : "Save"}</Button>',
    "a button's wait drawn by hand",
  ],
  [
    "src/modules/mainline/pending-button.tsx",
    "<Button pending={saving}>Save</Button>",
    null,
  ],

  /* Facts sit apart by space or a thin line, never on middle dots. */
  [
    "src/modules/mainline/dotted-facts.tsx",
    "<p>{`${name} \u00b7 Lv. ${level}`}</p>",
    "a middle dot between facts",
  ],
  [
    "src/modules/mainline/spaced-facts.tsx",
    "<FactRow facts={[name, `Lv. ${level}`]} />",
    null,
  ],

  /* Gaps, corners and icons keep to their steps. */
  [
    "src/modules/mainline/retired-gap.tsx",
    '<div className="flex gap-5" />',
    "a retired gap step",
  ],
  ["src/modules/mainline/kept-gap.tsx", '<div className="flex gap-6" />', null],
  [
    "src/modules/mainline/retired-corner.tsx",
    '<div className="rounded-xl" />',
    "a retired corner size",
  ],
  [
    "src/modules/mainline/kept-corner.tsx",
    '<div className="rounded-2xl" />',
    null,
  ],
  [
    "src/modules/mainline/numeric-icon.tsx",
    "<AppIcon icon={appIcons.add} size={16} />",
    "a numeric AppIcon size",
  ],
  [
    "src/modules/mainline/named-icon.tsx",
    '<AppIcon icon={appIcons.add} size="md" />',
    null,
  ],

  /* Depth and motion: no presses that move, no gradients, no glass. */
  [
    "src/modules/mainline/moving-press.tsx",
    '<button className="active:translate-y-px" />',
    "a press that moves",
  ],
  [
    "src/modules/mainline/gradient.tsx",
    '<div className="bg-linear-to-r from-action" />',
    "gradient fill",
  ],
  [
    "src/modules/mainline/glass.tsx",
    '<div className="backdrop-blur-sm" />',
    "glass",
  ],
  [
    "src/modules/mainline/hand-edge.tsx",
    '<div className="shadow-[0_2px_0_var(--line)]" />',
    "an edge drawn by hand",
  ],
  [
    "src/modules/mainline/hand-ring.tsx",
    '<a className="focus-visible:outline-3" />',
    "a focus ring by hand",
  ],

  /* One component per family. */
  [
    "src/modules/mainline/link-button.tsx",
    '<Button variant="link">More</Button>',
    "Button link variant",
  ],
  [
    "src/modules/mainline/own-sheet.tsx",
    "<SheetContent>Filters</SheetContent>",
    "a sheet or dialog built on the primitive's content",
  ],
  [
    "src/modules/mainline/own-confirm.tsx",
    "<AlertDialogContent>Delete it?</AlertDialogContent>",
    "a sheet or dialog built on the primitive's content",
  ],
  [
    "src/shared/components/overlays/overlay-sheet.tsx",
    "<SheetContent>{children}</SheetContent>",
    null,
  ],
  [
    "src/modules/mainline/hand-tile.tsx",
    '<div className="rounded-lg bg-surface-2 p-3" />',
    "an inset tile drawn by hand",
  ],
  [
    "src/modules/mainline/padded-card.tsx",
    '<Card className="p-4">Team</Card>',
    'padding set by hand on <Card> (use size="sm" or p-0)',
  ],
  [
    "src/modules/mainline/unpadded-card.tsx",
    '<Card className="p-0">Team</Card>',
    null,
  ],
  [
    "src/modules/mainline/hand-corner-mark.tsx",
    '<PokemonCard><span className="absolute top-2 right-2" /></PokemonCard>',
    "a corner mark placed by hand on a Pokémon card",
  ],

  /* Hover labels are the shared tip, never the browser's own. */
  [
    "src/modules/mainline/native-title.tsx",
    '<div title="Bulbasaur" />',
    "a native title hover on <div>",
  ],
  [
    "src/modules/mainline/svg-title.tsx",
    "<svg><title>Bulbasaur</title></svg>",
    "a native title element",
  ],
  [
    "src/modules/mainline/prop-title.tsx",
    '<SectionHeader title="Team" />',
    null,
  ],
];

let root = "";
let findings = [];

beforeAll(() => {
  fs.mkdirSync(path.join(repoRoot, "node_modules", ".cache"), {
    recursive: true,
  });
  root = fs.mkdtempSync(
    path.join(repoRoot, "node_modules", ".cache", "design-check-"),
  );
  fs.mkdirSync(path.join(root, path.dirname(scriptPath)), { recursive: true });
  fs.copyFileSync(path.join(repoRoot, scriptPath), path.join(root, scriptPath));

  for (const [file, text] of cases) {
    fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), `${text}\n`);
  }

  const run = spawnSync(process.execPath, [path.join(root, scriptPath)], {
    encoding: "utf8",
  });

  findings = run.stderr
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => /^\S+:\d+\s{2}/.test(line));
});

afterAll(() => {
  if (root) fs.rmSync(root, { force: true, recursive: true });
});

describe("the design check", () => {
  it.each(cases)("%s", (file, _text, expected) => {
    const raised = findings
      .filter((line) => line.startsWith(`${path.normalize(file)}:`))
      .map((line) => line.replace(/^\S+:\d+\s{2}/, ""));

    if (expected === null) {
      expect(raised).toEqual([]);
    } else {
      expect(raised).toEqual([expect.stringContaining(expected)]);
    }
  });
});
