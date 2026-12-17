import { describe, expect, it } from "vitest";

import {
  getStoryPlacePokemonByForm,
  countStoryPlaceHandovers,
  getStoryDecisionFormIds,
  getStoryMilestoneHandovers,
  groupStoryPlacePokemon,
  type StoryHandover,
  type StoryPlaceEncounterRow,
} from "./story-place-pokemon";

const row = (
  overrides: Partial<StoryPlaceEncounterRow>,
): StoryPlaceEncounterRow => ({
  formId: 1600,
  formName: "Pidgey",
  formSlug: "pidgey",
  levelMax: 5,
  levelMin: 2,
  typeSlugs: ["normal", "flying"],
  wayName: "Tall grass",
  waySlug: "tall-grass",
  waySortOrder: 1,
  ...overrides,
});

describe("groupStoryPlacePokemon", () => {
  it("groups by how you meet them, in the ways' order", () => {
    expect(
      groupStoryPlacePokemon([
        row({
          formId: 12900,
          formName: "Magikarp",
          wayName: "Fishing",
          waySortOrder: 7,
        }),
        row({}),
        row({ formId: 1900, formName: "Rattata" }),
      ]).map((group) => [
        group.way,
        group.pokemon.map((pokemon) => pokemon.name),
      ]),
    ).toEqual([
      ["Tall grass", ["Pidgey", "Rattata"]],
      ["Fishing", ["Magikarp"]],
    ]);
  });

  it("folds a Pokémon's rows in one way into its whole level range", () => {
    expect(
      groupStoryPlacePokemon([row({}), row({ levelMax: 7, levelMin: 6 })])[0]
        .pokemon,
    ).toEqual([
      {
        formId: 1600,
        handover: null,
        levels: "Lv. 2–7",
        name: "Pidgey",
        slug: "pidgey",
        typeSlugs: ["normal", "flying"],
      },
    ]);
  });

  it("lists a Pokémon met two ways in both, each with its own levels", () => {
    const groups = groupStoryPlacePokemon([
      row({}),
      row({ levelMax: 15, levelMin: 10, wayName: "Surfing", waySortOrder: 6 }),
    ]);

    expect(groups.map((group) => group.pokemon[0].levels)).toEqual([
      "Lv. 2–5",
      "Lv. 10–15",
    ]);
  });

  it("reads one level, or none where none is known", () => {
    expect(
      groupStoryPlacePokemon([row({ levelMax: 5, levelMin: 5 })])[0].pokemon[0]
        .levels,
    ).toBe("Lv. 5");
    expect(
      groupStoryPlacePokemon([row({ levelMax: null, levelMin: null })])[0]
        .pokemon[0].levels,
    ).toBeNull();
  });
});

const handover = (overrides: Partial<StoryHandover>): StoryHandover => ({
  condition: null,
  giver: null,
  heldItem: null,
  nickname: null,
  price: null,
  tradeFor: null,
  ...overrides,
});

const trade = row({
  formId: 12200,
  formName: "Mr. Mime",
  formSlug: "mr-mime",
  handover: handover({
    giver: "A boy in the trade house",
    nickname: "MARCEL",
    tradeFor: { name: "Abra", slug: "abra", typeSlugs: ["psychic"] },
  }),
  levelMax: null,
  levelMin: null,
  typeSlugs: ["psychic"],
  wayName: "In-game trade",
  waySlug: "trade",
  waySortOrder: 31,
});
const gift = (formId: number, formName: string, waySlug = "gift") =>
  row({
    formId,
    formName,
    handover: handover({ giver: "Professor Oak" }),
    levelMax: 5,
    levelMin: 5,
    wayName: waySlug,
    waySlug,
    waySortOrder: 30,
  });

describe("hand-overs (#322)", () => {
  it("keeps who hands a Pokémon over, and never on one met in the wild", () => {
    const groups = groupStoryPlacePokemon([
      row({ handover: handover({ giver: "Nobody" }) }),
      trade,
    ]);

    expect(groups.map((group) => group.pokemon[0].handover)).toEqual([
      null,
      trade.handover,
    ]);
    expect(groups.map((group) => group.waySlug)).toEqual([
      "tall-grass",
      "trade",
    ]);
  });

  it("counts gifts (fossils and Eggs too) and trades, never prizes or bought ones", () => {
    expect(
      countStoryPlaceHandovers(
        groupStoryPlacePokemon([
          row({}),
          gift(100, "Bulbasaur"),
          gift(13800, "Omanyte", "fossil"),
          gift(17500, "Togepi", "egg"),
          gift(6300, "Abra", "prize"),
          gift(12900, "Magikarp", "bought"),
          trade,
        ]),
      ),
    ).toEqual({ gifts: 3, trades: 1 });
  });
});

