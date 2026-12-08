import { describe, expect, it } from "vitest";

import {
  decodePlanShare,
  getPlanSharePath,
  toPlannerSlugIndex,
  toPlanShare,
  toSavedPlanShare,
  type PlanShare,
} from "./plan-share-code";

describe("plan share code", () => {
  const share: PlanShare = {
    slots: [
      { slug: "corviknight" },
      { slug: "galarian-articuno" },
      null,
      null,
      null,
      null,
    ],
    versionGameSlug: "shield",
    versionGroupSlug: "sword-shield",
  };

  it("is a link you can read: the version and the team by name", () => {
    expect(getPlanSharePath(share)).toBe(
      "/app/planner?version=shield&team=corviknight,galarian-articuno",
    );
  });

  it("round-trips through a full link, its gaps closed up", () => {
    const link = `https://voydex.app${getPlanSharePath({
      ...share,
      slots: [{ slug: "corviknight" }, null, { slug: "galarian-articuno" }],
    })}`;

    expect(decodePlanShare(link)).toEqual({
      ...share,
      versionGroupSlug: null,
    });
  });

  it("reads an older link, its team a code after #plan=", () => {
    const code = btoa(
      JSON.stringify({
        s: [["corviknight"], 0, ["galarian-articuno"]],
        v: "swsh",
      }),
    ).replace(/=+$/, "");

    expect(
      decodePlanShare(`https://voydex.app/app/planner?vg=swsh#plan=${code}`),
    ).toEqual({
      slots: [
        { slug: "corviknight" },
        null,
        { slug: "galarian-articuno" },
        null,
        null,
        null,
      ],
      versionGameSlug: null,
      versionGroupSlug: "swsh",
    });
  });

  it("reads an older link that also carried roles, and ignores them", () => {
    const older = btoa(
      JSON.stringify({ s: [["rotom", "Wall"], 0], v: "sword-shield" }),
    ).replace(/=+$/, "");

    expect(decodePlanShare(`plan=${older}`)?.slots.slice(0, 2)).toEqual([
      { slug: "rotom" },
      null,
    ]);
  });

  it("is null for anything that isn't a Plan", () => {
    expect(decodePlanShare("https://example.com")).toBeNull();
    expect(decodePlanShare("plan=bm90LWpzb24")).toBeNull();
    expect(decodePlanShare("/app/planner?version=scarlet")).toBeNull();
    /* A team needs a version or a game, and six at most. */
    expect(decodePlanShare("/app/planner?team=pikachu")).toBeNull();
    expect(
      decodePlanShare("/app/planner?version=scarlet&team=a,b,c,d,e,f,g"),
    ).toBeNull();
  });
});

describe("toPlanShare", () => {
  it("shares each slot's Pokémon by its form's slug", () => {
    const slugs = new Map([
      [82300, { formSlug: "corviknight" }],
      [14401, { formSlug: "galarian-articuno" }],
    ]);

    expect(
      toPlanShare(
        [{ formId: 82300 }, null, { formId: 14401 }, { formId: 1 }],
        slugs,
        { versionGameSlug: "shield", versionGroupSlug: "sword-shield" },
      ),
    ).toEqual({
      slots: [
        { slug: "corviknight" },
        null,
        { slug: "galarian-articuno" },
        null,
      ],
      versionGameSlug: "shield",
      versionGroupSlug: "sword-shield",
    });
  });
});

describe("toPlannerSlugIndex", () => {
  const rotom = { formSlug: "rotom", speciesSlug: "rotom" };
  const articuno = { formSlug: "articuno", speciesSlug: "articuno" };
  const galarian = { formSlug: "galarian-articuno", speciesSlug: "articuno" };
  /* Only the Hisuian form is offered, so the species slug opens on it. */
  const hisuianTyphlosion = {
    formSlug: "hisuian-typhlosion",
    speciesSlug: "typhlosion",
  };
  const index = toPlannerSlugIndex([
    rotom,
    articuno,
    galarian,
    hisuianTyphlosion,
  ]);

  it("opens a form slug on its form, and a species slug on its first offered form", () => {
    expect(index.get("galarian-articuno")).toBe(galarian);
    expect(index.get("rotom")).toBe(rotom);
    expect(index.get("typhlosion")).toBe(hisuianTyphlosion);
  });

  it("never lets a species slug override a form slug", () => {
    expect(toPlannerSlugIndex([galarian, articuno]).get("articuno")).toBe(
      articuno,
    );
  });
});

describe("toSavedPlanShare", () => {
  it("puts each saved member in its slot and shares them in order", () => {
    const share = toSavedPlanShare(
      [
        { formSlug: "pikachu", slot: 2 },
        { formSlug: "galarian-articuno", slot: 6 },
      ],
      { versionGameSlug: "blue", versionGroupSlug: "rb" },
    );

    expect(share.slots).toEqual([
      null,
      { slug: "pikachu" },
      null,
      null,
      null,
      { slug: "galarian-articuno" },
    ]);
    expect(getPlanSharePath(share)).toBe(
      "/app/planner?version=blue&team=pikachu,galarian-articuno",
    );
  });
});
