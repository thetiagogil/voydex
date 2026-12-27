import { describe, expect, it } from "vitest";

import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMove,
} from "@/modules/mainline/features/plays/shared/types";
import type { Type } from "@/modules/reference/types";

import {
  formatLevelRange,
  getBattleState,
  getPowerUpSentence,
  getTeamLimitWords,
  readStoryBattle,
  type StoryOpponentPokemon,
} from "./story-battle-reading";
import { createStoryEstimate } from "./story-battle-estimate";
import { createBattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type { BattleGame } from "@/modules/reference/features/battle-estimate/types";

const slugs = [
  "normal",
  "fire",
  "water",
  "electric",
  "grass",
  "ice",
  "fighting",
  "poison",
  "ground",
  "flying",
  "psychic",
  "bug",
  "rock",
  "ghost",
  "dragon",
  "dark",
  "steel",
  "fairy",
] as const;

const types = slugs.map(
  (slug, index) =>
    ({
      id: index + 1,
      name: slug[0].toUpperCase() + slug.slice(1),
      slug,
    }) as Type,
);

const typeOf = (slug: (typeof slugs)[number]) =>
  types.find((type) => type.slug === slug) as Type;

const move = (
  name: string,
  slug: (typeof slugs)[number],
  power: number | null = 80,
): MainlinePlayTeamMove =>
  ({
    attributes: { damage_class: power ? "physical" : "status", power },
    id: name.length,
    name,
    slot: 1,
    slug: name.toLowerCase(),
    type: typeOf(slug),
  }) as MainlinePlayTeamMove;

const member = (
  id: string,
  memberTypes: (typeof slugs)[number][],
  level: number | null,
  moves: MainlinePlayTeamMove[],
) =>
  ({
    level,
    moves,
    play_pokemon_id: id,
    primaryType: memberTypes[0] ? typeOf(memberTypes[0]) : null,
    secondaryType: memberTypes[1] ? typeOf(memberTypes[1]) : null,
  }) as unknown as MainlinePlayTeamMember;

const opponent = (
  name: string,
  opponentTypes: (typeof slugs)[number][],
  level: number,
  teraType: (typeof slugs)[number] | null = null,
): StoryOpponentPokemon => ({
  abilities: [],
  baseStats: null,
  boss: null,
  cardName: name,
  formSlug: name.toLowerCase(),
  heldItem: null,
  imageUrl: null,
  key: name,
  legendary: null,
  level,
  mechanic: teraType ? { kind: "tera", label: `Tera ${teraType}` } : null,
  moves: [],
  name,
  teraType: teraType ? typeOf(teraType) : null,
  types: opponentTypes.map(typeOf),
});

/* One of their moves: a damaging one unless `damaging` says not. */
const theirMove = (
  name: string,
  slug: (typeof slugs)[number],
  damaging = true,
) => ({
  accuracy: 100,
  damageClass: damaging ? ("physical" as const) : null,
  damaging,
  name,
  power: damaging ? 80 : null,
  priority: 0,
  showsAccuracy: true,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  type: typeOf(slug),
  zMoveName: null,
});

const brock = [
  opponent("Geodude", ["rock", "ground"], 12),
  opponent("Onix", ["rock", "ground"], 14),
];

describe("readStoryBattle", () => {
  it("reads a Terastallized Pokémon by its Tera Type for what hits it", () => {
    // Geeta's Glimmora is Rock/Poison but Terastallizes into Rock: Ground
    // hits it for 2×, not 4×, and Psychic no longer does.
    const reading = readStoryBattle({
      generationOrder: 9,
      members: [
        member("a", ["ground"], 62, [move("Earthquake", "ground")]),
        member("b", ["psychic"], 62, [move("Psychic", "psychic")]),
      ],
      opponentName: "Geeta",
      their: [opponent("Glimmora", ["rock", "poison"], 62, "rock")],
      types,
    });

    expect(reading.members[0].bestHit).toMatchObject({
      moveName: "Earthquake",
      multiplier: 2,
    });
    expect(reading.members[1].bestHit).toBeNull();
  });

  it("keeps a Terastallized Pokémon's own types as threats beside its Tera Type", () => {
    const reading = readStoryBattle({
      generationOrder: 9,
      members: [
        member("a", ["fighting"], 50, [move("Close Combat", "fighting")]),
      ],
      opponentName: "Larry",
      their: [opponent("Staraptor", ["normal", "flying"], 50, "flying")],
      types,
    });
    const terastallized = readStoryBattle({
      generationOrder: 9,
      members: [member("a", ["grass"], 50, [move("Leaf Blade", "grass")])],
      opponentName: "Grusha",
      their: [opponent("Altaria", ["dragon", "flying"], 50, "ice")],
      types,
    });

    expect(reading.members[0].weakTo.map((type) => type.slug)).toEqual([
      "flying",
    ]);
    expect(
      terastallized.members[0].weakTo.map((type) => type.slug).sort(),
    ).toEqual(["flying", "ice"]);
  });

  it("reads their threat from their damaging moves where Voydex has them", () => {
    // Onix is Rock/Ground but knows only Normal and Rock moves: a Fire
    // Pokémon takes 2× from Rock Throw, not from Ground it never uses, and
    // Screech claims nothing.
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [
        member("a", ["electric"], 14, [move("Thunder Shock", "electric")]),
      ],
      opponentName: "Brock",
      their: [
        {
          ...opponent("Onix", ["rock", "ground"], 14),
          moves: [
            theirMove("Tackle", "normal"),
            theirMove("Screech", "normal", false),
            theirMove("Rock Throw", "rock"),
          ],
        },
      ],
      types,
    });
    const typesOnly = readStoryBattle({
      generationOrder: 1,
      members: [
        member("a", ["electric"], 14, [move("Thunder Shock", "electric")]),
      ],
      opponentName: "Brock",
      their: [opponent("Onix", ["rock", "ground"], 14)],
      types,
    });

    expect(reading.members[0].weakTo).toEqual([]);
    expect(typesOnly.members[0].weakTo.map((type) => type.slug)).toEqual([
      "ground",
    ]);
  });

  it("says which of theirs hit each of yours and with what, and whom yours hit back", () => {
    const reading = readStoryBattle({
      generationOrder: 4,
      members: [
        member("a", ["grass"], 40, [
          move("Razor Leaf", "grass"),
          move("Bite", "dark"),
        ]),
      ],
      opponentName: "Volkner",
      their: [
        {
          ...opponent("Lanturn", ["water", "electric"], 40),
          moves: [theirMove("Ice Beam", "ice"), theirMove("Surf", "water")],
        },
        opponent("Rapidash", ["fire"], 40),
      ],
      types,
    });

    /* Rapidash's same-type Fire hits harder than Lanturn's Ice Beam, so it comes first. */
    expect(reading.members[0].takes).toEqual([
      expect.objectContaining({ byType: true, multiplier: 2, via: ["Fire"] }),
      expect.objectContaining({
        byType: false,
        multiplier: 2,
        via: ["Ice Beam"],
      }),
    ]);
    expect(reading.members[0].lands).toEqual([
      expect.objectContaining({ multiplier: 2, via: ["Razor Leaf"] }),
    ]);
    expect(reading.members[0].lands[0].pokemon.name).toBe("Lanturn");
  });

  it("picks the best hit and the hardest threat by move power and same-type bonus, not type alone", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [
        member("pikachu", ["electric"], 20, [
          move("Thunderbolt", "electric", 90),
          move("Pin Missile", "bug", 25),
        ]),
      ],
      opponentName: "Blue",
      their: [
        opponent("Abra", ["psychic"], 15),
        opponent("Pidgeotto", ["normal", "flying"], 18),
        {
          ...opponent("Sandshrew", ["ground"], 15),
          moves: [theirMove("Rock Slide", "rock")],
        },
        {
          ...opponent("Diglett", ["ground"], 15),
          moves: [theirMove("Earthquake", "ground")],
        },
      ],
      types,
    });

    expect(reading.members[0]?.bestHit).toMatchObject({
      moveName: "Thunderbolt",
      target: { name: "Pidgeotto" },
    });
    expect(reading.members[0]?.lands.map((hit) => hit.pokemon.name)).toEqual([
      "Pidgeotto",
      "Abra",
    ]);
    expect(reading.members[0]?.takes[0]?.pokemon.name).toBe("Diglett");
  });

  it("reads each of their Pokémon by its moves or, without them, by its types", () => {
    const reading = readStoryBattle({
      generationOrder: 4,
      members: [member("a", ["grass"], 40, [move("Razor Leaf", "grass")])],
      opponentName: "Volkner",
      their: [
        // Moves known: Ice Beam, though it is Water.
        {
          ...opponent("Lanturn", ["water", "electric"], 40),
          moves: [theirMove("Ice Beam", "ice")],
        },
        // Moves unknown: its own Fire type.
        opponent("Rapidash", ["fire"], 40),
      ],
      types,
    });

    expect(reading.members[0].weakTo.map((type) => type.slug).sort()).toEqual([
      "fire",
      "ice",
    ]);
  });

  it("gives Tera Blast the Tera Type and leaves Hidden Power out", () => {
    const reading = readStoryBattle({
      generationOrder: 9,
      members: [member("a", ["fire"], 62, [move("Flamethrower", "fire")])],
      opponentName: "Geeta",
      their: [
        {
          ...opponent("Glimmora", ["rock", "poison"], 62, "rock"),
          moves: [theirMove("Tera Blast", "normal")],
        },
        {
          ...opponent("Unown", ["psychic"], 62),
          moves: [theirMove("Hidden Power", "normal")],
        },
      ],
      types,
    });

    expect(reading.members[0].weakTo.map((type) => type.slug)).toEqual([
      "rock",
    ]);
  });

  it("reads Strong when every opponent has an answer and the levels hold", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [member("a", ["water"], 15, [move("Water Gun", "water")])],
      opponentName: "Brock",
      their: brock,
      types,
    });

    expect(reading.state).toBe("strong");
    expect(reading.members[0]).toMatchObject({
      bestHit: { moveName: "Water Gun", multiplier: 4 },
      role: "strong",
      weakTo: [],
    });
    expect(reading.summary).toBe(
      "You have an answer to each of Brock's two Pokémon, and nothing of theirs hits your team for 2×.",
    );
  });

  it("reads Challenging when they are far above your team", () => {
    const reading = readStoryBattle({
      generationOrder: 8,
      members: [
        member("a", ["water"], 50, [move("Surf", "water")]),
        member("b", ["fire"], 53, [move("Flamethrower", "fire")]),
      ],
      opponentName: "Leon",
      their: [opponent("Rhyperior", ["ground", "rock"], 75)],
      types,
    });

    expect(reading.state).toBe("challenging");
    expect(reading.levels).toMatchObject({
      gap: -22,
      state: "challenging",
    });
    expect(reading.summary).toBe(
      "They're 22 levels above your team, but you have an answer to Leon's Pokémon.",
    );
  });

  it("marks a Pokémon at risk when it has no answer and takes 2×", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [member("a", ["fire"], 10, [move("Ember", "fire")])],
      opponentName: "Brock",
      their: brock,
      types,
    });

    expect(reading.members[0]).toMatchObject({
      bestHit: null,
      role: "challenging",
    });
    expect(reading.members[0]?.weakTo.map((type) => type.slug)).toEqual([
      "rock",
      "ground",
    ]);
    expect(reading.state).toBe("challenging");
    expect(reading.summary).toBe(
      "They're 4 levels above your team, and none of your recorded moves hits Brock's Pokémon for 2×.",
    );
  });

  it("names the types they're weak to that no recorded move has", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [member("a", ["normal"], 20, [move("Tackle", "normal")])],
      opponentName: "Brock",
      their: brock,
      types,
    });

    expect(reading.uncoveredTypes.map((type) => type.slug)).toEqual([
      "water",
      "grass",
      "ice",
      "fighting",
      "ground",
    ]);
  });

  it("reads a Pokémon by its types while its moves aren't recorded, and status moves don't count", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [member("a", ["water"], 20, [move("Withdraw", "water", null)])],
      opponentName: "Brock",
      their: brock,
      types,
    });

    expect(reading.members[0]).toMatchObject({
      bestHit: { byType: true, moveName: "Water", multiplier: 4 },
      role: "strong",
    });
    expect(reading.members[0]?.lands[0]).toMatchObject({
      byType: true,
      via: ["Water"],
    });
    expect(reading.uncoveredTypes).toEqual([]);
    expect(reading.state).toBe("strong");
    expect(reading.summary).toBe(
      "You're 6 levels above them, and by type you have an answer to each of Brock's two Pokémon.",
    );
  });

  describe("Role, levels first and then types", () => {
    /* Norman's team in Emerald, all Normal, one of them with Feint Attack. */
    const norman = [
      opponent("Spinda", ["normal"], 27),
      {
        ...opponent("Vigoroth", ["normal"], 27),
        moves: [theirMove("Feint Attack", "dark")],
      },
      opponent("Linoone", ["normal"], 29),
      {
        ...opponent("Slaking", ["normal"], 31),
        moves: [theirMove("Feint Attack", "dark")],
      },
    ];
    const readOne = (one: MainlinePlayTeamMember) =>
      readStoryBattle({
        generationOrder: 3,
        members: [one],
        opponentName: "Norman",
        their: norman,
        types,
      }).members[0];

    it("reads Strong 3 levels up with no type against it, even with no type edge of its own", () => {
      const comet = readOne(
        member("a", ["grass"], 32, [move("Giga Drain", "grass")]),
      );

      expect(comet?.duels.map((duel) => duel.outcome)).toEqual([
        "wins",
        "wins",
        "wins",
        "close",
      ]);
      expect(comet?.role).toBe("strong");
    });

    it("reads a 2× hit against it as close when it is 3 levels up, and as a loss when it isn't", () => {
      const kirlia = readOne(
        member("a", ["psychic"], 33, [move("Confusion", "psychic")]),
      );

      expect(kirlia?.duels.map((duel) => duel.outcome)).toEqual([
        "wins",
        "close",
        "wins",
        "loses",
      ]);
      expect(kirlia?.role).toBe("balanced");
      expect(kirlia?.duels[3]?.hit).toMatchObject({
        detail: {
          edge: { attack: "dark", defend: "psychic" },
          via: ["Feint Attack"],
        },
        side: "theirs",
      });
    });

    it("names its own 2× hit as what wins it, with the type it beats", () => {
      const hariyama = readOne(
        member("a", ["fighting"], 30, [move("Brick Break", "fighting")]),
      );

      expect(hariyama?.duels[3]).toMatchObject({
        gap: -1,
        hit: {
          detail: { edge: { attack: "fighting", defend: "normal" } },
          side: "yours",
        },
        outcome: "wins",
      });
      expect(hariyama?.role).toBe("strong");
    });

    it("reads At risk far below, whatever the types", () => {
      const reading = readStoryBattle({
        generationOrder: 3,
        members: [member("a", ["ice"], 36, [move("Blizzard", "ice")])],
        opponentName: "Rayquaza",
        their: [opponent("Rayquaza", ["dragon", "flying"], 70)],
        types,
      });

      expect(reading.members[0]).toMatchObject({
        duels: [{ gap: -34, hit: null, outcome: "loses" }],
        role: "challenging",
      });
    });
  });

  it("lists every type the one Pokémon you face is weak to, hardest first, with the move of yours that has it", () => {
    const reading = readStoryBattle({
      generationOrder: 3,
      members: [
        member("a", ["grass"], 32, [move("Giga Drain", "grass")]),
        member("b", ["ground", "dragon"], 36, [move("Rock Slide", "rock", 75)]),
        member("c", ["water"], 37, [
          move("Surf", "water"),
          move("Blizzard", "ice", 120),
        ]),
      ],
      opponentKind: "legendary",
      opponentName: "Rayquaza",
      their: [opponent("Rayquaza", ["dragon", "flying"], 70)],
      types,
    });

    expect(
      reading.weaknesses.map(({ cover, multiplier, type }) => [
        type.slug,
        multiplier,
        cover?.moveName ?? null,
        cover?.memberIndex ?? null,
      ]),
    ).toEqual([
      ["ice", 4, "Blizzard", 2],
      ["rock", 2, "Rock Slide", 1],
      ["dragon", 2, null, null],
    ]);
  });

  it("lists no weaknesses against a team", () => {
    expect(
      readStoryBattle({
        generationOrder: 1,
        members: [member("a", ["water"], 15, [move("Water Gun", "water")])],
        opponentName: "Brock",
        their: brock,
        types,
      }).weaknesses,
    ).toEqual([]);
  });

  it("leaves a Pokémon unread while its types aren't recorded", () => {
    const reading = readStoryBattle({
      generationOrder: 1,
      members: [member("a", [], 20, [move("Surf", "water")])],
      opponentName: "Brock",
      their: brock,
      types,
    });

    expect(reading.members[0]).toMatchObject({ role: null, weakTo: [] });
  });

  it("reads no verdict for an empty team, and a rough one at their level while yours aren't recorded", () => {
    expect(
      readStoryBattle({
        generationOrder: 1,
        members: [],
        opponentName: "Brock",
        their: brock,
        types,
      }),
    ).toMatchObject({ levels: null, state: null, summary: null });

    expect(
      readStoryBattle({
        generationOrder: 1,
        members: [member("a", ["water"], null, [move("Surf", "water")])],
        opponentName: null,
        their: brock,
        types,
      }),
    ).toMatchObject({ levels: null, missing: ["levels"], state: "strong" });
  });

  it("follows the generation's type chart", () => {
    const gengar = [opponent("Gengar", ["ghost", "poison"], 40)];
    const psychic = member("a", ["psychic"], 40, [move("Psychic", "psychic")]);

    expect(
      readStoryBattle({
        generationOrder: 1,
        members: [psychic],
        opponentName: "Agatha",
        their: gengar,
        types,
      }).members[0]?.weakTo,
    ).toEqual([]);
    expect(
      readStoryBattle({
        generationOrder: 2,
        members: [psychic],
        opponentName: "Agatha",
        their: gengar,
        types,
      }).members[0]?.weakTo.map((type) => type.slug),
    ).toEqual(["ghost"]);
  });
});

