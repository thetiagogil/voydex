import { describe, expect, it } from "vitest";

import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMove,
} from "@/modules/mainline/features/plays/shared/types";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import type { MemberBattleForm } from "@/modules/reference/features/pokemon/data/battle-mechanics";

import {
  canEditTeamMember,
  getCompactTeamMemberFacts,
  getShownTeamMember,
  getTeamMemberFacts,
  getTeamMemberGender,
  getTeamMemberMeta,
  getTeamMemberPosition,
  getTeamMemberProfileData,
  getTeamMemberSheetState,
  getTeamMoves,
} from "./team-member-model";

const modernGame = resolveGameMechanics({
  gameId: 1,
  generationId: 8,
  versionGroupId: 1,
});
const letsGo = resolveGameMechanics({
  gameId: 29,
  generationId: 7,
  versionGroupId: 17,
});
const firstGenerationGame = resolveGameMechanics({
  gameId: 1,
  generationId: 1,
  versionGroupId: 1,
});

const buddy = {
  abilityEffectSummary: "Powers up Grass-type moves when HP is low.",
  ability_name: "Overgrow",
  ball_item_name: "Poké Ball",
  ballItemSlug: "poke-ball",
  form_name: "Rillaboom",
  gender: "male",
  held_item_name: "Miracle Seed",
  heldItemEffectSummary: null,
  heldItemSlug: "miracle-seed",
  is_default_form: true,
  level: 48,
  met_level: 5,
  met_location_label: "Slumbering Weald",
  natureDecreasedStat: "special_attack",
  natureIncreasedStat: "attack",
  nature_name: "Adamant",
  nickname: "Buddy",
  roster_state_slug: "active",
  slot: 1,
  species_name: "Rillaboom",
} as MainlinePlayTeamMember;

describe("getTeamMemberMeta", () => {
  it("reads species and level, with no slot number", () => {
    expect(getTeamMemberMeta(buddy)).toEqual(["Rillaboom", "Lv. 48"]);
    expect(
      getTeamMemberMeta({
        ...buddy,
        nickname: null,
        roster_state_slug: "reserve",
        slot: 8,
      }),
    ).toEqual(["Lv. 48"]);
  });
});

describe("getShownTeamMember", () => {
  it("reads as its battle form while one is picked, and as itself otherwise", () => {
    const mega = {
      name: "Mega Rillaboom",
      slug: "mega-rillaboom",
    } as MemberBattleForm;

    /* One name for both, never "Rillaboom (Mega Rillaboom)". */
    for (const member of [buddy, { ...buddy, nickname: null }]) {
      expect(getTeamMemberMeta(member, mega)).toEqual([
        "Mega Rillaboom",
        "Lv. 48",
      ]);
      expect(getShownTeamMember(member, null)).toBe(member);
      expect(getShownTeamMember(member, mega).form_slug).toBe("mega-rillaboom");
    }
  });
});

describe("getTeamMemberPosition", () => {
  it("names the reserve, or that a Pokémon has left the roster, for its badge", () => {
    expect(getTeamMemberPosition(buddy)).toBeNull();
    expect(
      getTeamMemberPosition({
        ...buddy,
        roster_state_slug: "reserve",
        slot: 8,
      }),
    ).toBe("Reserve");
    expect(
      getTeamMemberPosition({
        ...buddy,
        roster_state_slug: "retired",
        slot: null,
      }),
    ).toBe("Retired");
    expect(
      getTeamMemberPosition({
        ...buddy,
        roster_state_slug: "replaced",
        slot: null,
      }),
    ).toBe("Replaced");
  });
});

describe("getTeamMemberGender", () => {
  it("gives the recorded gender where the game has genders", () => {
    expect(getTeamMemberGender(buddy, modernGame)).toBe("male");
    expect(
      getTeamMemberGender({ ...buddy, gender: "unknown" }, modernGame),
    ).toBe(null);
    expect(getTeamMemberGender(buddy, firstGenerationGame)).toBeNull();
  });
});

describe("canEditTeamMember", () => {
  it("edits only Pokémon still on the team or in reserve", () => {
    expect(canEditTeamMember(buddy)).toBe(true);
    expect(canEditTeamMember({ ...buddy, roster_state_slug: "reserve" })).toBe(
      true,
    );
    expect(canEditTeamMember({ ...buddy, roster_state_slug: "retired" })).toBe(
      false,
    );
    expect(canEditTeamMember({ ...buddy, roster_state_slug: "replaced" })).toBe(
      false,
    );
  });
});

