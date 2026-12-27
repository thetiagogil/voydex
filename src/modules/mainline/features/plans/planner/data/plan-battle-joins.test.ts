import { describe, expect, it } from "vitest";

import {
  createPlanJoins,
  createPlanLine,
  findUnplacedPlace,
  getEncounterTiming,
  type PlanEncounter,
  type PlanHandover,
  type PlanLineEdge,
  type PlanLineForm,
} from "./plan-battle-joins";
import type { PlanBattleRoute } from "./plan-battle-route";

/* A place's id is the stop you first reach it at; from 90 on, never. */
const route: PlanBattleRoute = {
  battle: ({ battleId }) => battleId,
  firstVisit: (locationId, from = 0) =>
    locationId >= 90 || locationId < from ? null : locationId,
  milestone: (milestoneId) => milestoneId,
  place: ({ battleId }) => battleId,
  storyEnd: 50.5,
  unlock: ({ waySlug }) =>
    ({ roaming: 30.5, "super-rod": 60.5, surfing: 12.5, swarm: 20.5 })[
      waySlug
    ] ?? null,
};

const encounter = (
  formId: number,
  locationId: number,
  overrides: Partial<PlanEncounter> = {},
): PlanEncounter => ({
  condition: null,
  formId,
  locationId,
  locationName: `Place ${locationId}`,
  minimumLevel: 5,
  speciesId: formId,
  waySlug: "tall-grass",
  ...overrides,
});

const form = (
  id: number,
  overrides: Partial<PlanLineForm> = {},
): PlanLineForm => ({
  id,
  isDefault: true,
  isVariant: false,
  speciesId: id,
  ...overrides,
});

const surf = { waySlug: "surfing" };

const getJoin = (
  encounters: PlanEncounter[],
  {
    forms = [],
    handovers = [],
  }: { forms?: PlanLineForm[]; handovers?: PlanHandover[] } = {},
) => createPlanJoins({ encounters, forms, handovers, route });

describe("getEncounterTiming", () => {
  it.each([
    [null, "tall-grass", "ordinary"],
    ["Only at night", "tall-grass", "ordinary"],
    [null, "old-rod", "ordinary"],
    [null, "raid", "ordinary"],
    ["After you beat him, pick one", "gift", "extra"],
    ["After you get the National Pokédex", "tall-grass", "after-story"],
    ["In your room after the credits", "gift", "after-story"],
    ["At the end of the story. Lv. 70 later", "special", "after-story"],
    ["With the event Celebi in your party", "special", "never"],
    [null, "dual-slot", "never"],
  ])("reads %s by %s as %s", (condition, waySlug, timing) => {
    expect(getEncounterTiming({ condition, waySlug })).toBe(timing);
  });
});

