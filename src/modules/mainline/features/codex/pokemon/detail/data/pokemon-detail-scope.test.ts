import { describe, expect, it } from "vitest";

import { getPokemonDetailWhereToFindRows } from "@/modules/mainline/features/codex/pokemon/detail/sections/availability/pokemon-detail-availability-display";
import { resolvePokemonDetailScope } from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-scope";
import {
  buildPokemonDetailVersionGroupScopes,
  getDefaultVersionGroup,
  getFirstFoundBaseVersionGroup,
} from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-scope-defaults";
import {
  getPokemonDetailGenerationGameNames,
  getPokemonDetailGenerationOptions,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-generation-navigation";
import { gameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import type {
  Game,
  Generation,
  PokemonAvailabilitySummary,
  PokemonDetailData,
  PokemonGenerationDetail,
  PokemonVersionGroupAttributes,
  VersionGroup,
} from "@/modules/reference/types";

const versionGroup = (
  id: number,
  slug: string,
  name: string,
  generationId: number,
  parentId: number | null = null,
) =>
  ({
    generation_id: generationId,
    id,
    name,
    parent_version_group_id: parentId,
    slug,
    sort_order: id,
  }) as VersionGroup;

const game = (id: number, slug: string, versionGroupId: number) =>
  ({
    id,
    name: `Pokémon ${slug}`,
    slug,
    version_group_id: versionGroupId,
  }) as Game;

const swsh = versionGroup(18, "swsh", "Sword / Shield", 8);
const isleOfArmor = versionGroup(19, "swsh-ioa", "The Isle of Armor", 8, 18);
const bdsp = versionGroup(21, "bdsp", "Brilliant Diamond / Shining Pearl", 8);
const sword = game(31, "sword", 18);
const shield = game(32, "shield", 18);

const availability = (
  id: number,
  target: VersionGroup,
  options: { game?: Game; method?: string } = {},
) =>
  ({
    availability: {
      availability_method_id: id,
      form_id: null,
      game_id: options.game?.id ?? null,
      id,
      notes: null,
      source_version_group_id: target.id,
      species_id: 1,
      target_version_group_id: target.id,
    },
    game: options.game ?? null,
    method: { description: null, name: options.method ?? "Wild" },
    sourceVersionGroup: target,
    targetVersionGroup: target,
  }) as unknown as PokemonAvailabilitySummary;

const generationEight = {
  availability: [
    availability(1, swsh, { game: sword, method: "Wild" }),
    availability(2, isleOfArmor, { method: "Max Raid" }),
  ],
  battleForms: [],
  encounters: [],
  forms: [],
  games: [sword, shield, game(33, "brilliant-diamond", 21)],
  generation: { id: 8, name: "Generation VIII", sort_order: 8 } as Generation,
  learnsets: [],
  pokedexEntries: [],
  versionGroups: [swsh, isleOfArmor, bdsp],
} as unknown as PokemonGenerationDetail;

const data = {
  generationDetails: [generationEight],
  species: { id: 1, name: "Arcanine", slug: "arcanine" },
} as unknown as PokemonDetailData;

describe("resolvePokemonDetailScope", () => {
  it("reads the entry in a base version group with its expansions", () => {
    const scope = resolvePokemonDetailScope(data, { versionGroup: "swsh" });

    expect(scope?.versionGroup.versionGroup.slug).toBe("swsh");
    expect(scope?.versionGroup.games.map((entry) => entry.slug)).toEqual([
      "sword",
      "shield",
    ]);
    expect(scope?.versionGroup.expansions.map((entry) => entry.slug)).toEqual([
      "swsh-ioa",
    ]);
    expect(scope?.availability).toHaveLength(2);
    expect(scope?.mechanics.support[gameMechanics.abilities]).toBe("supported");
  });

  it("offers only base groups in the version group switch", () => {
    const scope = resolvePokemonDetailScope(data, { versionGroup: "swsh" });

    expect(
      scope?.versionGroups.map((entry) => entry.versionGroup.slug),
    ).toEqual(["swsh", "bdsp"]);
  });

  it("returns null for a group the Pokémon's generations don't hold", () => {
    expect(resolvePokemonDetailScope(data, { versionGroup: "rs" })).toBeNull();
    expect(
      resolvePokemonDetailScope(data, { versionGroup: "swsh-ioa" }),
    ).toBeNull();
  });
});

describe("resolvePokemonDetailScope's base stats", () => {
  it("shows the open game's own stats, and the generation's in its other games", () => {
    const attributes = { base_attack: 60, base_speed: 80, form_id: 100 };
    const generation = {
      ...generationEight,
      forms: [
        {
          attributes,
          form: { id: 100, is_default: true, slug: "arcanine" },
        },
      ],
    } as unknown as PokemonGenerationDetail;
    const attackIn = (slug: string) =>
      resolvePokemonDetailScope(
        {
          ...data,
          baseStatOverrides: [
            {
              ...attributes,
              base_attack: 84,
              species_id: 1,
              version_group_id: swsh.id,
            } as PokemonVersionGroupAttributes,
          ],
          generationDetails: [generation],
        },
        { versionGroup: slug },
      )?.form?.attributes?.base_attack;

    expect(attackIn("swsh")).toBe(84);
    expect(attackIn("bdsp")).toBe(60);
  });

  it("says when the generation's games give the form different stats", () => {
    const attributes = { base_attack: 60, form_id: 100 };
    const generation = {
      ...generationEight,
      forms: [
        {
          attributes,
          form: { id: 100, is_default: true, slug: "arcanine" },
        },
      ],
    } as unknown as PokemonGenerationDetail;
    const differsIn = (slug: string, attack: number) =>
      resolvePokemonDetailScope(
        {
          ...data,
          baseStatOverrides: [
            {
              ...attributes,
              base_attack: attack,
              species_id: 1,
              version_group_id: swsh.id,
            } as PokemonVersionGroupAttributes,
          ],
          generationDetails: [generation],
        },
        { versionGroup: slug },
      )?.statsDifferByGame;

    expect(differsIn("swsh", 84)).toBe(true);
    expect(differsIn("bdsp", 84)).toBe(true);
    /* A game's own row that matches the generation changes nothing. */
    expect(differsIn("swsh", 60)).toBe(false);
  });
});

describe("getFirstFoundBaseVersionGroup", () => {
  const sunMoon = versionGroup(17, "sm", "Sun / Moon", 7);
  const ultraSunMoon = versionGroup(18, "usum", "Ultra Sun / Ultra Moon", 7);
  const letsGo = versionGroup(19, "lgpe", "Let's Go", 7);
  const swordShield = versionGroup(20, "swsh", "Sword / Shield", 8);
  const isle = versionGroup(21, "swsh-ioa", "The Isle of Armor", 8, 20);
  const legendsArceus = versionGroup(23, "pla", "Legends: Arceus", 8);
  const versionGroups = [
    sunMoon,
    ultraSunMoon,
    letsGo,
    swordShield,
    isle,
    legendsArceus,
  ];
  const row = (target: VersionGroup) => ({
    source_version_group_id: target.id,
    target_version_group_id: target.id,
  });

  it("opens Legends: Arceus for Wyrdeer, not the generation's first group", () => {
    expect(
      getFirstFoundBaseVersionGroup({
        availability: [row(legendsArceus)],
        generationId: 8,
        versionGroups,
      })?.slug,
    ).toBe("pla");
  });

  it("opens Let's Go for Meltan, not Sun and Moon", () => {
    expect(
      getFirstFoundBaseVersionGroup({
        availability: [row(letsGo)],
        generationId: 7,
        versionGroups,
      })?.slug,
    ).toBe("lgpe");
  });

  it("counts an expansion for its base group", () => {
    expect(
      getFirstFoundBaseVersionGroup({
        availability: [row(isle), row(legendsArceus)],
        generationId: 8,
        versionGroups,
      })?.slug,
    ).toBe("swsh");
  });

  it("ignores rows that target another generation", () => {
    expect(
      getFirstFoundBaseVersionGroup({
        availability: [row(letsGo)],
        generationId: 8,
        versionGroups,
      })?.slug,
    ).toBe("swsh");
  });

  it("falls back to the generation's first group when nothing is recorded", () => {
    expect(
      getFirstFoundBaseVersionGroup({
        availability: [],
        generationId: 7,
        versionGroups,
      })?.slug,
    ).toBe("sm");
  });

  it("agrees with the generation pill on a full entry", () => {
    const bdspOnly = {
      ...generationEight,
      availability: [availability(3, bdsp)],
    } as PokemonGenerationDetail;

    expect(
      getFirstFoundBaseVersionGroup({
        availability: bdspOnly.availability.map((row) => row.availability),
        generationId: 8,
        versionGroups: bdspOnly.versionGroups,
      })?.slug,
    ).toBe(
      getDefaultVersionGroup(
        bdspOnly,
        buildPokemonDetailVersionGroupScopes(bdspOnly),
      )?.versionGroup.slug,
    );
  });
});

describe("getPokemonDetailWhereToFindRows", () => {
  it("lists one row per game, then each expansion that adds the Pokémon", () => {
    const scope = resolvePokemonDetailScope(data, { versionGroup: "swsh" });

    if (!scope) {
      throw new Error("Expected a scope.");
    }

    const rows = getPokemonDetailWhereToFindRows({
      availability: scope.availability,
      versionGroup: scope.versionGroup,
    });

    expect(rows.map((row) => row.label)).toEqual([
      "sword",
      "shield",
      "The Isle of Armor",
    ]);
    expect(rows[0]?.ways.map((way) => way.label)).toEqual(["Wild"]);
    expect(rows[0]?.href).toBe("/app/codex/games/swsh?version=sword");
    /* A Sword-only way leaves Shield without one: a version exclusive. */
    expect(rows[1]?.ways).toEqual([]);
    expect(rows[1]?.missingLabel).toBe("Not in this version");
    expect(rows[2]?.ways.map((way) => way.label)).toEqual(["Max Raid"]);
  });

  it("lists a group's games as not there once the generation records it elsewhere", () => {
    const scope = resolvePokemonDetailScope(data, { versionGroup: "bdsp" });

    if (!scope) {
      throw new Error("Expected a scope.");
    }

    const rows = getPokemonDetailWhereToFindRows({
      availability: scope.availability,
      listWhenAbsent: true,
      versionGroup: scope.versionGroup,
    });

    expect(rows.map((row) => [row.label, row.missingLabel])).toEqual([
      ["brilliant-diamond", "Not in this game"],
    ]);
  });

  it("is empty when nothing is recorded", () => {
    const scope = resolvePokemonDetailScope(data, { versionGroup: "bdsp" });

    expect(
      scope
        ? getPokemonDetailWhereToFindRows({
            availability: scope.availability,
            versionGroup: scope.versionGroup,
          })
        : null,
    ).toEqual([]);
  });
});

describe("the entry's generation-wide reading", () => {
  const form = (id: number, slug: string, isDefault: boolean) =>
    ({
      form: { id, is_default: isDefault, name: slug, slug },
    }) as unknown as PokemonGenerationDetail["forms"][number];
  const withForm = (row: PokemonAvailabilitySummary, formId: number) =>
    ({
      ...row,
      availability: { ...row.availability, form_id: formId },
    }) as PokemonAvailabilitySummary;
  const regional = form(2, "hisuian-arcanine", false);
  const generation = {
    ...generationEight,
    availability: [
      availability(1, swsh, { game: sword, method: "Wild" }),
      withForm(availability(3, bdsp, { method: "Raid" }), 2),
    ],
    forms: [form(1, "arcanine", true), regional],
  } as unknown as PokemonGenerationDetail;
  const generationData = {
    ...data,
    generationDetails: [generation],
  } as unknown as PokemonDetailData;

  it("reads Where to find in every base group of the generation", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      versionGroup: "swsh",
    });

    expect(
      scope?.generationAvailability.map(({ availability, versionGroup }) => [
        versionGroup.versionGroup.slug,
        availability.length,
      ]),
    ).toEqual([
      ["swsh", 1],
      /* The other group's rows are the regional form's, not this one's. */
      ["bdsp", 0],
    ]);
  });

  it("offers each group's learnset, not where the form isn't found", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      versionGroup: "swsh",
    });

    expect(
      scope?.generationLearnsets.map(({ isFound, versionGroup }) => [
        versionGroup.versionGroup.slug,
        isFound,
      ]),
    ).toEqual([
      ["swsh", true],
      ["bdsp", false],
    ]);
  });

  it("opens a form found only in another group in that group", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      versionGroup: "swsh",
    });

    expect(
      scope?.generationForms.map(({ form, versionGroupSlug }) => [
        form.form.slug,
        versionGroupSlug,
      ]),
    ).toEqual([
      ["arcanine", "swsh"],
      ["hisuian-arcanine", "bdsp"],
    ]);
  });
});

