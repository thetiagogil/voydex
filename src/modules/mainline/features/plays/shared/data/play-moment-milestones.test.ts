import { describe, expect, it } from "vitest";

import {
  buildMomentMilestones,
  getMomentMilestoneSubject,
  getMomentMilestoneTitle,
  type MomentMilestone,
  type MomentMilestoneRow,
  type MomentMilestoneSource,
} from "./play-moment-milestones";

const RUBY = 7;
const SAPPHIRE = 8;

const row = (overrides: Partial<MomentMilestoneRow>): MomentMilestoneRow => ({
  badge_refs: [],
  decision_options: [],
  location_name: null,
  milestone_id: 1,
  milestone_name: "Mt. Chimney",
  milestone_type_name: "Story",
  milestone_type_slug: "story",
  opponent_refs: [],
  selected_decision_option_id: null,
  ...overrides,
});

const source = (
  overrides: Partial<MomentMilestoneSource>,
): MomentMilestoneSource => ({
  formById: new Map([
    [150, { name: "Mewtwo", slug: "mewtwo" }],
    [255, { name: "Torchic", slug: "torchic" }],
    [400, { name: "Slugma", slug: "slugma" }],
  ]),
  gameId: RUBY,
  milestones: [],
  opponentGameIdById: new Map(),
  teamRows: [],
  typeSlugById: new Map([
    [10, "fire"],
    [14, "psychic"],
  ]),
  typeSlugsByFormId: new Map([[150, ["psychic"]]]),
  ...overrides,
});

const milestone = (overrides: Partial<MomentMilestone>): MomentMilestone => ({
  badgeName: null,
  choice: null,
  kind: "Story",
  name: "Mt. Chimney",
  opponents: [],
  place: null,
  typeSlug: "story",
  ...overrides,
});

describe("buildMomentMilestones", () => {
  it("keeps the Play's own version's opponents, never an ally", () => {
    const [[, built]] = buildMomentMilestones(
      source({
        milestones: [
          row({
            location_name: "Mt. Chimney",
            opponent_refs: [
              {
                name: "Archie",
                opponent_id: 4,
                opponent_role: "boss",
                sort_order: 4,
                sprite_slug: "archie",
              },
              {
                name: "Maxie",
                opponent_id: 2,
                opponent_role: "boss",
                primary_type_id: 10,
                sort_order: 2,
                sprite_slug: "maxie",
              },
              {
                name: "Steven",
                opponent_id: 5,
                opponent_role: "ally",
                sort_order: 1,
                sprite_slug: "steven",
              },
            ],
          }),
        ],
        opponentGameIdById: new Map([
          [2, RUBY],
          [4, SAPPHIRE],
        ]),
      }),
    );

    expect(built.place).toBe("Mt. Chimney");
    expect(built.opponents).toEqual([
      {
        name: "Maxie",
        pokemon: null,
        portraitUrl: expect.stringContaining("trainers/maxie.webp"),
        role: "boss",
        typeSlug: "fire",
      },
    ]);
  });

  it("pictures a Pokémon met alone by its art, not as a trainer", () => {
    const [[, built]] = buildMomentMilestones(
      source({
        milestones: [
          row({
            opponent_refs: [
              {
                name: "Mewtwo",
                opponent_id: 9,
                opponent_role: "boss",
                sort_order: 1,
              },
              {
                name: "Eusine",
                opponent_id: 10,
                opponent_role: "boss",
                sort_order: 2,
              },
            ],
          }),
        ],
        teamRows: [
          {
            form_id: 150,
            game_id: null,
            milestone_id: 1,
            opponent_id: 9,
            slot: 1,
          },
          {
            form_id: 400,
            game_id: null,
            milestone_id: 1,
            opponent_id: 10,
            slot: 1,
          },
          {
            form_id: 255,
            game_id: null,
            milestone_id: 1,
            opponent_id: 10,
            slot: 2,
          },
        ],
      }),
    );

    expect(built.opponents[0].pokemon).toEqual({
      imageUrl: expect.stringContaining("mewtwo.webp"),
      name: "Mewtwo",
      typeSlugs: ["psychic"],
    });
    /* A trainer with no portrait and a team of two stays a trainer. */
    expect(built.opponents[1].pokemon).toBeNull();
  });

  it("names the option the Play picked, with its Pokémon", () => {
    const [[, built]] = buildMomentMilestones(
      source({
        milestones: [
          row({
            decision_options: [
              { decision_option_id: 31, label: "Treecko" },
              {
                decision_option_id: 32,
                label: "Torchic",
                pokemon_form_id: 255,
              },
            ],
            selected_decision_option_id: 32,
          }),
        ],
      }),
    );

    expect(built.choice).toEqual({
      label: "Torchic",
      pokemon: {
        imageUrl: expect.stringContaining("torchic.webp"),
        name: "Torchic",
        typeSlugs: [],
      },
    });
  });
});