describe("readStoryBattle for a legendary", () => {
  const raikou = [opponent("Raikou", ["electric"], 40)];
  const read = (
    members: MainlinePlayTeamMember[],
    opponentKind: "legendary" | "trainer" = "legendary",
  ) =>
    readStoryBattle({
      generationOrder: 2,
      members,
      opponentKind,
      opponentName: "Raikou",
      their: raikou,
      types,
    });

  it("names the legendary where a trainer would be 'their team'", () => {
    const ground = member("a", ["ground"], 40, [move("Earthquake", "ground")]);

    expect(read([ground]).summary).toBe(
      "You have an answer to Raikou, and it doesn't hit your team for 2×.",
    );
    expect(read([ground], "trainer").summary).toBe(
      "You have an answer to Raikou's Pokémon, and nothing of theirs hits your team for 2×.",
    );
  });

  it("says when none of your moves hits it for 2×, and when it is above your team", () => {
    expect(
      read([member("a", ["water"], 40, [move("Surf", "water")])]).summary,
    ).toBe(
      "None of your recorded moves hits Raikou for 2×, and your Pokémon takes 2× or more.",
    );
    expect(
      read([member("a", ["grass"], 20, [move("Vine Whip", "grass")])]).summary,
    ).toBe(
      "It's 20 levels above your team, and none of your recorded moves hits Raikou for 2×.",
    );
  });
});

