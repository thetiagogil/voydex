import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import { toBattleGame } from "@/modules/reference/features/battle-estimate/domain/battle-game";
import type { BattleSide } from "@/modules/reference/features/battle-estimate/types";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import type { Type } from "@/modules/reference/types";

import {
  getOwnStoryBattles,
  buildPlayStoryMatchups,
  buildStoryLevelCap,
  buildStoryMatchupsModel,
  groupStoryBattlesByMilestone,
  type StoryMatchupBattle,
  type StoryMatchupMilestone,
  type StoryMatchupsRows,
  type StoryOpponentPartyRow,
} from "./story-matchups-model";
import { createStoryEstimate } from "./story-battle-estimate";

const type = (id: number, slug: string) =>
  ({ id, name: slug[0].toUpperCase() + slug.slice(1), slug }) as Type;

/* Most battles here read no mechanic, so their game is left unknown. */
const noMechanics = resolveGameMechanics({
  gameId: null,
  generationId: null,
  versionGroupId: null,
});

const types = [
  type(5, "grass"),
  type(10, "fire"),
  type(11, "water"),
  type(13, "rock"),
];

const milestone = (
  id: number,
  opponents: {
    /* Its own battle id; by default the milestone's and opponent's together. */
    battleId?: number;
    gameId?: number;
    id: number;
    name: string;
    notes?: string;
    playerSide?: string;
    role: string;
    spriteSlug?: string;
    teamSizeLimit?: number;
    typeId: number;
  }[],
  overrides: Partial<StoryMatchupMilestone> = {},
): StoryMatchupMilestone => ({
  badge_refs: [{ type_id: opponents[0]?.typeId ?? 0 }],
  category_id: 1,
  category_name: "Main Story",
  completed_at: null,
  description: null,
  is_completed: false,
  is_required_for_completion: true,
  milestone_id: id,
  milestone_name: `Milestone ${id}`,
  opponent_refs: opponents.map((opponent) => ({
    battle_id: opponent.battleId ?? id * 1000 + opponent.id,
    name: opponent.name,
    notes: opponent.notes ?? null,
    opponent_id: opponent.id,
    opponent_role: opponent.role,
    player_side: opponent.playerSide ?? "own-team",
    primary_type_id: opponent.typeId,
    secondary_type_id: null,
    sprite_slug: opponent.spriteSlug ?? null,
    team_size_limit: opponent.teamSizeLimit ?? null,
  })),
  sort_order: id,
  ...overrides,
});

const grassMember = {
  level: 20,
  moves: [],
  play_pokemon_id: "p1",
  primaryType: types[0],
  secondaryType: null,
} as unknown as MainlinePlayTeamMember;

describe("buildStoryMatchupsModel", () => {
  const model = buildStoryMatchupsModel({
    chosenChoiceKeys: new Set(),
    generationOrder: 8,
    mechanics: noMechanics,
    members: [grassMember],
    opponentGameIdById: new Map([
      [1, null],
      [2, null],
      [3, 2],
      [4, 1],
    ]),
    orderedMilestones: [
      milestone(1, [{ id: 1, name: "Milo", role: "gym-leader", typeId: 5 }], {
        completed_at: "2025-04-24T10:00:00Z",
        is_completed: true,
      }),
      milestone(2, [{ id: 2, name: "Kabu", role: "gym-leader", typeId: 10 }]),
      milestone(3, [
        { id: 3, name: "Bea", role: "gym-leader", typeId: 13 },
        { id: 4, name: "Allister", role: "gym-leader", typeId: 13 },
      ]),
      milestone(9, [{ id: 9, name: "Hop", role: "rival", typeId: 11 }]),
    ],
    partyRows: [],
    playGameId: 1,
    snapshotsByMilestoneId: new Map(),
    types,
  });
  const battles = model.chapters.flatMap((chapter) => chapter.battles);

  it("lists Story battles, rivals included, with the other version's leader left out", () => {
    expect(battles.map((battle) => [battle.name, battle.kind])).toEqual([
      ["Milo", "Gym Leader"],
      ["Kabu", "Gym Leader"],
      ["Allister", "Gym Leader"],
      ["Hop", "Rival"],
    ]);
  });

  it("keys a chapter so it can name its heading by id", () => {
    expect(model.chapters.map((chapter) => chapter.key)).toEqual([
      "main-story-0",
    ]);
  });

  it("marks the first battle still ahead as next and counts wins", () => {
    expect(battles.map((battle) => battle.state)).toEqual([
      "won",
      "next",
      "ahead",
      "ahead",
    ]);
    expect(model).toMatchObject({
      battleCount: 4,
      defaultBattleId: "2/2002",
      wonCount: 1,
    });
    expect(battles[0]?.badgeType).toBe("grass");
  });

  it("reads each Pokémon's weakness to the opponent's specialty", () => {
    expect(battles[1]?.members[0]?.weakTo.map((item) => item.slug)).toEqual([
      "fire",
    ]);
    expect(battles[2]?.members[0]?.weakTo).toEqual([]);
  });
});

describe("buildStoryMatchupsModel with several battles at one story point", () => {
  let battles: StoryMatchupBattle[] = [];

  beforeAll(() => {
    vi.stubEnv("NEXT_PUBLIC_ASSETS_URL", "https://assets.test");
    battles = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(
          5,
          [
            {
              id: 9,
              name: "Blue",
              notes: "Cerulean City",
              role: "rival",
              spriteSlug: "blue",
              typeId: 11,
            },
            { id: 2, name: "Misty", role: "gym-leader", typeId: 11 },
          ],
          {
            description: "Defeat Misty at Cerulean Gym.",
            is_completed: true,
            milestone_name: "Cascade Badge",
          },
        ),
      ],
      partyRows: [],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);
  });

  afterAll(() => {
    vi.unstubAllEnvs();
  });

  it("lists each opponent as its own battle under the story point", () => {
    expect(
      battles.map((battle) => [battle.id, battle.name, battle.milestoneName]),
    ).toEqual([
      ["5/5009", "Blue", "Cascade Badge"],
      ["5/5002", "Misty", "Cascade Badge"],
    ]);
  });

  it("says where each battle happens", () => {
    expect(battles.map((battle) => battle.where)).toEqual([
      "Cerulean City",
      "Defeat Misty at Cerulean Gym.",
    ]);
  });

  it("gives the badge to the Gym Leader's battle only", () => {
    expect(battles.map((battle) => battle.badgeType)).toEqual([null, "water"]);
  });

  it("shows a trainer's portrait only where Voydex has one", () => {
    expect(battles.map((battle) => battle.portraitUrl)).toEqual([
      "https://assets.test/trainers/blue.webp",
      null,
    ]);
  });
});

describe("buildStoryMatchupsModel in Alola", () => {
  it("gives a trial's Z-Crystal to the kahuna's battle, not the rival's", () => {
    const battles = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 7,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(
          4,
          [
            { id: 9, name: "Hau", role: "rival", typeId: 11 },
            { id: 3, name: "Hala", role: "kahuna", typeId: 13 },
          ],
          { is_completed: true, milestone_name: "Hala's Grand Trial" },
        ),
      ],
      partyRows: [],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

    expect(battles.map((battle) => battle.badgeType)).toEqual([null, "water"]);
  });
});