describe("getMomentMilestoneSubject", () => {
  const trainer = {
    name: "Giovanni",
    pokemon: null,
    portraitUrl: "/giovanni.webp",
    role: "boss",
    typeSlug: null,
  };

  it("shows the Pokémon you chose, else the last one you battled", () => {
    const torchic = {
      imageUrl: "/torchic.webp",
      name: "Torchic",
      typeSlugs: [],
    };

    expect(
      getMomentMilestoneSubject(
        milestone({ choice: { label: "Torchic", pokemon: torchic } }),
      ),
    ).toEqual({ kind: "pokemon", pokemon: torchic });
    expect(
      getMomentMilestoneSubject(
        milestone({
          opponents: [{ ...trainer, name: "Blue" }, trainer],
        }),
      ),
    ).toEqual({ kind: "trainer", opponent: trainer });
  });

  it("leaves a trainer with no portrait to the milestone's own mark", () => {
    expect(
      getMomentMilestoneSubject(
        milestone({ opponents: [{ ...trainer, portraitUrl: null }] }),
      ),
    ).toBeNull();
  });
});

describe("getMomentMilestoneTitle", () => {
  const opponent = (name: string, role: string) => ({
    name,
    pokemon: null,
    portraitUrl: null,
    role,
    typeSlug: null,
  });

  it.each([
    [
      milestone({ name: "Boulder Badge", typeSlug: "gym" }),
      "Earned the Boulder Badge",
    ],
    [
      milestone({ name: "Lana Trial", typeSlug: "trial" }),
      "Cleared the Lana Trial",
    ],
    [
      milestone({
        name: "Grand Trial Hala",
        opponents: [opponent("Hau", "rival"), opponent("Hala", "kahuna")],
        typeSlug: "grand-trial",
      }),
      "Beat Kahuna Hala",
    ],
    [
      milestone({
        name: "Pokémon League",
        opponents: [opponent("Blue", "rival"), opponent("Lance", "champion")],
        typeSlug: "champion",
      }),
      "Beat Champion Lance",
    ],
    [
      milestone({ name: "Stony Cliff Titan", typeSlug: "titan" }),
      "Beat the Stony Cliff Titan",
    ],
    [
      milestone({
        name: "Dark Crew",
        opponents: [opponent("Giacomo", "team-star-boss")],
        typeSlug: "team-star",
      }),
      "Beat Giacomo of the Dark Crew",
    ],
    [
      milestone({ name: "Noble Arcanine", typeSlug: "noble" }),
      "Quelled Noble Arcanine",
    ],
    [
      milestone({
        choice: { label: "Helix Fossil (Omanyte)", pokemon: null },
        name: "Fossil Choice",
        typeSlug: "decision",
      }),
      "Chose Helix Fossil",
    ],
    [
      milestone({ name: "Reach Rank X", typeSlug: "promotion-match" }),
      "Reached Rank X",
    ],
    [
      milestone({
        name: "Cerulean Cave",
        opponents: [
          {
            ...opponent("Mewtwo", "boss"),
            pokemon: { imageUrl: null, name: "Mewtwo", typeSlugs: [] },
          },
        ],
        typeSlug: "boss",
      }),
      "Faced Mewtwo",
    ],
  ])("says what you did: %#", (facts, title) => {
    expect(getMomentMilestoneTitle(facts)).toBe(title);
  });

  it("has no rule for a choice not made, a League without a Champion or a story beat", () => {
    expect(
      getMomentMilestoneTitle(
        milestone({ name: "Choose Starter", typeSlug: "decision" }),
      ),
    ).toBeNull();
    expect(
      getMomentMilestoneTitle(
        milestone({
          name: "Pokémon League",
          opponents: [opponent("Ghetsis", "boss")],
          typeSlug: "champion",
        }),
      ),
    ).toBeNull();
    expect(
      getMomentMilestoneTitle(
        milestone({ opponents: [opponent("Maxie", "boss")] }),
      ),
    ).toBeNull();
    expect(getMomentMilestoneTitle(null)).toBeNull();
  });
});