describe("battle forms in an entry", () => {
  const form = (id: number, slug: string, isDefault: boolean) =>
    ({
      form: { id, is_default: isDefault, name: slug, slug },
    }) as unknown as PokemonGenerationDetail["forms"][number];
  const charizard = form(600, "charizard", true);
  const megaX = form(601, "mega-charizard-x", false);
  const gigantamax = form(603, "gigantamax-charizard", false);
  const generation = {
    ...generationEight,
    battleForms: [
      {
        baseFormIds: [600],
        formId: 601,
        mechanic: "mega-evolution",
        unlockItemVersionGroupIds: [13, 14],
      },
      {
        baseFormIds: [600],
        formId: 603,
        mechanic: "dynamax",
        unlockItemVersionGroupIds: null,
      },
    ],
    forms: [charizard, megaX, gigantamax],
  } as unknown as PokemonGenerationDetail;
  const generationData = {
    ...data,
    generationDetails: [generation],
  } as unknown as PokemonDetailData;

  it("offers Gigantamax in Sword and Shield, never a Mega", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      versionGroup: "swsh",
    });

    expect(scope?.forms.map((entry) => entry.form.slug)).toEqual([
      "charizard",
      "gigantamax-charizard",
    ]);
  });

  it("reads a battle form's rows from the form that reaches it", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      form: "gigantamax-charizard",
      versionGroup: "swsh",
    });

    expect(scope?.form?.form.slug).toBe("gigantamax-charizard");
    expect(scope?.availability).toHaveLength(2);
  });

  it("offers a Mega only where its stone can be had", () => {
    const xy = versionGroup(13, "xy", "X / Y", 6);
    const sceptile = form(25400, "sceptile", true);
    const megaSceptile = form(25401, "mega-sceptile", false);
    const generationSix = (stoneVersionGroupIds: number[]) =>
      ({
        ...generationEight,
        availability: [availability(1, xy, { method: "Trade" })],
        battleForms: [
          {
            baseFormIds: [25400],
            formId: 25401,
            mechanic: "mega-evolution",
            unlockItemVersionGroupIds: stoneVersionGroupIds,
          },
        ],
        forms: [sceptile, megaSceptile],
        games: [game(24, "x", 13)],
        generation: { id: 6, name: "Generation VI", sort_order: 6 },
        versionGroups: [xy],
      }) as unknown as PokemonGenerationDetail;
    const formsIn = (stoneVersionGroupIds: number[]) =>
      resolvePokemonDetailScope(
        {
          ...data,
          generationDetails: [generationSix(stoneVersionGroupIds)],
        } as unknown as PokemonDetailData,
        { versionGroup: "xy" },
      )?.forms.map((entry) => entry.form.slug);

    /* Sceptilite arrives in Omega Ruby / Alpha Sapphire. */
    expect(formsIn([14])).toEqual(["sceptile"]);
    expect(formsIn([13, 14])).toEqual(["sceptile", "mega-sceptile"]);
  });

  it("leaves battle forms out of a group the Pokémon isn't found in", () => {
    const scope = resolvePokemonDetailScope(generationData, {
      versionGroup: "bdsp",
    });

    expect(scope?.forms.map((entry) => entry.form.slug)).toEqual(["charizard"]);
  });
});

describe("getPokemonDetailGenerationOptions", () => {
  it("keeps every generation, disabling one the Pokémon isn't in", () => {
    const withGenerations = {
      ...data,
      generations: [
        { id: 8, name: "Generation VIII", slug: "generation-viii" },
        { id: 9, name: "Generation IX", slug: "generation-ix" },
      ],
    } as unknown as PokemonDetailData;
    const scope = resolvePokemonDetailScope(withGenerations, {
      versionGroup: "swsh",
    });

    if (!scope) {
      throw new Error("Expected a scope.");
    }

    expect(
      getPokemonDetailGenerationOptions(withGenerations, scope).map(
        (option) => [option.label, Boolean(option.disabled)],
      ),
    ).toEqual([
      ["VIII", false],
      ["IX", true],
    ]);
  });
});

describe("getPokemonDetailGenerationGameNames", () => {
  it("names only the generation's games the Pokémon is found in", () => {
    /* Found in Sword and Shield (and its expansion), not in Brilliant Diamond. */
    expect(getPokemonDetailGenerationGameNames(data)).toEqual({
      [generationEight.generation.slug]: "Sword and Shield",
    });
  });
});