describe("buildStoryMatchupsModel with one opponent fought twice", () => {
  const hopRow = (battleId: number, name: string, level: number) =>
    ({
      abilities: [],
      ally: null,
      baseStats: null,
      boss: null,
      speciesName: name,
      battleFormMechanic: null,
      battleId,
      choiceKey: null,
      choiceLabel: null,
      dynamaxes: false,
      formSlug: name.toLowerCase(),
      gameId: null,
      heldItem: null,
      legendary: null,
      level,
      moves: [],
      name,
      primaryTypeId: 11,
      secondaryTypeId: null,
      slot: 1,
      teraType: null,
      variantKey: null,
      variantLabel: null,
    }) satisfies StoryOpponentPartyRow;

  it("keeps each battle's own team when one rival is fought twice on the way", () => {
    const battles = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 8,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(3, [
          { battleId: 31, id: 9, name: "Hop", role: "rival", typeId: 11 },
          { battleId: 32, id: 9, name: "Hop", role: "rival", typeId: 11 },
        ]),
      ],
      partyRows: [hopRow(31, "Wooloo", 3), hopRow(32, "Rookidee", 6)],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

    expect(
      battles.map((battle) => [
        battle.id,
        battle.battleId,
        battle.party?.pokemon.map((pokemon) => pokemon.name),
      ]),
    ).toEqual([
      ["3/31", 31, ["Wooloo"]],
      ["3/32", 32, ["Rookidee"]],
    ]);
  });
});

describe("buildStoryMatchupsModel with opponent teams", () => {
  const partyRow = (
    opponentId: number,
    slot: number,
    name: string,
    level: number,
    primaryTypeId: number,
    choice: { slug: string; label: string } | null = null,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: choice ? `10001/${choice.slug}` : null,
    choiceLabel: choice?.label ?? null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: name.toLowerCase(),
    gameId: null,
    legendary: null,
    level,
    /* Each of these opponents has one battle, numbered like them. */
    battleId: opponentId * 1000 + opponentId,
    name,
    primaryTypeId,
    secondaryTypeId: null,
    slot,
    variantKey: null,
    variantLabel: choice?.label ?? null,
  });
  const build = (chosen: string[], mistySide = "own-team") =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(chosen),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(
          1,
          [{ id: 1, name: "Brock", role: "gym-leader", typeId: 13 }],
          {
            is_completed: true,
          },
        ),
        milestone(2, [
          {
            id: 2,
            name: "Misty",
            playerSide: mistySide,
            role: "gym-leader",
            typeId: 11,
          },
        ]),
        milestone(3, [{ id: 3, name: "Blue", role: "champion", typeId: 11 }]),
        milestone(4, [
          { id: 4, name: "Lance", role: "elite-four", typeId: 11 },
        ]),
      ],
      partyRows: [
        partyRow(1, 1, "Geodude", 12, 13),
        partyRow(1, 2, "Onix", 14, 13),
        {
          ...partyRow(2, 2, "Starmie", 21, 11),
          moves: [
            {
              accuracy: 100,
              damageClass: "special",
              id: 1001,
              power: 65,
              priority: 0,
              name: "Bubble Beam",
              slug: "bubble-beam",
              typeId: 11,
              zMoveName: null,
            },
            {
              accuracy: 100,
              damageClass: "physical",
              id: 1002,
              power: 65,
              priority: 0,
              name: "Seismic Toss",
              slug: "seismic-toss",
              typeId: 7,
              zMoveName: null,
            },
            {
              accuracy: 100,
              damageClass: "status",
              id: 1003,
              power: null,
              priority: 0,
              name: "Harden",
              slug: "harden",
              typeId: 1,
              zMoveName: null,
            },
          ],
        },
        partyRow(2, 1, "Staryu", 18, 11),
        partyRow(3, 1, "Venusaur", 65, 5, {
          slug: "charmander",
          label: "Charmander",
        }),
        partyRow(3, 1, "Charizard", 65, 10, {
          slug: "squirtle",
          label: "Squirtle",
        }),
        partyRow(3, 1, "Blastoise", 65, 11, {
          slug: "bulbasaur",
          label: "Bulbasaur",
        }),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

  it("reads nothing where you don't battle with your team", () => {
    const misty = build([], "lent-pokemon")[1];

    expect(misty).toMatchObject({
      playerSide: "lent-pokemon",
      reading: null,
    });
    expect(misty?.party?.pokemon.length).toBe(2);
    expect(build([])[1]?.playerSide).toBe("own-team");
  });

  it("reads a battle ahead against their team, in slot order", () => {
    const misty = build([])[1];

    expect(misty?.party?.pokemon.map((pokemon) => pokemon.name)).toEqual([
      "Staryu",
      "Starmie",
    ]);
    expect(misty?.party?.pokemon[1]?.moves).toEqual([
      expect.objectContaining({ damaging: true, name: "Bubble Beam" }),
      /* Set damage hits for no type effectiveness. */
      expect.objectContaining({ damaging: false, name: "Seismic Toss" }),
      expect.objectContaining({ damaging: false, name: "Harden" }),
    ]);
    expect(misty?.party?.pokemon[1]?.moves[0]?.type?.id).toBe(11);
    expect(misty?.partyLevels).toBe("Lv. 18–21");
    expect(misty?.reading?.state).toBeDefined();
    expect(misty?.members[0]?.weakTo).toEqual([]);
  });

  it("keeps a won battle's team but reads nothing", () => {
    const brock = build([])[0];

    expect(brock?.party?.pokemon).toHaveLength(2);
    expect(brock?.reading).toBeNull();
  });

  it("picks the team for the Play's recorded choice", () => {
    const blue = build(["10001/squirtle"])[2];

    expect(blue?.party).toMatchObject({
      note: null,
      pokemon: [{ name: "Charizard" }],
    });
    expect(blue?.versions).toEqual([]);
    expect(blue?.versionsNote).toBeNull();
    expect(blue?.members[0]?.weakTo.map((type) => type.slug)).toEqual(["fire"]);
  });

  it("reads every team they could bring while the choice isn't recorded, the first one first", () => {
    const blue = build([])[2];

    expect(blue?.party).toMatchObject({
      note: null,
      pokemon: [{ name: "Venusaur" }],
    });
    expect(blue?.versionsNote).toBe(
      "It depends on a choice this Play hasn't recorded. Pick what you chose to see the team you'd face.",
    );
    expect(blue?.versions.map((version) => version.label)).toEqual([
      "Charmander",
      "Squirtle",
      "Bulbasaur",
    ]);
    expect(blue?.versions[1]?.party?.pokemon[0]?.name).toBe("Charizard");
    expect(blue?.versions[1]?.reading?.state).toBeDefined();
    expect(
      blue?.versions[1]?.members[0]?.weakTo.map((type) => type.slug),
    ).toEqual(["fire"]);
  });

  it("keeps the specialty reading where Voydex has no team", () => {
    const lance = build([])[3];

    expect(lance).toMatchObject({
      party: null,
      partyLevels: null,
      reading: null,
    });
    expect(lance?.members[0]).toMatchObject({ bestHit: null, role: null });
  });
});

