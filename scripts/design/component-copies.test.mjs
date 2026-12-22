import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { findCopies } from "./component-copies.mjs";
import { readComponentParts } from "./component-parts.mjs";

/*
 * The copy finder on a small made-up project: each rule is seen to fail on
 * a copy and to let through a part that uses the shared piece.
 */
let projectDir;

const shared = {
  "src/shared/components/ui/kit.tsx":
    "const Part = () => <div />;\nexport { Part as Card, Part as Button, Part as AlertDialog, Part as AlertDialogContent, Part as AlertDialogTitle, Part as AlertDialogFooter, Part as TipCard };",
  "src/shared/components/overlays/overlay-sheet.tsx":
    "export const OverlaySheet = () => <div />;",
  "src/shared/components/page/section-head.tsx":
    "export const SectionHead = () => <div />;",
};
const confirm = (name) =>
  `export const ${name} = () => <AlertDialog><AlertDialogContent><AlertDialogTitle /><AlertDialogFooter><Button /></AlertDialogFooter></AlertDialogContent></AlertDialog>;`;

const find = (files, lists = {}) => {
  projectDir = fs.mkdtempSync(path.join(os.tmpdir(), "component-copies-"));
  for (const [file, text] of Object.entries({ ...shared, ...files })) {
    const target = path.join(projectDir, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, text);
  }

  const { copies, stale } = findCopies(readComponentParts(projectDir), {
    alike: [],
    filled: [],
    known: [],
    ...lists,
  });

  return {
    copies: copies.map(({ pieces, rule }) => [
      rule,
      ...pieces.map(({ name }) => name),
    ]),
    stale,
  };
};

const inPlays = (name) => `src/modules/mainline/features/plays/${name}.tsx`;

afterEach(() => {
  fs.rmSync(projectDir, { recursive: true, force: true });
});

describe("a screen part named like a job", () => {
  it("passes on the shared piece, its own or through a part it uses", () => {
    expect(
      find({
        [inPlays("note-sheet")]:
          "export const NoteSheet = () => <OverlaySheet />;",
        [inPlays("next-sheet")]:
          "export const NextSheet = () => <NoteSheet />;",
        [inPlays("fact-card")]:
          'const panel = cn("tile", "flex");\nexport const FactCard = () => <div className={panel} />;',
      }).copies,
    ).toEqual([]);
  });

  it("fails on its own version of the job", () => {
    expect(
      find({
        [inPlays("note-sheet")]:
          'export const NoteSheet = () => <div className="fixed" />;',
        [inPlays("map-header")]:
          "export const MapHeader = () => <header><h2>Map</h2></header>;",
      }).copies,
    ).toEqual([
      ["own version", "MapHeader"],
      ["own version", "NoteSheet"],
    ]);
  });

  it("fails on a box drawn by hand, but not on a round mark", () => {
    expect(
      find({
        [inPlays("a-card")]:
          'export const ACard = () => <Card><div className="md:rounded-lg bg-surface" /></Card>;',
        [inPlays("b-card")]:
          'export const BCard = () => <Card><span className="rounded-full bg-surface" /></Card>;',
      }).copies,
    ).toEqual([["own look", "ACard"]]);
  });

  it("says nothing of a shared component", () => {
    expect(
      find({
        "src/modules/mainline/shared/components/play-card.tsx":
          'export const PlayCard = () => <div className="rounded-lg bg-surface" />;',
      }).copies,
    ).toEqual([]);
  });
});

describe("twins", () => {
  const twins = {
    [inPlays("remove")]: confirm("RemovePlay"),
    [inPlays("settings")]:
      `export const Settings = () => <Card>{open ? ${confirm("X").replace("export const X = () => ", "").replace(";", "")} : null}</Card>;`,
  };

  it("fails on the same parts in the same shape, inside another piece too", () => {
    expect(find(twins).copies).toEqual([["twins", "RemovePlay", "Settings"]]);
  });

  it("lets through a group with its issue or its reason", () => {
    const pieces = ["RemovePlay", "Settings"];

    expect(find(twins, { known: [{ issue: 1, pieces }] })).toEqual({
      copies: [],
      stale: [],
    });
    expect(find(twins, { alike: [{ pieces, why: "" }] })).toEqual({
      copies: [],
      stale: [],
    });
  });

  it("fails on a third copy of a known group", () => {
    const { copies } = find(
      { ...twins, [inPlays("archive")]: confirm("ArchivePlay") },
      { known: [{ issue: 1, pieces: ["RemovePlay", "Settings"] }] },
    );

    expect(copies).toHaveLength(2);
    expect(copies.every((copy) => copy.includes("ArchivePlay"))).toBe(true);
  });

  it("leaves what a screen puts in a filled part alone", () => {
    const tip = (name) =>
      `export const ${name} = () => <TipCard><Card><Button /><AlertDialogTitle /><AlertDialogFooter /><OverlaySheet /></Card></TipCard>;`;
    const files = {
      [inPlays("a")]: tip("StampTip"),
      [inPlays("b")]: tip("DayTip"),
    };

    /* The card inside is still a shape of its own. */
    expect(
      find(files, { filled: [{ pieces: ["TipCard"], why: "" }] }).copies,
    ).toEqual([["twins", "StampTip", "DayTip"]]);
    expect(
      find(
        {
          [inPlays("a")]: files[inPlays("a")].replaceAll(/<\/?Card>/g, ""),
          [inPlays("b")]: files[inPlays("b")].replaceAll(/<\/?Card>/g, ""),
        },
        { filled: [{ pieces: ["TipCard"], why: "" }] },
      ).copies,
    ).toEqual([]);
  });
});

describe("the list of known copies", () => {
  it("has no line left for a piece that is merged", () => {
    expect(
      find(
        { [inPlays("remove")]: confirm("RemovePlay") },
        { known: [{ issue: 1, pieces: ["RemovePlay", "Settings"] }] },
      ).stale,
    ).toEqual(["RemovePlay", "Settings"]);
  });

  it("never excuses a hand-drawn box with a reason", () => {
    const files = {
      [inPlays("a-card")]:
        'export const ACard = () => <Card><div className="rounded-lg bg-surface" /></Card>;',
    };

    expect(
      find(files, { alike: [{ pieces: ["ACard"], why: "" }] }).copies,
    ).toEqual([["own look", "ACard"]]);
  });
});