describe("createPlanJoins", () => {
  it("joins at the earliest place on the road", () => {
    expect(getJoin([encounter(1, 20), encounter(1, 5)])(1)).toEqual({
      at: 5,
      formId: 1,
      isSure: true,
      ways: [
        { at: 5, level: 5 },
        { at: 20, level: 5 },
      ],
    });
  });

  it("waits until the game lets you Surf, wherever the place comes", () => {
    expect(getJoin([encounter(1, 5, surf)])(1)).toMatchObject({
      at: 12.5,
      isSure: true,
    });
    expect(getJoin([encounter(1, 15, surf)])(1)).toMatchObject({ at: 15 });
  });

  it("counts a swarm from when one can first appear, luck aside", () => {
    expect(getJoin([encounter(1, 5, { waySlug: "swarm" })])(1)).toMatchObject({
      at: 20.5,
      isSure: true,
    });
  });

  it("counts a roaming Pokémon from what sets it free, with no place to go to", () => {
    const roaming = {
      condition: "Once you wake it in the Burned Tower",
      minimumLevel: 40,
      waySlug: "roaming",
    };

    expect(getJoin([encounter(1, 90, roaming)])(1)).toEqual({
      at: 30.5,
      formId: 1,
      isSure: true,
      ways: [{ at: 30.5, level: 40 }],
    });
  });

  it("keeps one that roams after the Hall of Fame out of the story", () => {
    const join = getJoin([
      encounter(1, 90, {
        condition: "After the Hall of Fame, once you watch the news",
        waySlug: "roaming",
      }),
    ])(1);

    expect(join).toMatchObject({ at: route.storyEnd, isSure: true });
  });

  it("only joins after the story by a rod you get after it", () => {
    const join = getJoin([encounter(1, 5, { waySlug: "super-rod" })])(1);

    expect(join?.at).toBeGreaterThan(route.storyEnd);
  });

  it("takes a sure way over an earlier one it can't place", () => {
    const favour = { condition: "after you help the ranger" };

    expect(
      getJoin([encounter(1, 2, favour), encounter(1, 20)])(1),
    ).toMatchObject({ at: 20, isSure: true });
    expect(getJoin([encounter(1, 2, favour)])(1)).toMatchObject({
      at: 2,
      isSure: false,
    });
  });

  it("keeps what comes after the story out of its battles", () => {
    const join = getJoin([
      encounter(1, 3, { condition: "At the end of the story. Lv. 70 later" }),
    ])(1);

    expect(join).toMatchObject({ at: 50.5, isSure: true });
  });

  it("gets a gift at the milestone that gives it, not on the first visit", () => {
    const gift = { waySlug: "gift" };

    expect(
      getJoin([encounter(1, 30, gift)], {
        handovers: [{ formId: null, milestoneId: 25, speciesId: 1 }],
      })(1),
    ).toMatchObject({ at: 30 });
    expect(
      getJoin([encounter(1, 3, gift)], {
        handovers: [{ formId: null, milestoneId: 25, speciesId: 1 }],
      })(1),
    ).toMatchObject({ at: 25 });
  });

  it("changes another form from its species, but never a regional one", () => {
    const forms = [
      form(1),
      form(2, { isDefault: false, speciesId: 1 }),
      form(3, { isDefault: false, isVariant: true, speciesId: 1 }),
    ];
    const join = getJoin([encounter(1, 5)], { forms });

    expect(join(2)).toMatchObject({ at: 5, formId: 1 });
    expect(join(3)).toBeNull();
  });

  it("can't tell where the roadmap never goes, and names the place", () => {
    const rows = [encounter(1, 95)];

    expect(getJoin(rows)(1)).toBeNull();
    expect(findUnplacedPlace(rows, [1], route)).toBe("Place 95");
    expect(findUnplacedPlace([encounter(1, 5)], [1], route)).toBeNull();
  });
});

describe("createPlanLine", () => {
  const edges: PlanLineEdge[] = [
    { fromFormId: 1, minimumLevel: 16, toFormId: 2 },
    { fromFormId: 2, minimumLevel: null, toFormId: 3 },
  ];
  const forms = [form(1), form(2), form(3)];
  const lineOf = (encounters: PlanEncounter[], formId = 3) =>
    createPlanLine({
      edges,
      formId,
      forms,
      getJoin: getJoin(encounters, { forms }),
    });

  it("is as evolved as the level allows, once it has joined", () => {
    const line = lineOf([encounter(1, 5)]);

    expect(line.join).toMatchObject({ at: 5, formId: 1 });
    expect(line.getStage(4, 30)).toBeNull();
    expect(line.getStage(5, 15)).toEqual([{ formId: 1, fromLevel: 1 }]);
    expect(line.getStage(5, 16)).toEqual([
      { formId: 1, fromLevel: 1 },
      { formId: 2, fromLevel: 16 },
      { formId: 3, fromLevel: 2 },
    ]);
  });

  it("doesn't have one caught evolved before its line could be that far", () => {
    const line = lineOf([encounter(1, 5), encounter(2, 1)], 2);

    expect(line.getStage(1, 10)).toBeNull();
    expect(line.getStage(1, 16)).toEqual([{ formId: 2, fromLevel: 1 }]);
  });

  it("knows the lowest level its line comes at by a stop", () => {
    const line = lineOf([
      encounter(2, 5, { minimumLevel: 30 }),
      encounter(1, 20, { minimumLevel: 12 }),
    ]);

    expect(line.getCaughtLevel(4)).toBeNull();
    expect(line.getCaughtLevel(5)).toBe(30);
    expect(line.getCaughtLevel(20)).toBe(12);
  });

  it("has one only ever caught evolved from the start", () => {
    expect(lineOf([encounter(2, 1)], 2).getStage(1, 10)).toEqual([
      { formId: 2, fromLevel: 1 },
    ]);
  });
});
