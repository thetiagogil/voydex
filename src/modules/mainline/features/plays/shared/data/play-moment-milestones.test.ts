import { describe, expect, it } from "vitest";

import { appIcons } from "@/shared/components/labels/app-icon";

import {
  buildMomentMilestones,
  getMomentMilestoneSubject,
  getMomentMilestoneTitle,
  type MomentMilestone,
  type MomentMilestoneRow,
  type MomentMilestoneSource,
  type MomentOpponent,
  type MomentOpponentTeamRow,
  saysWords,
} from "./play-moment-milestones";

const RUBY = 7;
const SAPPHIRE = 8;

const row = (overrides: Partial<MomentMilestoneRow>): MomentMilestoneRow => ({
  badge_refs: [],
  decision_options: [],
  location_name: null,
  milestone_id: 1,
  milestone_name: "Mt. Chimney",
  milestone_slug: "mt-chimney",
  milestone_type_name: "Story",
  milestone_type_slug: "story",
  opponent_refs: [],
  selected_decision_option_id: null,
  ...overrides,
});

const source = (
  overrides: Partial<MomentMilestoneSource>,
): MomentMilestoneSource => ({
  chosenOptionSlugByMilestoneId: new Map(),
  formById: new Map([
    [150, { name: "Mewtwo", slug: "mewtwo" }],
    [255, { name: "Torchic", slug: "torchic" }],
    [400, { name: "Slugma", slug: "slugma" }],
    [487, { name: "Giratina", slug: "giratina" }],
    [488, { name: "Giratina (Origin)", slug: "giratina-origin" }],
    [778, { name: "Mimikyu", slug: "mimikyu" }],
    [93, { name: "Haunter", slug: "haunter" }],
    [898, { name: "Calyrex (Ice Rider)", slug: "calyrex-ice-rider" }],
    [899, { name: "Calyrex (Shadow Rider)", slug: "calyrex-shadow-rider" }],
    [121, { name: "Mega Starmie", slug: "mega-starmie" }],
    [120, { name: "Starmie", slug: "starmie" }],
    [483, { name: "Dialga (Origin Forme)", slug: "dialga-origin" }],
    [484, { name: "Palkia (Origin Forme)", slug: "palkia-origin" }],
  ]),
  gameId: RUBY,
  historyTitleByMilestoneId: new Map(),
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

const teamRow = (
  overrides: Partial<MomentOpponentTeamRow>,
): MomentOpponentTeamRow => ({
  ally_opponent_id: null,
  decision_milestone_id: null,
  decision_option_slug: null,
  form_id: 150,
  game_id: null,
  battle_id: 9,
  slot: 1,
  ...overrides,
});

const lone = (name: string, role = "boss", opponentId = 9) => ({
  name,
  battle_id: opponentId,
  opponent_id: opponentId,
  opponent_role: role,
  sort_order: opponentId,
});

const milestone = (overrides: Partial<MomentMilestone>): MomentMilestone => ({
  badgeName: null,
  choice: null,
  historyTitle: null,
  kind: "Story",
  name: "Mt. Chimney",
  opponents: [],
  place: null,
  slug: "mt-chimney",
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
                battle_id: 4,
                opponent_id: 4,
                opponent_role: "boss",
                sort_order: 4,
                sprite_slug: "archie",
              },
              {
                name: "Maxie",
                battle_id: 2,
                opponent_id: 2,
                opponent_role: "boss",
                primary_type_id: 10,
                sort_order: 2,
                sprite_slug: "maxie",
              },
              {
                name: "Steven",
                battle_id: 5,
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
                battle_id: 9,
                opponent_id: 9,
                opponent_role: "boss",
                sort_order: 1,
              },
              {
                name: "Eusine",
                battle_id: 10,
                opponent_id: 10,
                opponent_role: "boss",
                sort_order: 2,
              },
            ],
          }),
        ],
        teamRows: [
          teamRow({ form_id: 150 }),
          teamRow({ form_id: 400, battle_id: 10 }),
          teamRow({ form_id: 255, battle_id: 10, slot: 2 }),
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

  it("knows a legend in two forms, a totem with helpers and a rogue Mega with your ally", () => {
    const [[, built]] = buildMomentMilestones(
      source({
        milestones: [
          row({
            opponent_refs: [
              lone("Giratina", "boss", 9),
              lone("Totem Mimikyu", "totem", 10),
              lone("Rogue Mega Starmie", "boss", 11),
            ],
          }),
        ],
        teamRows: [
          teamRow({ form_id: 488, slot: 1 }),
          teamRow({ form_id: 487, slot: 2 }),
          teamRow({ form_id: 778, battle_id: 10, slot: 1 }),
          teamRow({ form_id: 93, battle_id: 10, slot: 2 }),
          teamRow({ form_id: 121, battle_id: 11 }),
          /* Your ally's Starmie is not the rogue Mega's own team. */
          teamRow({ ally_opponent_id: 40, form_id: 120, battle_id: 11 }),
          teamRow({
            ally_opponent_id: 40,
            form_id: 400,
            battle_id: 11,
            slot: 2,
          }),
        ],
      }),
    );

    expect(built.opponents.map((opponent) => opponent.pokemon)).toEqual([
      /* Its plain form, though it opens in the other. */
      expect.objectContaining({
        imageUrl: expect.stringContaining("/giratina.webp"),
      }),
      expect.objectContaining({
        imageUrl: expect.stringContaining("/mimikyu.webp"),
        name: "Totem Mimikyu",
      }),
      expect.objectContaining({
        imageUrl: expect.stringContaining("/mega-starmie.webp"),
      }),
    ]);
  });

  it("follows the choice a team depends on, and shows no picture without it", () => {
    const calyrex = {
      milestones: [row({ opponent_refs: [lone("Calyrex")] })],
      teamRows: [
        teamRow({
          decision_milestone_id: 3,
          decision_option_slug: "glastrier",
          form_id: 898,
        }),
        teamRow({
          decision_milestone_id: 3,
          decision_option_slug: "spectrier",
          form_id: 899,
        }),
      ],
    };
    const [[, unsure]] = buildMomentMilestones(source(calyrex));
    const [[, sure]] = buildMomentMilestones(
      source({
        ...calyrex,
        chosenOptionSlugByMilestoneId: new Map([[3, "spectrier"]]),
      }),
    );

    expect(unsure.opponents[0].pokemon).toEqual({
      imageUrl: null,
      name: "Calyrex",
      typeSlugs: [],
    });
    expect(getMomentMilestoneTitle(unsure)).toBeNull();
    expect(sure.opponents[0].pokemon?.imageUrl).toContain(
      "calyrex-shadow-rider.webp",
    );
  });

  it("names the one of a pair you met, and drops who another choice meets", () => {
    const [[, built]] = buildMomentMilestones(
      source({
        chosenOptionSlugByMilestoneId: new Map([[3, "adaman"]]),
        milestones: [
          row({
            opponent_refs: [
              lone("Origin Dialga / Origin Palkia", "boss", 9),
              lone("Irida's partner", "boss", 10),
            ],
          }),
        ],
        teamRows: [
          teamRow({
            decision_milestone_id: 3,
            decision_option_slug: "adaman",
            form_id: 484,
          }),
          teamRow({
            decision_milestone_id: 3,
            decision_option_slug: "irida",
            form_id: 483,
          }),
          teamRow({
            decision_milestone_id: 3,
            decision_option_slug: "irida",
            form_id: 400,
            battle_id: 10,
          }),
        ],
      }),
    );

    expect(built.opponents.map((opponent) => opponent.name)).toEqual([
      "Origin Dialga / Origin Palkia",
    ]);
    expect(getMomentMilestoneTitle(built)).toBe("Faced Origin Palkia");
  });

  it("leaves out the options you passed over, once you chose", () => {
    const latis = {
      decision_options: [
        { decision_option_id: 31, label: "Latias" },
        { decision_option_id: 32, label: "Latios" },
      ],
      milestone_type_slug: "decision",
      opponent_refs: [lone("Latias", "boss", 9), lone("Latios", "boss", 10)],
    };
    const [[, chosen]] = buildMomentMilestones(
      source({
        milestones: [row({ ...latis, selected_decision_option_id: 31 })],
      }),
    );
    const [[, open]] = buildMomentMilestones(
      source({ milestones: [row(latis)] }),
    );

    expect(chosen.opponents.map((opponent) => opponent.name)).toEqual([
      "Latias",
    ]);
    expect(open.opponents).toHaveLength(2);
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
  const met = (name: string) => ({
    ...trainer,
    name,
    pokemon: { imageUrl: `/${name}.webp`, name, typeSlugs: [] },
    portraitUrl: null,
  });

  it("keeps a choice's own mark, not the Pokémon you chose", () => {
    const torchic = {
      imageUrl: "/torchic.webp",
      name: "Torchic",
      typeSlugs: [],
    };
    const chooseStarter = {
      name: "Choose Starter",
      opponents: [],
      slug: "choose-starter",
      typeSlug: "decision",
    };
    const undecided = getMomentMilestoneSubject(milestone(chooseStarter));

    expect(undecided).toEqual({
      icon: appIcons.places.partner,
      kind: "place",
    });
    expect(
      getMomentMilestoneSubject(
        milestone({
          ...chooseStarter,
          choice: { label: "Torchic", pokemon: torchic },
        }),
      ),
    ).toEqual(undecided);
  });

  it("shows the place a milestone is about, not who you battled there", () => {
    expect(
      getMomentMilestoneSubject(
        milestone({
          name: "Pokémon Tower",
          opponents: [met("Marowak")],
          slug: "pokemon-tower",
        }),
      ),
    ).toEqual({ icon: appIcons.places.haunted, kind: "place" });
    expect(
      getMomentMilestoneSubject(
        milestone({ opponents: [{ ...trainer, name: "Blue" }, trainer] }),
      ),
    ).toEqual({ icon: appIcons.places.volcano, kind: "place" });
  });

  it("leaves the League to its trophy, not the Champion you beat there", () => {
    expect(
      getMomentMilestoneSubject(
        milestone({
          name: "Pokémon League",
          opponents: [
            { ...trainer, name: "Diantha", role: "champion" },
            { ...trainer, name: "AZ" },
          ],
          slug: "pokemon-league",
          typeSlug: "champion",
        }),
      ),
    ).toBeNull();
  });

  it("shows whoever the milestone is named for, if it has a picture", () => {
    const ogerpon = met("Ogerpon");
    const red = { ...trainer, name: "Red" };
    const lilligant = met("Hisuian Lilligant");

    expect(
      getMomentMilestoneSubject(
        milestone({
          name: "Ogerpon",
          opponents: [ogerpon, { ...trainer, name: "Carmine" }],
        }),
      ),
    ).toEqual({ kind: "pokemon", pokemon: ogerpon.pokemon });
    expect(
      getMomentMilestoneSubject(milestone({ name: "Red", opponents: [red] })),
    ).toEqual({ kind: "trainer", opponent: red });
    expect(
      getMomentMilestoneSubject(
        milestone({ name: "Lady Lilligant", opponents: [lilligant] }),
      ),
    ).toEqual({ kind: "pokemon", pokemon: lilligant.pokemon });
    /* The Kimono Girls have no portrait, so their stage shows. */
    expect(
      getMomentMilestoneSubject(
        milestone({
          name: "Kimono Girls",
          opponents: [
            { ...trainer, name: "Kimono Girls", portraitUrl: null },
            { ...trainer, name: "Carmine" },
          ],
          slug: "kimono-girls",
        }),
      ),
    ).toEqual({ icon: appIcons.places.stage, kind: "place" });
  });

  it("shows a choice's own mark until you record what you chose", () => {
    expect(
      getMomentMilestoneSubject(
        milestone({
          name: "Choose Fossil",
          opponents: [trainer],
          slug: "choose-fossil",
          typeSlug: "decision",
        }),
      ),
    ).toEqual({ icon: appIcons.places.fossil, kind: "place" });
  });

  it("leaves a milestone with no mark of its own to its type's icon", () => {
    expect(
      getMomentMilestoneSubject(
        milestone({ opponents: [trainer], slug: "unlisted" }),
      ),
    ).toBeNull();
  });
});

describe("getMomentMilestoneTitle", () => {
  const opponent = (name: string, role: string): MomentOpponent => ({
    name,
    pokemon: null,
    portraitUrl: null,
    role,
    typeSlug: null,
  });
  /* A Pokémon you meet alone, with its picture. */
  const met = (name: string): MomentOpponent => ({
    ...opponent(name, "boss"),
    pokemon: { imageUrl: `/${name}.webp`, name, typeSlugs: [] },
  });

  it.each([
    [
      milestone({ name: "Boulder Badge", typeSlug: "gym" }),
      "Earned the Boulder Badge",
    ],
    [
      milestone({ name: "Lana's Trial", typeSlug: "trial" }),
      "Cleared Lana's Trial",
    ],
    [
      milestone({ name: "Vast Poni Canyon Trial", typeSlug: "trial" }),
      "Cleared the Vast Poni Canyon Trial",
    ],
    [
      milestone({
        name: "Hala's Grand Trial",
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
      milestone({ name: "Lord Arcanine", typeSlug: "noble" }),
      "Quelled Lord Arcanine",
    ],
    [
      milestone({
        choice: { label: "Helix Fossil (Omanyte)", pokemon: null },
        name: "Choose Fossil",
        typeSlug: "decision",
      }),
      "Chose the Helix Fossil",
    ],
    [
      milestone({
        choice: { label: "Adaman", pokemon: null },
        name: "Choose Clan Leader",
        typeSlug: "decision",
      }),
      "Chose Adaman",
    ],
    [
      milestone({ name: "Reach Rank X", typeSlug: "promotion-match" }),
      "Reached Rank X",
    ],
    [
      milestone({
        name: "Mewtwo",
        opponents: [met("Mewtwo")],
        typeSlug: "legendary",
      }),
      "Faced Mewtwo",
    ],
    /* The one a legendary's milestone holds in this Play, whoever is by it. */
    [
      milestone({
        name: "Zekrom or Reshiram",
        opponents: [opponent("N", "boss"), met("Zekrom")],
        typeSlug: "legendary",
      }),
      "Faced Zekrom",
    ],
    /* The one a showdown is named for, with a trainer before it. */
    [
      milestone({
        name: "Ogerpon",
        opponents: [opponent("Kieran", "rival"), met("Ogerpon")],
        typeSlug: "boss",
      }),
      "Faced Ogerpon",
    ],
    /* A place that holds one fight says who it was. */
    [
      milestone({
        name: "Cave of Origin",
        opponents: [met("Groudon")],
        typeSlug: "boss",
      }),
      "Faced Groudon",
    ],
    [
      milestone({
        name: "Rogue Mega Mawile",
        opponents: [opponent("Philippe", "boss"), met("Rogue Mega Mawile")],
        typeSlug: "boss",
      }),
      "Calmed Rogue Mega Mawile",
    ],
    [
      milestone({
        name: "Red",
        opponents: [opponent("Red", "boss")],
        typeSlug: "boss",
      }),
      "Beat Red",
    ],
    [
      milestone({
        name: "Commander Kamado",
        opponents: [
          opponent("Beni", "boss"),
          opponent("Commander Kamado", "boss"),
          met("Dialga"),
        ],
        typeSlug: "boss",
      }),
      "Beat Commander Kamado",
    ],
    [
      milestone({
        name: "Champion Alder",
        opponents: [opponent("Alder", "champion")],
        typeSlug: "champion",
      }),
      "Beat Champion Alder",
    ],
    /* The line the game data writes by hand comes before a rule. */
    [
      milestone({
        historyTitle: "Became Alola's first Champion",
        name: "Pokémon League",
        opponents: [opponent("Professor Kukui", "champion")],
        typeSlug: "champion",
      }),
      "Became Alola's first Champion",
    ],
    [
      milestone({
        historyTitle: "Beat Giovanni at Silph Co.",
        name: "Silph Co.",
        opponents: [opponent("Giovanni", "boss")],
      }),
      "Beat Giovanni at Silph Co.",
    ],
    /* What you chose comes before both. */
    [
      milestone({
        choice: { label: "Latias", pokemon: null },
        historyTitle: "Met the roaming Pokémon",
        name: "Roaming Latias or Latios",
        typeSlug: "decision",
      }),
      "Chose Latias",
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
    /* Two it could be (the steed and Calyrex), or one with no picture. */
    expect(
      getMomentMilestoneTitle(
        milestone({
          name: "Ultra Necrozma",
          opponents: [met("Necrozma"), met("Ultra Necrozma")],
          typeSlug: "boss",
        }),
      ),
    ).toBeNull();
    expect(
      getMomentMilestoneTitle(
        milestone({
          name: "Calyrex",
          opponents: [
            {
              ...met("Calyrex"),
              pokemon: { imageUrl: null, name: "Calyrex", typeSlugs: [] },
            },
          ],
          typeSlug: "boss",
        }),
      ),
    ).toBeNull();
    /* A set of legends is no one fight. */
    expect(
      getMomentMilestoneTitle(
        milestone({
          name: "Ramanas Park",
          opponents: [met("Regirock"), met("Regice")],
          typeSlug: "legendary",
        }),
      ),
    ).toBeNull();
    expect(getMomentMilestoneTitle(null)).toBeNull();
  });
});

describe("saysWords", () => {
  it("matches whole words only, whatever the case", () => {
    expect(saysWords("Earned the Boulder Badge", "boulder badge")).toBe(true);
    expect(saysWords("N's Castle", "N")).toBe(true);
    expect(saysWords("Dragonspiral Tower", "N")).toBe(false);
    expect(saysWords("Beat Champion Blue", "Blue")).toBe(true);
    expect(saysWords("Anything", null)).toBe(false);
  });
});