describe("getTeamMemberFacts", () => {
  it("lists the facts the game supports, in the edit sheet's order", () => {
    expect(getTeamMemberFacts(buddy, modernGame)).toEqual([
      {
        detail: "Powers up Grass-type moves when HP is low.",
        label: "Ability",
        value: "Overgrow",
      },
      {
        detail: null,
        label: "Nature",
        nature: { decreased: "special_attack", increased: "attack" },
        value: "Adamant",
      },
      {
        detail: null,
        info: null,
        item: { kind: "held", slug: "miracle-seed" },
        label: "Held item",
        value: "Miracle Seed",
      },
      {
        detail: null,
        item: { kind: "ball", slug: "poke-ball" },
        label: "Poké Ball",
        value: "Poké Ball",
      },
      {
        detail: null,
        label: "Met location",
        value: "Slumbering Weald at Lv. 5",
      },
    ]);
    expect(
      getTeamMemberFacts(buddy, firstGenerationGame).map(({ label }) => label),
    ).toEqual(["Poké Ball", "Met location"]);
  });

  it("leaves Can Gigantamax to the form menu", () => {
    const sword = resolveGameMechanics({
      gameId: 31,
      generationId: 8,
      versionGroupId: 18,
    });

    expect(
      getTeamMemberFacts({ ...buddy, has_gigantamax_factor: true }, sword).map(
        ({ label }) => label,
      ),
    ).not.toContain("Can Gigantamax");
  });

  it("names a met place picked from the game's list", () => {
    expect(
      getTeamMemberFacts(
        {
          ...buddy,
          met_location_id: 88,
          met_location_label: null,
          met_location_name: "Viridian Forest",
        },
        firstGenerationGame,
      ).at(-1),
    ).toEqual({
      detail: null,
      label: "Met location",
      value: "Viridian Forest at Lv. 5",
    });
  });

  it("keeps the met level when the location is missing", () => {
    expect(
      getTeamMemberFacts(
        {
          ...buddy,
          ability_name: null,
          held_item_name: null,
          met_location_label: null,
          nature_name: null,
        },
        modernGame,
      ).map(({ label, value }) => [label, value]),
    ).toEqual([
      ["Ability", "Not recorded"],
      ["Nature", "Not recorded"],
      ["Held item", "None"],
      ["Poké Ball", "Poké Ball"],
      ["Met location", "At Lv. 5"],
    ]);
  });

  it("shows no ability in a game without abilities (Let's Go)", () => {
    expect(
      getTeamMemberFacts(buddy, letsGo).map(({ label }) => label),
    ).not.toContain("Ability");
  });

  it("adds the Tera Type in Scarlet / Violet, recorded or not", () => {
    const scarlet = resolveGameMechanics({
      gameId: 36,
      generationId: 9,
      versionGroupId: 23,
    });

    expect(
      getTeamMemberFacts({ ...buddy, tera_type_name: "Ghost" }, scarlet).find(
        (fact) => fact.label === "Tera Type",
      )?.value,
    ).toBe("Ghost");
    expect(
      getTeamMemberFacts(buddy, scarlet).find(
        (fact) => fact.label === "Tera Type",
      ),
    ).toMatchObject({ empty: true, value: "Not recorded" });
    expect(
      getTeamMemberFacts(buddy, modernGame).map(({ label }) => label),
    ).not.toContain("Tera Type");
    /* An Ogerpon mask fixes it, recorded or not. */
    expect(
      getTeamMemberFacts(
        { ...buddy, fixed_tera_type_name: "Water", tera_type_name: null },
        scarlet,
      ).find((fact) => fact.label === "Tera Type")?.value,
    ).toBe("Water");
  });

  it("keeps every supported fact in place when nothing is recorded", () => {
    expect(
      getTeamMemberFacts(
        {
          ...buddy,
          ability_name: null,
          ball_item_name: null,
          held_item_name: null,
          met_level: null,
          met_location_label: null,
          nature_name: null,
        },
        modernGame,
      ).map(({ label, value }) => [label, value]),
    ).toEqual([
      ["Ability", "Not recorded"],
      ["Nature", "Not recorded"],
      ["Held item", "None"],
      ["Poké Ball", "Not recorded"],
      ["Met location", "Not recorded"],
    ]);
  });
});