describe("buildStoryMatchupsModel with a battle only one choice leads to", () => {
  /* The roaming beast your starter picks: Raikou after Squirtle, Entei after Bulbasaur. */
  const beastRow = (
    opponentId: number,
    name: string,
    choice: { slug: string; label: string },
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: `10001/${choice.slug}`,
    choiceLabel: choice.label,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: name.toLowerCase(),
    gameId: null,
    legendary: "Legendary",
    level: 50,
    battleId: 7 * 1000 + opponentId,
    name,
    primaryTypeId: 10,
    secondaryTypeId: null,
    slot: 1,
    variantKey: null,
    variantLabel: choice.label,
  });
  const build = (chosen: string[]) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(chosen),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(7, [
          { id: 71, name: "Raikou", role: "boss", typeId: 10 },
          { id: 72, name: "Entei", role: "boss", typeId: 10 },
        ]),
      ],
      partyRows: [
        beastRow(71, "Raikou", { slug: "squirtle", label: "Squirtle" }),
        beastRow(72, "Entei", { slug: "bulbasaur", label: "Bulbasaur" }),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

  it("shows only the battle the Play's recorded choice leads to", () => {
    const battles = build(["10001/squirtle"]);

    expect(battles.map((battle) => battle.name)).toEqual(["Raikou"]);
    expect(battles[0]?.party?.note).toBeNull();
  });

  it("leaves both out when the Play chose a third option", () => {
    expect(build(["10001/charmander"])).toEqual([]);
  });

  it("never reads a team a recorded choice has ruled out", () => {
    const battle = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(["10001/charmander"]),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(8, [{ id: 81, name: "Rival", role: "rival", typeId: 10 }]),
      ],
      partyRows: [
        {
          ...beastRow(81, "Raikou", { slug: "squirtle", label: "Squirtle" }),
          battleId: 8 * 1000 + 81,
        },
        {
          ...beastRow(81, "Entei", { slug: "fossil", label: "Dome Fossil" }),
          choiceKey: "10002/dome",
          battleId: 8 * 1000 + 81,
        },
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0];

    expect(battle?.party?.pokemon[0]?.name).toBe("Entei");
  });

  it("folds them into one battle with a team to pick while the choice isn't recorded", () => {
    const battles = build([]);

    expect(battles.map((battle) => battle.name)).toEqual(["Raikou or Entei"]);
    expect(battles[0]?.party?.note).toBeNull();
    expect(battles[0]?.versions.map((version) => version.label)).toEqual([
      "Squirtle",
      "Bulbasaur",
    ]);
    expect(
      battles[0]?.versions.map((version) => version.party?.pokemon[0]?.name),
    ).toEqual(["Raikou", "Entei"]);
    expect(battles[0]?.versionsNote).toBe(
      "It depends on a choice this Play hasn't recorded. Pick what you chose to see who you'd face.",
    );
  });

  it("says which choice a lone battle needs while the choice isn't recorded", () => {
    const battle = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(7, [{ id: 71, name: "Raikou", role: "boss", typeId: 10 }]),
      ],
      partyRows: [
        beastRow(71, "Raikou", { slug: "squirtle", label: "Squirtle" }),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0];

    expect(battle?.name).toBe("Raikou");
    expect(battle?.versions).toEqual([]);
    expect(battle?.party?.note).toBe(
      "You meet it only if you chose Squirtle, and this Play hasn't recorded that choice.",
    );
  });

  it("names three either-or battles in one row, counts them as one and drops a note only one has", () => {
    const model = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        {
          ...milestone(7, [
            {
              id: 71,
              name: "Articuno",
              notes: "If you chose Chespin.",
              role: "rival",
              typeId: 10,
            },
            {
              id: 72,
              name: "Zapdos",
              notes: "If you chose Fennekin.",
              role: "rival",
              typeId: 10,
            },
            { id: 73, name: "Moltres", role: "rival", typeId: 10 },
          ]),
          is_required_for_completion: true,
        },
      ],
      partyRows: [
        beastRow(71, "Articuno", { slug: "a", label: "Chespin" }),
        beastRow(72, "Zapdos", { slug: "b", label: "Fennekin" }),
        beastRow(73, "Moltres", { slug: "c", label: "Froakie" }),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    });

    expect(model.battleCount).toBe(1);
    expect(model.chapters[0]?.battles[0]?.name).toBe(
      "Articuno, Zapdos or Moltres",
    );
    /* One option's own note would be wrong for the others. */
    expect(model.chapters[0]?.battles[0]?.where).toBeNull();
  });
});

describe("buildStoryMatchupsModel with a team that follows a choice and a variant", () => {
  /* The rival's last battle: a team per starter, and per rival you can have. */
  const rivalRow = (
    starter: { slug: string; label: string },
    rival: { slug: string; label: string },
    name: string,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: `10001/${starter.slug}`,
    choiceLabel: starter.label,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: name.toLowerCase(),
    gameId: null,
    legendary: null,
    level: 60,
    battleId: 9 * 1000 + 91,
    name,
    primaryTypeId: 10,
    secondaryTypeId: null,
    slot: 1,
    variantKey: rival.slug,
    variantLabel: rival.label,
  });
  const chikorita = { slug: "chikorita", label: "Chikorita" };
  const tepig = { slug: "tepig", label: "Tepig" };
  const taunie = { slug: "taunie", label: "Rival is Taunie" };
  const urbain = { slug: "urbain", label: "Rival is Urbain" };
  const build = (chosen: string[]) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(chosen),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(9, [{ id: 91, name: "Rival", role: "rival", typeId: 10 }]),
      ],
      partyRows: [
        rivalRow(chikorita, taunie, "Emboar"),
        rivalRow(chikorita, urbain, "Feraligatr"),
        rivalRow(tepig, taunie, "Feraligatr"),
        rivalRow(tepig, urbain, "Meganium"),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0];

  it("narrows by the recorded choice and asks only for the variant", () => {
    const battle = build(["10001/tepig"]);

    expect(battle?.versions.map((version) => version.label)).toEqual([
      "Rival is Taunie",
      "Rival is Urbain",
    ]);
    expect(
      battle?.versions.map((version) => version.party?.pokemon[0]?.name),
    ).toEqual(["Feraligatr", "Meganium"]);
    expect(battle?.party?.pokemon[0]?.name).toBe("Feraligatr");
    expect(battle?.versionsNote).toBe(
      "It depends on something Voydex doesn't record. Pick how it went to see the team you'd face.",
    );
  });

  it("offers every team, named by both, while the choice isn't recorded", () => {
    const battle = build([]);

    expect(battle?.versions.map((version) => version.label)).toEqual([
      "Rival is Taunie, you chose Chikorita",
      "Rival is Urbain, you chose Chikorita",
      "Rival is Taunie, you chose Tepig",
      "Rival is Urbain, you chose Tepig",
    ]);
    expect(
      battle?.versions.map((version) => version.party?.pokemon[0]?.name),
    ).toEqual(["Emboar", "Feraligatr", "Feraligatr", "Meganium"]);
    expect(battle?.versionsNote).toBe(
      "It depends on a choice this Play hasn't recorded. Pick what you chose to see the team you'd face.",
    );
  });

  it("still faces them when the Play chose an option they have teams for", () => {
    expect(build(["10001/chikorita"])?.name).toBe("Rival");
  });
});

