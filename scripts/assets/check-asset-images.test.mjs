import { describe, expect, it } from "vitest";

import {
  findMissingImages,
  findWrongCoverSizes,
  knownImageGaps,
  listExpectedImages,
  readWebpSize,
} from "./check-asset-images.mjs";

const rows = [
  {
    table: "reference.pokemon_forms",
    row: { slug: "floette-eternal-flower" },
  },
  { table: "reference.games", row: { slug: "legends-za" } },
  { table: "tracking.mainline_opponents", row: { sprite_slug: "lysandre" } },
  { table: "tracking.mainline_opponents", row: { sprite_slug: null } },
  {
    table: "tracking.mainline_badges",
    row: { sprite_slug: "boulder-badge", kind: "badge" },
  },
  {
    table: "tracking.mainline_badges",
    row: { sprite_slug: "normalium-z", kind: "z-crystal" },
  },
];

describe("asset image check", () => {
  it("asks for every picture of a form, each cover, portrait, gym badge and Z-Crystal", () => {
    expect(listExpectedImages(rows)).toEqual([
      "badges/boulder-badge.webp",
      "badges/normalium-z.webp",
      "games/covers/legends-za.webp",
      "pokemon/art/normal/floette-eternal-flower.webp",
      "pokemon/art/shiny/floette-eternal-flower.webp",
      "pokemon/home-shiny/md/floette-eternal-flower.webp",
      "pokemon/home-shiny/sm/floette-eternal-flower.webp",
      "pokemon/home/md/floette-eternal-flower.webp",
      "pokemon/home/sm/floette-eternal-flower.webp",
      "trainers/lysandre.webp",
    ]);
  });

  it("reports a form with no pictures", () => {
    const present = new Set(["games/covers/legends-za.webp"]);
    const expected = listExpectedImages(rows.slice(0, 2));

    expect(
      findMissingImages(expected, (image) => present.has(image)).missing,
    ).toEqual(expected.filter((image) => image.startsWith("pokemon/")));
  });

  it("lets known gaps pass and says when one is filled", () => {
    const gap = "pokemon/home-shiny/md/pikachu-cosplay.webp";
    expect(knownImageGaps.has(gap)).toBe(true);

    expect(findMissingImages([gap], () => false)).toEqual({
      missing: [],
      filledGaps: [],
    });
    expect(findMissingImages([gap], () => true)).toEqual({
      missing: [],
      filledGaps: [gap],
    });
  });

  it("reads a WebP file's size from its first bytes", () => {
    /* A lossless 1px picture, then a simple and an extended header. */
    const lossless = Buffer.from(
      "UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==",
      "base64",
    );
    const simple = Buffer.alloc(30);
    const extended = Buffer.alloc(30);

    simple.write("RIFF", 0, "latin1");
    simple.write("WEBPVP8 ", 8, "latin1");
    simple.writeUInt16LE(720, 26);
    simple.writeUInt16LE(1170, 28);
    extended.write("RIFF", 0, "latin1");
    extended.write("WEBPVP8X", 8, "latin1");
    extended.writeUIntLE(719, 24, 3);
    extended.writeUIntLE(656, 27, 3);

    expect(readWebpSize(lossless)).toEqual({ height: 1, width: 1 });
    expect(readWebpSize(simple)).toEqual({ height: 1170, width: 720 });
    expect(readWebpSize(extended)).toEqual({ height: 657, width: 720 });
    expect(readWebpSize(Buffer.from("not a picture at all, just words"))).toBe(
      null,
    );
  });

  it("names a cover whose listed size is missing or isn't its file's", () => {
    const stored = {
      red: { height: 720, width: 720 },
      sword: { height: 1170, width: 720 },
      violet: { height: 1170, width: 720 },
    };

    expect(
      findWrongCoverSizes(
        ["red", "sword", "violet", "legends-za"],
        { red: [720, 720], sword: [720, 640] },
        (slug) => stored[slug] ?? null,
      ),
    ).toEqual([
      "sword: the file is [720, 1170], the list says [720, 640]",
      "violet: the file is [720, 1170], the list says nothing",
    ]);
  });
});