describe("getTeamMoves", () => {
  it("carries no accuracy or PP in Legends: Z-A, which has neither", () => {
    const [move] = getTeamMoves(
      [
        {
          attributes: {
            accuracy: 100,
            damage_class: "special",
            power: 90,
            pp: 15,
          },
          name: "Thunderbolt",
          slot: 1,
        } as MainlinePlayTeamMove,
      ],
      26,
    );

    expect(move).toMatchObject({ power: 90 });
    expect(move).not.toHaveProperty("accuracy");
    expect(move).not.toHaveProperty("pp");
  });

  it("lists only recorded moves, in the order the Pokémon knows them", () => {
    const electricType = {
      id: 13,
      name: "Electric",
      slug: "electric",
    } as MainlinePlayTeamMove["type"];

    expect(
      getTeamMoves(
        [
          {
            attributes: { damage_class: "status" },
            name: "Thunder Wave",
            slot: 3,
            type: electricType,
          } as MainlinePlayTeamMove,
          {
            attributes: {
              accuracy: 100,
              damage_class: "special",
              power: 95,
              pp: 15,
            },
            name: "Thunderbolt",
            slot: 1,
            type: electricType,
          } as MainlinePlayTeamMove,
        ],
        23,
      ),
    ).toEqual([
      {
        accuracy: 100,
        category: "special",
        effect: null,
        name: "Thunderbolt",
        position: 1,
        power: 95,
        pp: 15,
        type: electricType,
      },
      /* A move whose figures aren't known carries none, for its tip to leave out. */
      {
        accuracy: null,
        category: "status",
        effect: null,
        name: "Thunder Wave",
        position: 3,
        power: null,
        pp: null,
        type: electricType,
      },
    ]);
  });
});

describe("getCompactTeamMemberFacts", () => {
  it("lists the nature, ability and held item, with the ball apart", () => {
    const { ball, met, rows } = getCompactTeamMemberFacts(buddy, modernGame);

    expect(rows.map(({ label, value }) => [label, value])).toEqual([
      ["Nature", "Adamant"],
      ["Ability", "Overgrow"],
      ["Held item", "Miracle Seed"],
    ]);
    expect(ball?.value).toBe("Poké Ball");
    expect(met).toBe("Slumbering Weald at Lv. 5");
  });

  it("shows only what the game has", () => {
    const { ball, rows } = getCompactTeamMemberFacts(
      buddy,
      firstGenerationGame,
    );

    expect(rows).toEqual([]);
    expect(ball?.value).toBe("Poké Ball");
  });

  it("has no ball or place when neither is recorded", () => {
    expect(
      getCompactTeamMemberFacts(
        {
          ...buddy,
          ball_item_name: null,
          ballItemSlug: null,
          met_level: null,
          met_location_label: null,
        },
        modernGame,
      ),
    ).toMatchObject({ ball: null, met: null });
  });

  it("keeps an empty fact in its row, so every card lines up", () => {
    expect(
      getCompactTeamMemberFacts(
        { ...buddy, ability_name: null, held_item_name: null },
        modernGame,
      ).rows.map(({ label, value }) => [label, value]),
    ).toEqual([
      ["Nature", "Adamant"],
      ["Ability", "Not recorded"],
      ["Held item", "None"],
    ]);
  });
});

describe("getTeamMemberSheetState", () => {
  it("opens to edit on a phone and to view on anything wider", () => {
    expect(getTeamMemberSheetState(buddy, { asked: null, isPhone: true })).toBe(
      "edit",
    );
    expect(
      getTeamMemberSheetState(buddy, { asked: null, isPhone: false }),
    ).toBe("view");
  });

  it("goes by what was asked for", () => {
    expect(
      getTeamMemberSheetState(buddy, { asked: "view", isPhone: true }),
    ).toBe("view");
    expect(
      getTeamMemberSheetState(buddy, { asked: "edit", isPhone: false }),
    ).toBe("edit");
  });

  it("only views one that has left, and none at all", () => {
    const left = { ...buddy, roster_state_slug: "retired" };

    expect(
      getTeamMemberSheetState(left, { asked: "edit", isPhone: true }),
    ).toBe("view");
    expect(getTeamMemberSheetState(null, { asked: null, isPhone: true })).toBe(
      "view",
    );
  });
});

describe("getTeamMemberProfileData", () => {
  const data = {
    battles: { buddy: { id: "battle" } },
    moments: {
      byPokemonId: { buddy: [{ event_id: "one" }] },
      context: { badges: [], trophyMilestoneIds: [], typeSlugsByFormId: [] },
    },
    ruleChecks: [],
  } as unknown as Parameters<typeof getTeamMemberProfileData>[0];

  it("is that Pokémon's own battle forms and moments", () => {
    const profile = getTeamMemberProfileData(data, {
      ...buddy,
      play_pokemon_id: "buddy",
    });

    expect(profile.battle).toEqual({ id: "battle" });
    expect(profile.moments?.events).toEqual([{ event_id: "one" }]);
    expect(profile.warnings).toEqual([]);
  });

  it("has none of either for a Pokémon the read has nothing for", () => {
    expect(
      getTeamMemberProfileData(data, { ...buddy, play_pokemon_id: "other" }),
    ).toMatchObject({ battle: null, moments: null });
  });
});