describe("buildStoryMatchupsModel with game and outcome teams", () => {
  const row = (
    overrides: Partial<StoryOpponentPartyRow>,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: "Sandslash",
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: "sandslash",
    gameId: null,
    legendary: null,
    level: 61,
    battleId: 1 * 1000 + 1,
    name: "Sandslash",
    primaryTypeId: 13,
    secondaryTypeId: null,
    slot: 1,
    variantKey: null,
    variantLabel: null,
    ...overrides,
  });
  const build = (partyRows: StoryOpponentPartyRow[]) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [{ id: 1, name: "Blue", role: "champion", typeId: 13 }]),
      ],
      partyRows,
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0];

  it("reads the Play's own game's team", () => {
    const blue = build([
      row({ gameId: 2, name: "Arbok" }),
      row({ gameId: 1, name: "Sandslash" }),
    ]);

    expect(blue?.party).toEqual(expect.objectContaining({ note: null }));
    expect(blue?.party?.pokemon.map((pokemon) => pokemon.name)).toEqual([
      "Sandslash",
    ]);
  });

  it("says which outcome it reads when the team depends on one Voydex doesn't record", () => {
    const blue = build([
      row({
        variantKey: "rival-jolteon",
        variantLabel: "Rival's Eevee evolved into Jolteon",
      }),
      row({
        name: "Ninetales",
        variantKey: "rival-flareon",
        variantLabel: "Rival's Eevee evolved into Flareon",
      }),
    ]);

    expect(blue?.party?.note).toBeNull();
    expect(blue?.versionsNote).toBe(
      "It depends on something Voydex doesn't record. Pick how it went to see the team you'd face.",
    );
    expect(blue?.versions.map((version) => version.label)).toEqual([
      "Rival's Eevee evolved into Jolteon",
      "Rival's Eevee evolved into Flareon",
    ]);
    expect(blue?.versions[1]?.party?.pokemon[0]?.name).toBe("Ninetales");
  });
});

describe("buildStoryMatchupsModel with an ally beside you", () => {
  const carmine = { id: 9, name: "Carmine" };
  const row = (
    overrides: Partial<StoryOpponentPartyRow>,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: "Okidogi",
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: "okidogi",
    gameId: null,
    legendary: null,
    level: 35,
    battleId: 1 * 1000 + 1,
    name: "Okidogi",
    primaryTypeId: 13,
    secondaryTypeId: null,
    slot: 1,
    variantKey: null,
    variantLabel: null,
    ...overrides,
  });
  const allyRow = (overrides: Partial<StoryOpponentPartyRow>) =>
    row({
      ally: carmine,
      formSlug: "mightyena",
      level: 28,
      name: "Mightyena",
      primaryTypeId: 11,
      ...overrides,
    });
  const build = (
    partyRows: StoryOpponentPartyRow[],
    chosenChoiceKeys: ReadonlySet<string> = new Set(),
  ) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys,
      generationOrder: 9,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [{ id: 1, name: "Okidogi", role: "titan", typeId: 13 }]),
      ],
      partyRows,
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    });

  it("keeps the ally's Pokémon out of their team and names who fights beside you", () => {
    const [battle] = build([
      row({}),
      allyRow({}),
      allyRow({ formSlug: "swadloon", name: "Swadloon", slot: 2 }),
    ]).chapters[0].battles;

    expect(battle.party?.pokemon.map((pokemon) => pokemon.name)).toEqual([
      "Okidogi",
    ]);
    expect(battle.allies).toEqual([
      expect.objectContaining({ name: "Carmine", note: null }),
    ]);
    expect(battle.allies[0].pokemon.map((pokemon) => pokemon.name)).toEqual([
      "Mightyena",
      "Swadloon",
    ]);
    expect(battle.partyLevels).toBe("Lv. 35");
  });

  it("reads the ally's team that follows the same unrecorded outcome as theirs", () => {
    const before = {
      variantKey: "before",
      variantLabel: "You had not finished The Way Home yet",
    };
    const after = {
      variantKey: "after",
      variantLabel: "You had already finished The Way Home",
    };
    const [battle] = build([
      row({ ...before }),
      row({ ...after, level: 85 }),
      allyRow({ ...before }),
      allyRow({ ...after, level: 70 }),
    ]).chapters[0].battles;

    expect(battle.versions.map((version) => version.label)).toEqual([
      before.variantLabel,
      after.variantLabel,
    ]);
    expect(battle.allies[0]).toEqual(
      expect.objectContaining({ name: "Carmine", note: null }),
    );
    expect(battle.allies[0].pokemon[0]?.level).toBe(28);
    /* Each version brings the ally's team for the same outcome. */
    expect(battle.versions[1]?.allies[0]?.pokemon[0]?.level).toBe(70);
  });

  it("follows the Play's recorded choice for the ally's team, and says so while it isn't recorded", () => {
    const rows = [
      row({}),
      allyRow({ choiceKey: "10001/bulbasaur", variantLabel: "Bulbasaur" }),
      allyRow({
        choiceKey: "10001/squirtle",
        level: 30,
        variantLabel: "Squirtle",
      }),
    ];

    expect(
      build(rows, new Set(["10001/squirtle"])).chapters[0].battles[0].allies[0],
    ).toEqual(expect.objectContaining({ note: null }));
    expect(
      build(rows, new Set(["10001/squirtle"])).chapters[0].battles[0].allies[0]
        .pokemon[0]?.level,
    ).toBe(30);
    expect(build(rows).chapters[0].battles[0].allies[0]?.note).toBe(
      "Carmine's team depends on a choice this Play hasn't recorded, so this reads the one for Bulbasaur.",
    );
  });

  it("leaves the ally's levels out of the level cap", () => {
    const cap = buildStoryLevelCap({
      playGameId: 1,
      rows: {
        chosenChoiceKeys: new Set(),
        bossMovesBySlug: new Map(),
        moveStylesBySlug: new Map(),
        moveTimingsBySlug: new Map(),
        opponentGameIdById: new Map(),
        orderedMilestones: [
          milestone(1, [
            { id: 1, name: "Nemona", role: "gym-leader", typeId: 13 },
          ]),
        ],
        partyRows: [row({}), allyRow({ level: 90 })],
        snapshotsByMilestoneId: new Map(),
      },
    });

    expect(cap).toEqual(expect.objectContaining({ level: 35 }));
  });
});

describe("buildStoryMatchupsModel where you may bring only some of your team", () => {
  const member = (id: string, typeIndex: number) =>
    ({
      ...grassMember,
      play_pokemon_id: id,
      primaryType: types[typeIndex],
    }) as MainlinePlayTeamMember;
  const build = (teamSizeLimit?: number) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 3,
      mechanics: noMechanics,
      members: [member("fire", 1), member("rock", 3), member("grass", 0)],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [
          {
            id: 1,
            name: "Hau & Gladion",
            role: "rival",
            teamSizeLimit,
            typeId: 11,
          },
        ]),
      ],
      partyRows: [
        {
          abilities: [],
          ally: null,
          baseStats: null,
          boss: null,
          speciesName: "Brionne",
          battleFormMechanic: null,
          choiceKey: null,
          choiceLabel: null,
          dynamaxes: false,
          formSlug: "brionne",
          gameId: null,
          heldItem: null,
          legendary: null,
          level: 19,
          battleId: 1 * 1000 + 1,
          moves: [],
          name: "Brionne",
          primaryTypeId: 11,
          secondaryTypeId: null,
          slot: 1,
          teraType: null,
          variantKey: null,
          variantLabel: null,
        },
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0];

  it("reads the best pick of the size the battle allows", () => {
    const battle = build(1);

    expect(battle?.teamSizeLimit).toBe(1);
    expect(battle?.reading?.picked).toEqual([2]);
    expect(battle?.members).toHaveLength(3);
  });

  it("reads your whole team where the battle has no limit", () => {
    const battle = build();

    expect(battle?.teamSizeLimit).toBeNull();
    expect(battle?.reading?.picked).toBeNull();
  });
});