describe("level wording", () => {
  it("writes ranges and the gap", () => {
    expect(formatLevelRange({ max: 65, min: 62 })).toBe("Lv. 62–65");
    expect(formatLevelRange({ max: 14, min: 14 })).toBe("Lv. 14");
  });
});

describe("getPowerUpSentence", () => {
  it("says what it holds and how it powers up", () => {
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Assault Vest", slug: "assault-vest" },
        mechanic: { kind: "tera", label: "Tera Fighting" },
        moves: [],
        name: "Hydrapple",
      }),
    ).toBe("Hydrapple holds Assault Vest and Terastallizes into Fighting.");
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Rockium Z", slug: "rockium-z" },
        mechanic: { kind: "z-move", label: "Z-Move" },
        moves: [],
        name: "Lycanroc",
      }),
    ).toBe("Lycanroc holds Rockium Z for a Z-Move.");
    expect(
      getPowerUpSentence({
        heldItem: null,
        mechanic: { kind: "dynamax", label: "Dynamax" },
        moves: [],
        name: "Eldegoss",
      }),
    ).toBe("Eldegoss Dynamaxes.");
  });

  it("doesn't repeat a battle form its name already says", () => {
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Gardevoirite", slug: "gardevoirite" },
        mechanic: { kind: "mega", label: "Mega" },
        moves: [],
        name: "Mega Gardevoir",
      }),
    ).toBe("Mega Gardevoir holds Gardevoirite.");
    expect(
      getPowerUpSentence({
        heldItem: null,
        mechanic: { kind: "gigantamax", label: "Gigantamax" },
        moves: [],
        name: "Gigantamax Charizard",
      }),
    ).toBeNull();
  });

  it("names the Z-Move its crystal turns a move into", () => {
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Normalium Z", slug: "normalium-z" },
        mechanic: { kind: "z-move", label: "Z-Move" },
        moves: [
          { ...theirMove("Aqua Jet", "water"), zMoveName: null },
          { ...theirMove("Pound", "normal"), zMoveName: "Breakneck Blitz" },
        ],
        name: "Brionne",
      }),
    ).toBe("Brionne holds Normalium Z: its Pound becomes Breakneck Blitz.");
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Rockium Z", slug: "rockium-z" },
        mechanic: { kind: "z-move", label: "Z-Move" },
        moves: [
          {
            ...theirMove("Rock Slide", "rock"),
            zMoveName: "Continental Crush",
          },
          {
            ...theirMove("Stone Edge", "rock"),
            zMoveName: "Continental Crush",
          },
          { ...theirMove("Crunch", "dark"), zMoveName: null },
        ],
        name: "Lycanroc",
      }),
    ).toBe(
      "Lycanroc holds Rockium Z: its Rock Slide and Stone Edge become Continental Crush.",
    );
  });

  it("keeps it general while none of its known moves turns into a Z-Move", () => {
    expect(
      getPowerUpSentence({
        heldItem: { effect: null, name: "Rockium Z", slug: "rockium-z" },
        mechanic: { kind: "z-move", label: "Z-Move" },
        moves: [{ ...theirMove("Crunch", "dark"), zMoveName: null }],
        name: "Lycanroc",
      }),
    ).toBe("Lycanroc holds Rockium Z for a Z-Move.");
  });
});