describe("getStoryMilestoneHandovers (#548)", () => {
  /* Route 101 in Omega Ruby: Birch's later starters are gifts there too. */
  const route101 = groupStoryPlacePokemon([
    row({ formId: 26300, formName: "Zigzagoon" }),
    gift(15200, "Chikorita"),
    gift(49500, "Snivy"),
    trade,
  ]);

  it("lists none of a place's gifts on a milestone whose beat hands none over", () => {
    expect(getStoryMilestoneHandovers(route101, [])).toEqual([]);
  });

  it("lists only the gifts its own beat hands over, never the wild ones", () => {
    const groups = getStoryMilestoneHandovers(route101, [15200, 26300]);

    expect(
      groups.map((group) => [
        group.waySlug,
        group.pokemon.map((pokemon) => pokemon.name),
      ]),
    ).toEqual([["gift", ["Chikorita"]]]);
  });
});

describe("getStoryDecisionFormIds", () => {
  const steedChoice = (selected: number | null) => ({
    decision_options: [
      { decision_option_id: 1, pokemon_form_id: 89600 },
      { decision_option_id: 2, pokemon_form_id: 89700 },
    ],
    selected_decision_option_id: selected,
    version_group_id: 20,
  });
  const freezington = [
    row({
      formId: 89600,
      formName: "Glastrier",
      wayName: "Special encounter",
      waySlug: "special",
      waySortOrder: 28,
    }),
    row({
      formId: 89700,
      formName: "Spectrier",
      wayName: "Special encounter",
      waySlug: "special",
      waySortOrder: 28,
    }),
  ];
  const names = (
    rows: StoryPlaceEncounterRow[],
    formIds?: ReadonlySet<number>,
  ) =>
    groupStoryPlacePokemon(rows, formIds).flatMap((group) =>
      group.pokemon.map((pokemon) => pokemon.name),
    );

  it("leaves off every one-off Pokémon a choice offers, picked or not", () => {
    for (const selected of [null, 1, 2]) {
      const offered = getStoryDecisionFormIds([steedChoice(selected)]);

      expect(names(freezington, offered.get(20))).toEqual([]);
    }
  });

  /* #538: Route 101 listed the picked starter alone, as "From Professor Birch, pick one". */
  it("never lists the starter you picked as a gift where you chose it", () => {
    const offered = getStoryDecisionFormIds([
      {
        decision_options: [
          { decision_option_id: 1, pokemon_form_id: 25200 },
          { decision_option_id: 2, pokemon_form_id: 25500 },
          { decision_option_id: 3, pokemon_form_id: 25800 },
        ],
        version_group_id: 16,
      },
    ]);

    expect(
      names(
        [
          gift(25200, "Treecko"),
          gift(15200, "Chikorita"),
          row({ formId: 26100, formName: "Poochyena" }),
        ],
        offered.get(16),
      ),
    ).toEqual(["Poochyena", "Chikorita"]);
  });

  it("keeps a choice's Pokémon where it is met in the wild", () => {
    const offered = getStoryDecisionFormIds([steedChoice(2)]);

    expect(
      names([row({ formId: 89600, formName: "Glastrier" })], offered.get(20)),
    ).toEqual(["Glastrier"]);
  });

  it("reads choices by version group, and skips options without a Pokémon", () => {
    const offered = getStoryDecisionFormIds([
      steedChoice(null),
      {
        decision_options: [{ decision_option_id: 4, pokemon_form_id: null }],
        version_group_id: 21,
      },
      { decision_options: null, version_group_id: null },
    ]);

    expect([...offered.entries()].map(([id, set]) => [id, [...set]])).toEqual([
      [20, [89600, 89700]],
    ]);
  });
});

describe("getStoryPlacePokemonByForm", () => {
  it("lists each Pokémon once with every way you meet it and its levels", () => {
    const mon = (formId: number, name: string, levels: string | null) => ({
      formId,
      handover: null,
      levels,
      name,
      slug: name.toLowerCase(),
      typeSlugs: ["water"],
    });

    expect(
      getStoryPlacePokemonByForm([
        {
          pokemon: [
            mon(72, "Tentacool", "Lv. 5–35"),
            mon(129, "Magikarp", "Lv. 5–10"),
          ],
          way: "Surfing",
          waySlug: "surf",
        },
        {
          pokemon: [mon(129, "Magikarp", "Lv. 5–10")],
          way: "Old Rod",
          waySlug: "old-rod",
        },
      ]).map(({ name, ways }) => [name, ways]),
    ).toEqual([
      ["Tentacool", [{ levels: "Lv. 5–35", way: "Surfing" }]],
      [
        "Magikarp",
        [
          { levels: "Lv. 5–10", way: "Surfing" },
          { levels: "Lv. 5–10", way: "Old Rod" },
        ],
      ],
    ]);
  });
});