describe("buildStoryMatchupsModel with a rematch", () => {
  const kieranRow = (
    milestoneId: number,
    name: string,
    level: number,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: name.toLowerCase(),
    gameId: null,
    legendary: null,
    level,
    battleId: milestoneId * 1000 + 7,
    name,
    primaryTypeId: 5,
    secondaryTypeId: null,
    slot: 1,
    variantKey: null,
    variantLabel: null,
  });
  const build = (partyRows: StoryOpponentPartyRow[]) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 9,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [{ id: 7, name: "Kieran", role: "rival", typeId: 5 }]),
        milestone(2, [{ id: 7, name: "Kieran", role: "rival", typeId: 5 }]),
      ],
      partyRows,
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

  it("reads each battle's own team, so a rematch reads the team you face then", () => {
    const battles = build([
      kieranRow(1, "Sentret", 12),
      kieranRow(2, "Furret", 24),
    ]);

    expect(
      battles.map((battle) =>
        battle.party?.pokemon.map((pokemon) => pokemon.name),
      ),
    ).toEqual([["Sentret"], ["Furret"]]);
    expect(battles.map((battle) => battle.partyLevels)).toEqual([
      "Lv. 12",
      "Lv. 24",
    ]);
  });

  it("keeps the specialty reading for a battle without its own team", () => {
    const battles = build([kieranRow(1, "Sentret", 12)]);

    expect(battles.map((battle) => battle.partyLevels)).toEqual([
      "Lv. 12",
      null,
    ]);
    expect(battles[1]).toMatchObject({ party: null, reading: null });
  });
});

describe("buildStoryLevelCap", () => {
  const partyRow = (
    milestoneId: number,
    opponentId: number,
    slot: number,
    level: number,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: `Pokémon ${slot}`,
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: `pokemon-${opponentId}-${slot}`,
    gameId: null,
    legendary: null,
    level,
    battleId: milestoneId * 1000 + opponentId,
    name: `Pokémon ${slot}`,
    primaryTypeId: null,
    secondaryTypeId: null,
    slot,
    variantKey: null,
    variantLabel: null,
  });
  /* Kanto in short: Story's battles in order, and the ones won so far. */
  const build = (won: number[]) =>
    buildStoryLevelCap({
      playGameId: 1,
      rows: {
        chosenChoiceKeys: new Set(),
        bossMovesBySlug: new Map(),
        moveStylesBySlug: new Map(),
        moveTimingsBySlug: new Map(),
        opponentGameIdById: new Map([[5, 2]]),
        orderedMilestones: [
          milestone(1, [
            { id: 1, name: "Brock", role: "gym-leader", typeId: 13 },
          ]),
          milestone(2, [{ id: 2, name: "Blue", role: "rival", typeId: 11 }]),
          milestone(3, [
            { id: 5, name: "Clair", role: "gym-leader", typeId: 11 },
          ]),
          milestone(4, [
            { id: 3, name: "Misty", role: "gym-leader", typeId: 11 },
          ]),
          milestone(5, [
            { id: 4, name: "Lorelei", role: "elite-four", typeId: 11 },
          ]),
          milestone(6, [{ id: 6, name: "Blue", role: "champion", typeId: 11 }]),
        ].map((item) =>
          won.includes(item.milestone_id ?? 0)
            ? { ...item, is_completed: true }
            : item,
        ),
        partyRows: [
          partyRow(1, 1, 1, 12),
          partyRow(1, 1, 2, 14),
          partyRow(2, 2, 1, 30),
          partyRow(3, 5, 1, 40),
          partyRow(4, 3, 2, 21),
          partyRow(4, 3, 1, 18),
          partyRow(6, 6, 1, 63),
          partyRow(6, 6, 2, 65),
        ],
        snapshotsByMilestoneId: new Map(),
      },
    });

  it("caps at the first Gym Leader's strongest Pokémon on a new Play", () => {
    expect(build([])).toEqual({
      battle: { isPromotionMatch: false, kind: "Gym Leader", name: "Brock" },
      level: 14,
      status: "capped",
    });
  });

  it("moves mid-game to the next leader, past rivals and the other version's leader", () => {
    expect(build([1])).toEqual({
      battle: { isPromotionMatch: false, kind: "Gym Leader", name: "Misty" },
      level: 21,
      status: "capped",
    });
  });

  it("names the next battle when Voydex doesn't have its team", () => {
    expect(build([1, 2, 4])).toEqual({
      battle: { isPromotionMatch: false, kind: "Elite Four", name: "Lorelei" },
      status: "no-team",
    });
  });

  it("caps at the Champion's ace once the Elite Four is beaten", () => {
    expect(build([1, 2, 4, 5])).toEqual({
      battle: { isPromotionMatch: false, kind: "Champion", name: "Blue" },
      level: 65,
      status: "capped",
    });
  });

  it("reads the Play's own game's team where the versions' teams differ", () => {
    expect(
      buildStoryLevelCap({
        playGameId: 2,
        rows: {
          chosenChoiceKeys: new Set(),
          bossMovesBySlug: new Map(),
          moveStylesBySlug: new Map(),
          moveTimingsBySlug: new Map(),
          opponentGameIdById: new Map(),
          orderedMilestones: [
            milestone(1, [
              { id: 1, name: "Drayden", role: "gym-leader", typeId: 5 },
            ]),
          ],
          partyRows: [
            { ...partyRow(1, 1, 1, 43), gameId: 1 },
            { ...partyRow(1, 1, 1, 48), gameId: 2 },
          ],
          snapshotsByMilestoneId: new Map(),
        },
      }),
    ).toEqual({
      battle: { isPromotionMatch: false, kind: "Gym Leader", name: "Drayden" },
      level: 48,
      status: "capped",
    });
  });

  it("has no cap after the Champion", () => {
    expect(build([1, 2, 4, 5, 6])).toEqual({ status: "no-battle" });
  });

  /* Legends: Z-A in short: promotion matches, and Jacinthe's tournament as one story point. */
  const buildZa = (won: number[]) =>
    buildStoryLevelCap({
      playGameId: 1,
      rows: {
        chosenChoiceKeys: new Set(),
        bossMovesBySlug: new Map(),
        moveStylesBySlug: new Map(),
        moveTimingsBySlug: new Map(),
        opponentGameIdById: new Map(),
        orderedMilestones: [
          milestone(1, [{ id: 1, name: "Zach", role: "za-royale", typeId: 1 }]),
          milestone(2, [
            { id: 2, name: "Zygarde", role: "boss", typeId: 15 },
            { id: 3, name: "Canari", role: "za-royale", typeId: 4 },
          ]),
          milestone(3, [
            { id: 3, name: "Canari", role: "za-royale", typeId: 4 },
            { id: 4, name: "Ivor", role: "za-royale", typeId: 7 },
            { id: 2, name: "Zygarde", role: "boss", typeId: 15 },
            { id: 5, name: "Jacinthe", role: "za-royale", typeId: 18 },
          ]),
          milestone(4, [
            { id: 6, name: "Grisham", role: "za-royale", typeId: 1 },
          ]),
        ].map((item) =>
          won.includes(item.milestone_id ?? 0)
            ? { ...item, is_completed: true }
            : item,
        ),
        partyRows: [
          partyRow(1, 1, 1, 8),
          partyRow(1, 1, 2, 9),
          partyRow(2, 2, 1, 33),
          partyRow(2, 3, 1, 39),
          partyRow(3, 3, 1, 55),
          partyRow(3, 4, 1, 55),
          partyRow(3, 2, 1, 57),
          partyRow(3, 5, 1, 58),
          partyRow(3, 5, 2, 59),
        ],
        snapshotsByMilestoneId: new Map(),
      },
    });

  it("caps a Z-A Play at the next promotion match, past a boss before it", () => {
    expect(buildZa([])).toEqual({
      battle: { isPromotionMatch: true, kind: "Z-A Royale", name: "Zach" },
      level: 9,
      status: "capped",
    });
    expect(buildZa([1])).toEqual({
      battle: { isPromotionMatch: true, kind: "Z-A Royale", name: "Canari" },
      level: 39,
      status: "capped",
    });
  });

  it("caps a tournament at its strongest battle, not its first round", () => {
    expect(buildZa([1, 2])).toEqual({
      battle: { isPromotionMatch: true, kind: "Z-A Royale", name: "Jacinthe" },
      level: 59,
      status: "capped",
    });
  });

  it("moves on from a tournament to the next story point's battle", () => {
    expect(buildZa([1, 2, 3])).toEqual({
      battle: { isPromotionMatch: true, kind: "Z-A Royale", name: "Grisham" },
      status: "no-team",
    });
    expect(buildZa([1, 2, 3, 4])).toEqual({ status: "no-battle" });
  });

  it("has no cap in a game whose Story has no leader battles", () => {
    expect(
      buildStoryLevelCap({
        playGameId: 1,
        rows: {
          chosenChoiceKeys: new Set(),
          bossMovesBySlug: new Map(),
          moveStylesBySlug: new Map(),
          moveTimingsBySlug: new Map(),
          opponentGameIdById: new Map(),
          orderedMilestones: [
            milestone(1, [{ id: 1, name: "Kamado", role: "noble", typeId: 5 }]),
          ],
          partyRows: [partyRow(1, 1, 1, 30)],
          snapshotsByMilestoneId: new Map(),
        },
      }),
    ).toEqual({ status: "no-battle" });
  });
});