describe("readStoryBattle by the battle math", () => {
  const grassTeam = (level: number, count: number) =>
    Array.from({ length: count }, (_, index) =>
      opponent(`Grass${index}`, ["grass"], level),
    );
  const water = (level: number) =>
    member("a", ["water"], level, [move("Surf", "water")]);
  const read = (
    members: MainlinePlayTeamMember[],
    their: StoryOpponentPokemon[],
  ) =>
    readStoryBattle({
      generationOrder: 9,
      members,
      opponentName: "Gardenia",
      their,
      types,
    });

  it("lets level come first: Lv. 70 wipes six Lv. 20s that hit it for 2×", () => {
    expect(read([water(70)], grassTeam(20, 6)).state).toBe("strong");
    expect(read([water(20)], grassTeam(20, 6)).state).toBe("challenging");
  });

  it("weighs how many they bring", () => {
    const normalTeam = (count: number) =>
      Array.from({ length: count }, (_, index) =>
        opponent(`Normal${index}`, ["normal"], 30),
      );

    expect(read([water(38)], normalTeam(1)).state).toBe("strong");
    expect(read([water(38)], normalTeam(6)).state).toBe("challenging");
  });

  it("reads a lone legendary far above your team as Challenging, however many you bring", () => {
    const mewtwo = [opponent("Mewtwo", ["psychic"], 70)];
    const team = Array.from({ length: 6 }, (_, index) =>
      member(String(index), ["water"], 30, [move("Surf", "water")]),
    );

    expect(read(team, mewtwo).state).toBe("challenging");
  });

  it("counts set-damage moves: a Gengar with Night Shade still hurts", () => {
    const gengar = {
      ...opponent("Gengar", ["ghost", "poison"], 56),
      moves: [
        {
          accuracy: 100,
          damageClass: "special" as const,
          damaging: false,
          name: "Night Shade",
          power: null,
          priority: 0,
          showsAccuracy: true,
          slug: "night-shade",
          type: typeOf("ghost"),
          zMoveName: null,
        },
      ],
    };
    const psychic = member("a", ["psychic"], 56, [move("Psychic", "psychic")]);

    /* The verdict weighs the math; Role weighs levels and types alone. */
    expect(read([psychic], [gengar]).state).not.toBe("strong");
  });

  it("says it's a rough read while your levels or moves aren't recorded", () => {
    expect(read([water(30)], grassTeam(30, 1)).missing).toEqual([]);
    expect(
      read([member("a", ["water"], null, [])], grassTeam(30, 1)).missing,
    ).toEqual(["levels", "moves"]);
  });
});