describe("buildStoryMatchupsModel with legendary encounters", () => {
  const row = (
    opponentId: number,
    slot: number,
    name: string,
    legendary: StoryOpponentPartyRow["legendary"],
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    heldItem: null,
    teraType: null,
    formSlug: name.toLowerCase(),
    gameId: null,
    legendary,
    level: 40,
    battleId: opponentId * 1000 + opponentId,
    name,
    primaryTypeId: 10,
    secondaryTypeId: null,
    slot,
    variantKey: null,
    variantLabel: null,
  });
  /* A required boss, a required legendary, an optional legendary, a Mythical and an optional trainer boss. */
  const build = (completed: number[] = []) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [{ id: 1, name: "Giovanni", role: "boss", typeId: 13 }]),
        milestone(2, [{ id: 2, name: "Reshiram", role: "boss", typeId: 10 }]),
        milestone(3, [{ id: 3, name: "Raikou", role: "boss", typeId: 10 }], {
          category_name: "Side Content",
          is_required_for_completion: false,
          milestone_name: "Roaming Raikou",
        }),
        milestone(4, [{ id: 4, name: "Mew", role: "boss", typeId: 10 }], {
          category_name: "Side Content",
          is_required_for_completion: false,
        }),
        milestone(5, [{ id: 5, name: "Red", role: "boss", typeId: 13 }], {
          category_name: "Side Content",
          is_required_for_completion: false,
        }),
      ].map((item) => ({
        ...item,
        is_completed: completed.includes(item.milestone_id ?? 0),
      })),
      partyRows: [
        row(1, 1, "Rhyhorn", null),
        row(1, 2, "Persian", null),
        row(2, 1, "Reshiram", "Legendary"),
        row(3, 1, "Raikou", "Legendary"),
        row(4, 1, "Mew", "Mythical"),
        row(5, 1, "Pikachu", null),
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    });
  const battles = build().chapters.flatMap((chapter) => chapter.battles);

  it("calls a boss that is one Legendary or Mythical Pokémon a legendary, not a Boss", () => {
    expect(battles.map((battle) => [battle.name, battle.kind])).toEqual([
      ["Giovanni", "Boss"],
      ["Reshiram", "Legendary"],
      ["Raikou", "Legendary"],
      ["Mew", "Mythical"],
      ["Red", "Boss"],
    ]);
    expect(battles.map((battle) => battle.opponentKind)).toEqual([
      "trainer",
      "legendary",
      "legendary",
      "legendary",
      "trainer",
    ]);
  });

  it("reads a legendary as one Pokémon", () => {
    const raikou = battles[2];

    expect(raikou?.reading?.summary).toBe(
      "It's 20 levels above your team, and by type none of yours hits Raikou for 2×.",
    );
  });

  it("counts a required legendary and an optional trainer but not an optional legendary", () => {
    const model = build();

    expect(model.battleCount).toBe(3);
    expect(model.chapters.map((chapter) => chapter.battleCount)).toEqual([
      2, 1,
    ]);
    expect(model.chapters.map((chapter) => chapter.optionalCount)).toEqual([
      0, 2,
    ]);
  });

  it("counts a legendary won only when it is a battle that counts, and tallies optional ones apart", () => {
    const model = build([2, 3, 5]);

    expect(model.wonCount).toBe(2);
    expect(model.chapters.map((chapter) => chapter.wonCount)).toEqual([1, 1]);
    expect(model.chapters.map((chapter) => chapter.optionalDoneCount)).toEqual([
      0, 1,
    ]);
  });

  it("leaves a legendary in a team, or a legendary rival, as a trainer", () => {
    const [team, rival] = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(11, [{ id: 11, name: "Volo", role: "boss", typeId: 10 }]),
        milestone(12, [{ id: 12, name: "Lance", role: "rival", typeId: 10 }]),
      ],
      partyRows: [
        row(11, 1, "Giratina", "Legendary"),
        row(11, 2, "Dialga", "Legendary"),
        { ...row(12, 1, "Mew", "Mythical"), battleId: 12 * 1000 + 12 },
      ],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters.flatMap((chapter) => chapter.battles);

    expect([team?.kind, team?.opponentKind]).toEqual(["Boss", "trainer"]);
    expect([rival?.kind, rival?.opponentKind]).toEqual(["Rival", "trainer"]);
  });

  it("makes the next objective a real battle while one is left", () => {
    const model = build();

    /* Giovanni and Reshiram count; Raikou and Mew are optional catches. */
    expect(model.defaultBattleId).toBe("1/1001");
    expect(build([1, 2]).defaultBattleId).toBe("5/5005");
    expect(build([1, 2, 5]).defaultBattleId).toBe("3/3003");
  });
});