describe("readStoryBattle with an ally beside you", () => {
  const grassTeam = Array.from({ length: 6 }, (_, index) =>
    opponent(`Grass${index}`, ["grass"], 20),
  );
  const yours = [member("a", ["water"], 20, [move("Surf", "water")])];
  const arcanine = {
    ...opponent("Arcanine", ["fire"], 40),
    moves: [theirMove("Flamethrower", "fire")],
  };
  const read = (allies: StoryOpponentPokemon[], members = yours) =>
    readStoryBattle({
      allies,
      generationOrder: 9,
      members,
      opponentName: "Gardenia",
      their: grassTeam,
      types,
    });

  it("counts the ally's Pokémon with your team in the verdict", () => {
    expect(read([]).state).toBe("challenging");
    expect(read([arcanine, { ...arcanine, key: "Arcanine2" }]).state).toBe(
      "strong",
    );
  });

  it("never reads harder for an ally beside you, however weak", () => {
    const strong = [member("b", ["fire"], 40, [move("Flamethrower", "fire")])];

    expect(read([], strong).state).toBe("strong");
    expect(read([opponent("Caterpie", ["bug"], 3)], strong).state).toBe(
      "strong",
    );
  });

  it("keeps each of yours, the levels and the sentence about your own team", () => {
    const alone = read([]);
    const beside = read([arcanine]);

    expect(beside.members).toEqual(alone.members);
    expect(beside.levels).toEqual(alone.levels);
    expect(beside.summary).toBe(alone.summary);
    expect(beside.members).toHaveLength(1);
  });

  it("reads nothing while your team is empty, ally or not", () => {
    expect(read([arcanine], []).state).toBeNull();
  });
});

describe("readStoryBattle when you may bring only some of your team", () => {
  const fireTeam = Array.from({ length: 3 }, (_, index) => ({
    ...opponent(`Fire${index}`, ["fire"], 30),
    key: `Fire${index}`,
    moves: [theirMove("Flamethrower", "fire")],
  }));
  const grass = (id: string) =>
    member(id, ["grass"], 30, [move("Razor Leaf", "grass")]);
  const water = (id: string) =>
    member(id, ["water"], 30, [move("Surf", "water")]);
  const read = (
    members: MainlinePlayTeamMember[],
    teamSizeLimit: number | null,
    allies: StoryOpponentPokemon[] = [],
  ) =>
    readStoryBattle({
      allies,
      generationOrder: 3,
      members,
      opponentName: null,
      teamSizeLimit,
      their: fireTeam,
      types,
    });
  const team = [
    grass("g1"),
    water("w1"),
    grass("g2"),
    water("w2"),
    grass("g3"),
    water("w3"),
  ];

  it("reads your best three, wherever they sit in your team", () => {
    const limited = read(team, 3);
    const waters = read([team[1], team[3], team[5]], null);

    expect(limited.picked).toEqual([1, 3, 5]);
    expect(limited.state).toBe(waters.state);
    expect(limited.summary).toBe(waters.summary);
    expect(limited.levels).toEqual(waters.levels);
  });

  it("never reads easier than the whole team would", () => {
    const order = { strong: 0, balanced: 1, challenging: 2 };
    const whole = read(team, null);
    const limited = read(team, 3);

    expect(whole.state && limited.state).toBeTruthy();
    expect(order[limited.state ?? "strong"]).toBeGreaterThanOrEqual(
      order[whole.state ?? "strong"],
    );
  });

  it("talks about the three you bring in its sentence, not your whole team", () => {
    expect(read(team, null).summary).toContain("3 of your 6 take 2×");
    expect(read(team, 3).summary).not.toContain("of your 6");
    expect(read(team, 3).summary).toContain(
      "nothing of theirs hits your team for 2×",
    );
  });

  it("keeps the earlier pick on a full tie, so your lead goes first", () => {
    const same = Array.from({ length: 6 }, (_, index) => water(`w${index}`));

    expect(read(same, 3).picked).toEqual([0, 1, 2]);
    expect(read(same, 1).picked).toEqual([0]);
  });

  it("picks the one best Pokémon where only one battles", () => {
    expect(read(team, 1).picked).toEqual([1]);
  });

  it("reads every one of yours and what your whole team doesn't record", () => {
    const unrecorded = [...team.slice(0, 5), member("x", ["grass"], null, [])];
    const limited = read(unrecorded, 3);

    expect(limited.members).toHaveLength(6);
    expect(limited.members).toEqual(read(unrecorded, null).members);
    expect(limited.picked).toEqual([0, 1, 3]);
    expect(limited.missing).toEqual(["levels", "moves"]);
  });

  it("reads the whole team when it is no bigger than the limit", () => {
    const three = team.slice(0, 3);

    expect(read(three, 3)).toEqual(read(three, null));
    expect(read(three, 3).picked).toBeNull();
  });

  it("still counts an ally beside the three you bring", () => {
    const steven = Array.from({ length: 3 }, (_, index) => ({
      ...opponent("Swampert", ["water", "ground"], 60),
      key: `Swampert${index}`,
      moves: [theirMove("Surf", "water")],
    }));
    const order = { strong: 0, balanced: 1, challenging: 2 };
    const grasses = [grass("g1"), grass("g2"), grass("g3"), grass("g4")];
    const alone = read(grasses, 3);
    const beside = read(grasses, 3, steven);

    expect(order[beside.state ?? "challenging"]).toBeLessThan(
      order[alone.state ?? "strong"],
    );
  });

  it("reads nothing while your team is empty", () => {
    expect(read([], 3).state).toBeNull();
    expect(read([], 3).picked).toBeNull();
  });
});