describe("buildStoryMatchupsModel with battle mechanics", () => {
  const scarletViolet = resolveGameMechanics({
    gameId: 37,
    generationId: 9,
    versionGroupId: 23,
  });
  const sunMoon = resolveGameMechanics({
    gameId: 27,
    generationId: 7,
    versionGroupId: 15,
  });
  const letsGo = resolveGameMechanics({
    gameId: 31,
    generationId: 7,
    versionGroupId: 17,
  });
  const row = (
    overrides: Partial<StoryOpponentPartyRow>,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: "Glimmora",
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    moves: [],
    formSlug: "glimmora",
    gameId: null,
    heldItem: null,
    legendary: null,
    level: 62,
    battleId: 1 * 1000 + 1,
    name: "Glimmora",
    primaryTypeId: 13,
    secondaryTypeId: null,
    slot: 1,
    teraType: null,
    variantKey: null,
    variantLabel: null,
    ...overrides,
  });
  const build = (
    partyRows: StoryOpponentPartyRow[],
    mechanics: ReturnType<typeof resolveGameMechanics>,
  ) =>
    buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 9,
      mechanics,
      members: [grassMember],
      opponentGameIdById: new Map(),
      orderedMilestones: [
        milestone(1, [{ id: 1, name: "Geeta", role: "champion", typeId: 13 }]),
      ],
      partyRows,
      playGameId: 37,
      snapshotsByMilestoneId: new Map(),
      types,
    }).chapters[0]?.battles[0]?.party?.pokemon[0];

  it("marks a Tera Pokémon and reads its Tera Type", () => {
    const glimmora = build(
      [row({ teraType: { name: "Water", typeId: 11 } })],
      scarletViolet,
    );

    expect(glimmora?.mechanic).toEqual({ kind: "tera", label: "Tera Water" });
    expect(glimmora?.teraType?.slug).toBe("water");
  });

  it("marks Stellar without changing what hits it", () => {
    const terapagos = build(
      [row({ teraType: { name: "Stellar", typeId: null } })],
      scarletViolet,
    );

    expect(terapagos?.mechanic?.label).toBe("Tera Stellar");
    expect(terapagos?.teraType).toBeNull();
  });

  it("leaves out a mechanic the Play's game doesn't have", () => {
    const glimmora = build(
      [row({ dynamaxes: true, teraType: { name: "Water", typeId: 11 } })],
      sunMoon,
    );

    expect(glimmora?.mechanic).toBeNull();
    expect(glimmora?.teraType).toBeNull();
  });

  it("marks a held Z-Crystal as a Z-Move and names the item", () => {
    const lycanroc = build(
      [
        row({
          heldItem: {
            effect: null,
            isZCrystal: true,
            name: "Rockium Z",
            slug: "rockium-z",
          },
        }),
      ],
      sunMoon,
    );

    expect(lycanroc?.mechanic).toEqual({ kind: "z-move", label: "Z-Move" });
    expect(lycanroc?.heldItem?.name).toBe("Rockium Z");
  });

  it("names the Z-Move on a move only in a game with Z-Moves", () => {
    const rockSlide = {
      accuracy: 90,
      damageClass: "physical",
      id: 1,
      name: "Rock Slide",
      power: 75,
      priority: 0,
      slug: "rock-slide",
      typeId: 6,
      zMoveName: "Continental Crush",
    };
    const lycanroc = {
      heldItem: {
        effect: null,
        isZCrystal: true,
        name: "Rockium Z",
        slug: "rockium-z",
      },
      moves: [rockSlide],
    };

    expect(build([row(lycanroc)], sunMoon)?.moves[0]?.zMoveName).toBe(
      "Continental Crush",
    );
    expect(
      build([row(lycanroc)], scarletViolet)?.moves[0]?.zMoveName,
    ).toBeNull();
  });

  it("marks a Mega by its stored form", () => {
    const gardevoir = build(
      [
        row({
          battleFormMechanic: "mega-evolution",
          heldItem: {
            effect: null,
            isZCrystal: false,
            name: "Gardevoirite",
            slug: "gardevoirite",
          },
        }),
      ],
      sunMoon,
    );

    expect(gardevoir?.mechanic).toEqual({ kind: "mega", label: "Mega" });
    expect(gardevoir?.heldItem?.name).toBe("Gardevoirite");
  });

  it("shows a form by its species' name on its card, but a Mega by its own", () => {
    const [pumpkin, mega] = [
      row({ name: "Gourgeist (Small)", speciesName: "Gourgeist" }),
      row({
        battleFormMechanic: "mega-evolution",
        name: "Mega Chandelure",
        speciesName: "Chandelure",
      }),
    ].map((one) => build([one], scarletViolet));

    expect(pumpkin?.cardName).toBe("Gourgeist");
    expect(pumpkin?.name).toBe("Gourgeist (Small)");
    expect(mega?.cardName).toBe("Mega Chandelure");
  });

  it("names no held item in a game without them", () => {
    const pokemon = build(
      [
        row({
          heldItem: {
            effect: null,
            isZCrystal: false,
            name: "Sitrus Berry",
            slug: "sitrus-berry",
          },
        }),
      ],
      letsGo,
    );

    expect(pokemon?.heldItem).toBeNull();
  });
});

describe("buildStoryMatchupsModel with a trial that has no captain", () => {
  it("lists the totem as its own battle", () => {
    const model = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 7,
      mechanics: noMechanics,
      members: [grassMember],
      opponentGameIdById: new Map([[1, null]]),
      orderedMilestones: [
        milestone(1, [
          { id: 1, name: "Totem Kommo-o", role: "totem", typeId: 13 },
        ]),
      ],
      partyRows: [],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    });

    expect(
      model.chapters
        .flatMap((chapter) => chapter.battles)
        .map((battle) => [battle.name, battle.kind]),
    ).toEqual([["Totem Kommo-o", "Totem"]]);
  });
});

describe("groupStoryBattlesByMilestone", () => {
  it("keeps each story point's battles together, in Story order", () => {
    const model = buildStoryMatchupsModel({
      chosenChoiceKeys: new Set(),
      generationOrder: 1,
      mechanics: noMechanics,
      members: [],
      opponentGameIdById: new Map([
        [1, null],
        [2, null],
        [3, null],
      ]),
      orderedMilestones: [
        milestone(1, [
          { id: 1, name: "Canari", role: "za-royale", typeId: 10 },
          { id: 2, name: "Jacinthe", role: "za-royale", typeId: 10 },
        ]),
        milestone(
          2,
          [{ id: 3, name: "Grisham", role: "za-royale", typeId: 10 }],
          {
            category_id: 2,
            category_name: "Finale",
          },
        ),
      ],
      partyRows: [],
      playGameId: 1,
      snapshotsByMilestoneId: new Map(),
      types,
    });
    const grouped = groupStoryBattlesByMilestone(model);

    expect(
      [...grouped].map(([milestoneId, battles]) => [
        milestoneId,
        battles.map((battle) => battle.name),
      ]),
    ).toEqual([
      [1, ["Canari", "Jacinthe"]],
      [2, ["Grisham"]],
    ]);
    expect(groupStoryBattlesByMilestone(null).size).toBe(0);
  });
});

describe("buildPlayStoryMatchups", () => {
  it("reads nothing without the game's type chart", async () => {
    await expect(
      buildPlayStoryMatchups({
        generation: null,
        play: { game_id: 1, generation_id: 1, version_group_id: 1 },
        storyRows: {} as StoryMatchupsRows,
        teamRows: { members: [], types } as never,
      }),
    ).resolves.toBeNull();
  });
});

describe("buildStoryMatchupsModel with a team of its own in each battle", () => {
  const asked: number[] = [];
  const battles = buildStoryMatchupsModel({
    chosenChoiceKeys: new Set(),
    generationOrder: 9,
    mechanics: noMechanics,
    members: ({ battleId }) => {
      asked.push(battleId);

      return battleId === 1001 ? [] : [grassMember];
    },
    opponentGameIdById: new Map(),
    orderedMilestones: [
      milestone(1, [{ id: 1, name: "Brock", role: "gym-leader", typeId: 13 }]),
      milestone(2, [{ id: 2, name: "Misty", role: "gym-leader", typeId: 11 }]),
    ],
    partyRows: [],
    playGameId: 1,
    snapshotsByMilestoneId: new Map(),
    types,
  }).chapters.flatMap((chapter) => chapter.battles);

  it("asks for the team battle by battle", () => {
    expect(asked).toEqual([1001, 2002]);
    expect(battles.map((battle) => battle.members.length)).toEqual([0, 1]);
  });
});

describe("buildStoryMatchupsModel telling people from Pokémon", () => {
  const lone = (
    opponentId: number,
    name: string,
    legendary: StoryOpponentPartyRow["legendary"] = null,
  ): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    formSlug: name.toLowerCase().replaceAll(" ", "-"),
    gameId: null,
    heldItem: null,
    legendary,
    level: 50,
    battleId: opponentId * 1000 + opponentId,
    moves: [],
    name,
    primaryTypeId: 11,
    secondaryTypeId: null,
    slot: 1,
    teraType: null,
    variantKey: null,
    variantLabel: null,
  });
  const battles = buildStoryMatchupsModel({
    chosenChoiceKeys: new Set(),
    generationOrder: 9,
    mechanics: noMechanics,
    members: [grassMember],
    opponentGameIdById: new Map(),
    orderedMilestones: [
      milestone(1, [{ id: 1, name: "Giovanni", role: "boss", typeId: 13 }]),
      milestone(2, [
        { id: 2, name: "Rogue Mega Absol", role: "boss", typeId: 13 },
      ]),
      milestone(3, [{ id: 3, name: "Zapdos", role: "boss", typeId: 13 }]),
      milestone(4, [
        { id: 4, name: "Stony Cliff Titan", role: "titan", typeId: 13 },
      ]),
      milestone(5, [
        { id: 5, name: "Jessie & James", role: "boss", typeId: 13 },
      ]),
    ],
    partyRows: [
      lone(1, "Persian"),
      lone(2, "Mega Absol"),
      lone(3, "Zapdos", "Legendary"),
      lone(4, "Klawf"),
    ],
    playGameId: 1,
    snapshotsByMilestoneId: new Map(),
    types,
  }).chapters.flatMap((chapter) => chapter.battles);

  it("reads a trainer with one Pokémon, or no team yet, as a person", () => {
    expect(battles.map((battle) => [battle.name, battle.isTrainer])).toEqual([
      ["Giovanni", true],
      ["Rogue Mega Absol", false],
      ["Zapdos", false],
      ["Stony Cliff Titan", false],
      ["Jessie & James", true],
    ]);
  });
});

describe("getOwnStoryBattles", () => {
  it("keeps a battle on the way off its milestone's sheet, even at the milestone's own place", () => {
    const battles = [
      /* Petrel on the way, at the Radio Tower where its milestone is. */
      { battleId: 3016, placeId: 59 },
      { battleId: 3017, placeId: null },
    ] as StoryMatchupBattle[];

    expect(
      getOwnStoryBattles(battles).map((battle) => battle.battleId),
    ).toEqual([3017]);
  });
});

describe("buildStoryMatchupsModel in Legends: Z-A", () => {
  const zaMechanics = resolveGameMechanics({
    gameId: 45,
    generationId: 9,
    versionGroupId: 26,
  });
  const zaGame = toBattleGame(zaMechanics, 9);
  const faced: string[] = [];
  const bossesFaced: BattleSide["pokemon"][] = [];
  /* An estimate that always wins, noting who it plays against. */
  const estimator = {
    duel: (_your: BattleSide, their: BattleSide) => {
      faced.push(their.pokemon.label);

      if (their.pokemon.boss) {
        bossesFaced.push(their.pokemon);
      }

      return 1;
    },
    replayDuel: () => ({ log: [], score: 1 }),
    replayTeam: () => ({ log: [], score: 1 }),
    team: (_yours: BattleSide[], theirs: BattleSide[]) => {
      faced.push(...theirs.map((side) => side.pokemon.label));

      return { chance: 1, fainted: 0 };
    },
  } as BattleEstimator;
  const lone = (opponentId: number, name: string): StoryOpponentPartyRow => ({
    abilities: [],
    ally: null,
    baseStats: null,
    boss: null,
    speciesName: name,
    battleFormMechanic: null,
    choiceKey: null,
    choiceLabel: null,
    dynamaxes: false,
    formSlug: name.toLowerCase().replaceAll(" ", "-"),
    gameId: null,
    heldItem: null,
    legendary: null,
    level: 50,
    battleId: opponentId * 1000 + opponentId,
    moves: [],
    name,
    primaryTypeId: 13,
    secondaryTypeId: null,
    slot: 1,
    teraType: null,
    variantKey: null,
    variantLabel: null,
  });
  const rogueAmpharos: StoryOpponentPartyRow = {
    ...lone(3, "Mega Ampharos"),
    boss: {
      cutsNonPlusDamage: true,
      cutsSuperEffectiveDamage: true,
      multipliers: { atk: 1, def: 1, hp: 14, spa: 1, spd: 1, spe: 1 },
    },
    moves: [
      {
        accuracy: 100,
        damageClass: "special",
        id: 408,
        name: "Power Gem",
        power: 80,
        priority: 0,
        slug: "power-gem",
        typeId: 13,
        zMoveName: null,
      },
    ],
  };
  const battles = buildStoryMatchupsModel({
    chosenChoiceKeys: new Set(),
    estimate: createStoryEstimate(estimator, zaGame, {
      bossMovesBySlug: new Map([
        [
          "power-gem",
          { cooldown: null, execution: 1, hits: 6, power: 7, windUp: 1 },
        ],
      ]),
      moveStylesBySlug: new Map(),
      moveTimingsBySlug: new Map([
        [
          "power-gem",
          {
            cooldown: 8,
            effectSeconds: null,
            execution: 0.5,
            hits: 1,
            windUp: 0.5,
          },
        ],
      ]),
    }),
    generationOrder: 9,
    mechanics: zaMechanics,
    members: [grassMember],
    opponentGameIdById: new Map(),
    orderedMilestones: [
      milestone(1, [{ id: 1, name: "Zach", role: "za-royale", typeId: 13 }]),
      milestone(2, [
        { id: 2, name: "Rogue Mega Absol", role: "boss", typeId: 13 },
      ]),
      milestone(3, [
        { id: 3, name: "Rogue Mega Ampharos", role: "boss", typeId: 13 },
      ]),
    ],
    partyRows: [lone(1, "Golem"), lone(2, "Mega Absol"), rogueAmpharos],
    playGameId: 45,
    snapshotsByMilestoneId: new Map(),
    types,
  }).chapters.flatMap((chapter) => chapter.battles);

  it("shows no accuracy for their moves, which Legends: Z-A doesn't have", () => {
    expect(battles[2].party?.pokemon[0]?.moves).toMatchObject([
      { name: "Power Gem", power: 80, showsAccuracy: false },
    ]);
  });

  it("plays a trainer battle out with the estimate", () => {
    expect(faced).toContain("Golem");
    expect(battles[0].members[0].duels[0].outcome).toBe("wins");
    expect(battles[0].reading?.realTime).toBe(true);
  });

  it("plays a rogue Mega out as a boss, with its boss moves", () => {
    expect(bossesFaced[0]?.label).toBe("Mega Ampharos");
    expect(bossesFaced[0]?.boss?.multipliers.hp).toBe(14);
    expect(bossesFaced[0]?.moves[0]).toMatchObject({
      power: 7,
      timing: { cooldown: 8, execution: 1, hits: 6, windUp: 1 },
    });
    expect(battles[2].members[0].duels[0].outcome).toBe("wins");
    expect(battles[2].reading?.realTime).toBe(true);
  });

  it("keeps the reading by levels and types for a rogue Mega without boss numbers", () => {
    expect(faced).not.toContain("Mega Absol");
    expect(battles[1].members[0].duels[0].outcome).not.toBe("wins");
    expect(battles[1].reading?.realTime).toBe(false);
  });
});