describe("getTeamLimitWords", () => {
  it("says how many you bring and heads the pick the verdict reads", () => {
    expect(getTeamLimitWords(3)).toEqual({
      note: "You bring only three of your Pokémon here, so Voydex reads your best three.",
      pick: "Your best three",
    });
  });

  it("speaks of your lead where only one battles", () => {
    expect(getTeamLimitWords(1)).toEqual({
      note: "Only your lead Pokémon battles here, so Voydex reads your best lead.",
      pick: "Your best lead",
    });
  });
});

describe("battle verdict", () => {
  it("weighs what their whole team costs against the team you bring", () => {
    expect(getBattleState({ answerCosts: [0.2, 0.3], teamCount: 2 })).toBe(
      "strong",
    );
    expect(getBattleState({ answerCosts: [0.2, 0.3], teamCount: 1 })).toBe(
      "balanced",
    );
    expect(
      getBattleState({ answerCosts: [0.5, 0.5, 0.5, 0.5], teamCount: 2 }),
    ).toBe("challenging");
  });
});

describe("readStoryBattle with the battle estimate", () => {
  const game: BattleGame = {
    generation: 3,
    hasAbilities: true,
    hasHeldItems: true,
    hasNatures: true,
    ruleSet: "mainline",
  };
  const stats = {
    attack: 80,
    defense: 80,
    hp: 80,
    specialAttack: 80,
    specialDefense: 80,
    speed: 80,
  };
  const yours = (level: number) =>
    ({
      ...member("a", ["water"], level, [move("Surf", "water", 90)]),
      baseStats: stats,
      form_slug: "vaporeon",
      species_name: "Vaporeon",
    }) as MainlinePlayTeamMember;
  const theirs = (level: number): StoryOpponentPokemon => ({
    ...opponent("Golem", ["rock", "ground"], level),
    baseStats: stats,
    moves: [theirMove("Rock Slide", "rock")],
  });
  const read = (yourLevel: number, theirLevel: number) =>
    readStoryBattle({
      estimate: createStoryEstimate(createBattleEstimator(game), game),
      generationOrder: 3,
      members: [yours(yourLevel)],
      opponentName: "Brock",
      their: [theirs(theirLevel)],
      types,
    });

  it("reads the verdict and each duel from the win chance", () => {
    const easy = read(40, 30);

    expect(easy.state).toBe("strong");
    expect(easy.members[0].duels[0].outcome).toBe("wins");
    expect(easy.members[0].role).toBe("strong");
  });

  it("says a battle far above you is challenging, whatever the types", () => {
    const hard = read(15, 60);

    expect(hard.state).toBe("challenging");
    expect(hard.members[0].duels[0].outcome).toBe("loses");
  });

  it("counts your recorded status moves, beside attacks of its types while none is recorded", () => {
    const estimate = createStoryEstimate(createBattleEstimator(game), game);
    const thunderWave = move("Thunder Wave", "electric", null);
    const withMoves = (moves: MainlinePlayTeamMove[]) => ({
      ...yours(30),
      moves,
    });
    const getMoves = (moves: MainlinePlayTeamMove[]) =>
      estimate
        .yourSide(withMoves(moves), 30)
        .pokemon.moves.map(({ category, name }) => [category, name]);

    expect(getMoves([move("Surf", "water", 90), thunderWave])).toEqual([
      ["physical", "Surf"],
      ["status", "Thunder Wave"],
    ]);
    expect(getMoves([thunderWave])).toEqual([
      ["special", "Water"],
      ["status", "Thunder Wave"],
    ]);
  });

  it("reads a win that costs most of the team as Balanced", () => {
    const input = (fainted: number) => ({
      estimate: createStoryEstimate(
        {
          ...createBattleEstimator(game),
          team: () => ({ chance: 1, fainted }),
        },
        game,
      ),
      generationOrder: 3,
      members: ["a", "b", "c", "d", "e"].map((id) => ({
        ...yours(40),
        play_pokemon_id: id,
      })),
      opponentName: "Brock",
      their: [theirs(40)],
      types,
    });

    const costly = readStoryBattle(input(4));

    expect(costly.state).toBe("balanced");
    expect(costly.summary).toBe(
      "You'd likely win, but about 4 of your 5 would faint.",
    );
    expect(readStoryBattle(input(2)).state).toBe("strong");
  });

  describe("a Plan's lead", () => {
    /* The battle's win chance and how many faint, by who goes in first. */
    const readWith = (
      byLead: Record<string, { chance: number; fainted?: number }>,
      { isPlan = true, teamSizeLimit = null as number | null } = {},
    ) =>
      readStoryBattle({
        estimate: createStoryEstimate(
          {
            ...createBattleEstimator(game),
            team: ([lead]) => ({
              fainted: 0,
              ...byLead[lead.pokemon.label ?? ""],
            }),
          },
          game,
        ),
        generationOrder: 3,
        isPlan,
        members: ["Marshtomp", "Kirlia", "Aron"].map((name) => ({
          ...yours(22),
          play_pokemon_id: name,
          species_name: name,
        })),
        opponentName: "Wattson",
        teamSizeLimit,
        their: [theirs(22)],
        types,
      });
    const wattson = {
      Aron: { chance: 0.3 },
      Kirlia: { chance: 0.81 },
      Marshtomp: { chance: 0.31 },
    };

    it("sends in the one that does best first, and names it", () => {
      const reading = readWith(wattson);

      expect(reading.state).toBe("strong");
      expect(reading.lead).toBe(1);
      expect(reading.fight?.team.map(({ side }) => side.pokemon.label)).toEqual(
        ["Kirlia", "Marshtomp", "Aron"],
      );
      expect(
        reading.fight?.yours.map(({ side }) => side.pokemon.label),
      ).toEqual(["Marshtomp", "Kirlia", "Aron"]);
    });

    it("keeps a Play's own order", () => {
      const reading = readWith(wattson, { isPlan: false });

      expect(reading.state).toBe("challenging");
      expect(reading.lead).toBeNull();
    });

    it("keeps the first where another is barely better, or it is Strong already", () => {
      expect(
        readWith({ ...wattson, Kirlia: { chance: 0.49 } }).lead,
      ).toBeNull();
      expect(
        readWith({ ...wattson, Marshtomp: { chance: 0.7 } }).lead,
      ).toBeNull();
    });

    it("picks a lead that keeps the team standing over a costly win", () => {
      const reading = readWith({
        Aron: { chance: 0.96 },
        Kirlia: { chance: 1, fainted: 3 },
        Marshtomp: { chance: 0.95, fainted: 3 },
      });

      expect(reading.state).toBe("strong");
      expect(reading.lead).toBe(2);
    });

    it("never names a lead that wins less often", () => {
      const reading = readWith({
        Aron: { chance: 0.72 },
        Kirlia: { chance: 0.9, fainted: 3 },
        Marshtomp: { chance: 0.91, fainted: 3 },
      });

      expect(reading.state).toBe("balanced");
      expect(reading.lead).toBeNull();
    });
  });
});
