import { emptyRuleCheckContext } from "@/modules/mainline/features/plays/shared/data/rule-checks";
import { defaultPlayTracking } from "@/config/play-tracking";
import { describe, expect, it } from "vitest";

import {
  buildMainlinePlayAddPokemonData,
  buildMainlinePlayOverviewData,
  buildMainlinePlayRules,
  buildMainlinePlayShellData,
  buildMainlinePlayTeamRosterData,
  buildMainlinePlayTeamPlanData,
  getMainlinePlayOverviewPartnerFormIds,
  getMainlinePlayVersionGroupIds,
} from "@/modules/mainline/features/plays/hub/data/play-hub-mappers";
import type {
  MainlinePlayGameContextRows,
  MainlinePlayTeamPreviewRow,
} from "@/modules/mainline/features/plays/hub/types";
import type {
  MainlineChallengeRule,
  MainlinePlayChallengeRuleLink,
  MainlinePlayTeamMemberRow,
} from "@/modules/mainline/features/plays/shared/types";

const buildRule = (
  id: string,
  name: string,
  config: MainlineChallengeRule["config"] = {},
) => {
  return {
    config,
    description: null,
    id,
    name,
  } as MainlineChallengeRule;
};

const buildRuleLink = (
  challengeRuleId: string,
  configOverride: MainlinePlayChallengeRuleLink["config_override"] = null,
) => {
  return {
    challenge_rule_id: challengeRuleId,
    config_override: configOverride,
  } as MainlinePlayChallengeRuleLink;
};

describe("buildMainlinePlayRules", () => {
  it("preserves the play-specific rule order", () => {
    const rules = buildMainlinePlayRules({
      links: [buildRuleLink("rule-b"), buildRuleLink("rule-a")],
      rules: [buildRule("rule-a", "First"), buildRule("rule-b", "Second")],
      types: [],
    });

    expect(rules.map((rule) => rule.id)).toEqual(["rule-b", "rule-a"]);
  });

  it("ignores links whose rule is unavailable", () => {
    const rules = buildMainlinePlayRules({
      links: [buildRuleLink("missing"), buildRuleLink("rule-a")],
      rules: [buildRule("rule-a", "Available")],
      types: [],
    });

    expect(rules.map((rule) => rule.id)).toEqual(["rule-a"]);
  });

  it("names each rule with this Play's options", () => {
    const rules = buildMainlinePlayRules({
      links: [
        buildRuleLink("mono", { type_id: 3 }),
        buildRuleLink("catch", { shinies_always_catchable: true }),
        buildRuleLink("caps"),
      ],
      rules: [
        buildRule("mono", "Monotype", { type_id: null }),
        buildRule("catch", "First catch per area", {
          shinies_always_catchable: false,
        }),
        buildRule("caps", "Level caps"),
      ],
      types: [{ id: 3, name: "Water" }],
    });

    expect(rules.map((rule) => rule.label)).toEqual([
      "Monotype: Water",
      "First catch per area: except shinies",
      "Level caps",
    ]);
  });
});

describe("buildMainlinePlayShellData rule notes", () => {
  const build = (
    ruleChecks: Parameters<typeof buildMainlinePlayShellData>[0]["ruleChecks"],
  ) =>
    buildMainlinePlayShellData({
      collectiblesAvailable: false,
      gameContext: { game: null, region: null } as MainlinePlayGameContextRows,
      play: {} as Parameters<typeof buildMainlinePlayShellData>[0]["play"],
      ruleChecks,
      ruleRows: { links: [], rules: [], types: [] },
      tags: [],
      teamRows: null,
      tracking: defaultPlayTracking,
    }).ruleNotes;

  it("puts Level caps' cap beside its rule", () => {
    expect(
      build({
        ...emptyRuleCheckContext,
        levelCap: {
          battle: {
            isPromotionMatch: false,
            kind: "Gym Leader",
            name: "Brock",
          },
          level: 14,
          status: "capped",
        },
        rules: [{ id: "caps", kind: "level_caps", name: "Level caps" }],
      }),
    ).toEqual({
      caps: "Lv. 14, the highest level on Gym Leader Brock's team, the next leader you face.",
    });
  });

  it("has nothing to say without Level caps", () => {
    expect(build(emptyRuleCheckContext)).toEqual({});
  });
});

describe("Play page data mappers", () => {
  it("maps the members loaded for the Overview team preview", () => {
    const activeMember = {
      play_pokemon_id: "active-member",
      roster_state_slug: "active",
    } as MainlinePlayTeamPreviewRow;
    const data = buildMainlinePlayOverviewData({
      milestoneRows: { categories: [], milestones: [], types: [] },
      overview: null,
      partnerRows: null,
      play: {} as Parameters<typeof buildMainlinePlayOverviewData>[0]["play"],
      teamPreviewRows: {
        attributes: [],
        members: [activeMember],
        types: [],
      },
      timelinePreview: [],
    });

    expect(data.teamPreview.map((member) => member.play_pokemon_id)).toEqual([
      "active-member",
    ]);
  });

  it("keeps Active and Reserve members in Team", () => {
    const activeMember = {
      play_pokemon_id: "active-member",
      roster_state_slug: "active",
    } as MainlinePlayTeamMemberRow;
    const reserveMember = {
      play_pokemon_id: "reserve-member",
      roster_state_slug: "reserve",
    } as MainlinePlayTeamMemberRow;

    const data = buildMainlinePlayTeamRosterData({
      play: {} as Parameters<typeof buildMainlinePlayTeamRosterData>[0]["play"],
      ruleChecks: emptyRuleCheckContext,
      teamRows: {
        abilityAttributes: [],
        attributes: [],
        members: [activeMember, reserveMember],
        moveAttributes: [],
        natures: [],
        types: [],
        validBallItemIds: [],
        versionGroupId: null,
        versionGroups: [],
      },
    });

    expect(data.roster.map((member) => member.play_pokemon_id)).toEqual([
      "active-member",
      "reserve-member",
    ]);
  });

  it("builds the Team Plan route without Team Roster timeline data", () => {
    const data = buildMainlinePlayTeamPlanData({
      play: {} as Parameters<typeof buildMainlinePlayTeamPlanData>[0]["play"],
      teamPlanRows: { attributes: [], rows: [], types: [] },
      teamRows: {
        abilityAttributes: [],
        attributes: [],
        members: [],
        moveAttributes: [],
        natures: [],
        types: [],
        validBallItemIds: [],
        versionGroupId: null,
        versionGroups: [],
      },
    });

    expect(data).toEqual({
      followablePlans: [],
      gameSlug: null,
      teamPlan: null,
      versionGroupSlug: null,
    });
    expect(data).not.toHaveProperty("teamTimelinePreview");
  });
});

describe("buildMainlinePlayAddPokemonData", () => {
  const emptyRows = {
    abilityAttributes: [],
    attributes: [],
    moveAttributes: [],
    natures: [],
    types: [],
    validBallItemIds: [],
    versionGroupId: null,
    versionGroups: [],
  };
  const member = (play_pokemon_id: string, roster_state_slug: string) =>
    ({ play_pokemon_id, roster_state_slug }) as MainlinePlayTeamMemberRow;
  const play = {
    game_id: 1,
    generation_id: 1,
    version_group_id: 1,
  } as Parameters<typeof buildMainlinePlayAddPokemonData>[0]["play"];

  it("counts the active team and the reserve separately", () => {
    const data = buildMainlinePlayAddPokemonData({
      play,
      ruleChecks: emptyRuleCheckContext,
      teamRows: {
        ...emptyRows,
        members: [
          member("a", "active"),
          member("b", "active"),
          member("c", "reserve"),
        ],
      },
    });

    expect(data.teamCount).toBe(2);
    expect(data.reserveCount).toBe(1);
  });

  it("starts empty for a Play with no Pokémon", () => {
    const data = buildMainlinePlayAddPokemonData({
      play,
      ruleChecks: emptyRuleCheckContext,
      teamRows: { ...emptyRows, members: [] },
    });

    expect(data).toMatchObject({ reserveCount: 0, teamCount: 0 });
  });

  it("hands over the Play's rule checks and its game's mechanics as they are", () => {
    const ruleChecks = { ...emptyRuleCheckContext, levelCap: null };
    const data = buildMainlinePlayAddPokemonData({
      play,
      ruleChecks,
      teamRows: { ...emptyRows, members: [] },
    });

    expect(data.ruleChecks).toBe(ruleChecks);
    expect(data.mechanics.support).toBeDefined();
  });
});

describe("buildMainlinePlayOverviewData trophies", () => {
  it("marks the League and trials gold, as History does, and not a story step", () => {
    const row = (milestone_id: number, milestone_type_slug: string) =>
      ({
        category_id: 1,
        milestone_id,
        milestone_type_slug,
        sort_order: milestone_id,
      }) as Parameters<
        typeof buildMainlinePlayOverviewData
      >[0]["milestoneRows"]["milestones"][number];

    const data = buildMainlinePlayOverviewData({
      milestoneRows: {
        categories: [],
        milestones: [
          row(1, "story"),
          row(2, "gym"),
          row(3, "elite-four"),
          row(4, "trial"),
          row(5, "promotion-match"),
        ],
        types: [],
      },
      overview: null,
      partnerRows: null,
      play: {} as Parameters<typeof buildMainlinePlayOverviewData>[0]["play"],
      teamPreviewRows: { attributes: [], members: [], types: [] },
      timelinePreview: [],
    });

    expect(data.trophyMilestoneIds).toEqual([3, 4, 5]);
  });
});

describe("getMainlinePlayVersionGroupIds", () => {
  it("is the Play's game alone without expansions", () => {
    expect(
      getMainlinePlayVersionGroupIds({ version_group_id: 20 }, null),
    ).toEqual([20]);
    expect(
      getMainlinePlayVersionGroupIds(
        { version_group_id: 20 },
        { optional_content_scopes: [] },
      ),
    ).toEqual([20]);
  });

  it("adds the expansions the Play turned on, each once", () => {
    expect(
      getMainlinePlayVersionGroupIds(
        { version_group_id: 20 },
        {
          optional_content_scopes: [
            { name: "The Isle of Armor", version_group_id: 21 },
            { name: "The Crown Tundra", version_group_id: 22 },
            { name: "Base again", version_group_id: 20 },
            { name: "No id" },
            "not a scope",
          ],
        },
      ),
    ).toEqual([20, 21, 22]);
  });
});

describe("buildMainlinePlayOverviewData Pokédex count", () => {
  const build = (countedPokedexCount?: number) =>
    buildMainlinePlayOverviewData({
      countedPokedexCount,
      milestoneRows: { categories: [], milestones: [], types: [] },
      overview: null,
      partnerRows: null,
      play: {} as Parameters<typeof buildMainlinePlayOverviewData>[0]["play"],
      teamPreviewRows: { attributes: [], members: [], types: [] },
      timelinePreview: [],
    });

  it("counts one Pokédex where none was read", () => {
    expect(build().countedPokedexCount).toBe(1);
    expect(build(3).countedPokedexCount).toBe(3);
  });
});

describe("a new Play's Overview", () => {
  type OverviewParams = Parameters<typeof buildMainlinePlayOverviewData>[0];
  type MilestoneRow = OverviewParams["milestoneRows"]["milestones"][number];

  const milestone = (overrides: Partial<MilestoneRow>) =>
    ({
      category_id: 1,
      decision_options: [],
      is_completed: false,
      is_required_for_completion: true,
      milestone_type_slug: "story",
      prerequisites: [],
      sort_order: 1,
      version_group_id: 3,
      ...overrides,
    }) as MilestoneRow;
  const starter = milestone({
    decision_options: [
      {
        decision_option_id: 21,
        label: "Totodile",
        pokemon_form_id: 158,
        pokemon_species_id: 158,
        pokemon_species_name: "Totodile",
      },
    ],
    milestone_id: 1,
    milestone_type_slug: "decision",
  });
  const pokedex = milestone({ milestone_id: 2, sort_order: 2 });
  const play = { version_group_id: 3 } as OverviewParams["play"];
  const partnerRows = { attributes: [], forms: [], types: [] };
  const build = (
    overview: Partial<NonNullable<OverviewParams["overview"]>>,
    milestones: MilestoneRow[] = [starter, pokedex],
  ) => {
    const milestoneRows = { categories: [], milestones, types: [] };
    const params = {
      milestoneRows,
      overview: overview as OverviewParams["overview"],
      play,
    };

    return {
      data: buildMainlinePlayOverviewData({
        ...params,
        partnerRows,
        teamPreviewRows: { attributes: [], members: [], types: [] },
        timelinePreview: [],
      }),
      partnerFormIds: getMainlinePlayOverviewPartnerFormIds(params),
    };
  };

  it("offers the partner still to choose, and every way in", () => {
    const { data, partnerFormIds } = build({
      required_pokedex_species_count: 251,
    });

    expect(partnerFormIds).toEqual([158]);
    expect(data.partnerChoice).toMatchObject({
      milestoneId: 1,
      options: [{ decisionOptionId: 21, name: "Totodile" }],
    });
    expect(data.startSteps).toEqual(["add-pokemon", "pokedex", "story"]);
  });

  it("asks for no partner once it is recorded", () => {
    const { data, partnerFormIds } = build({}, [
      { ...starter, is_completed: true },
      pokedex,
    ]);

    expect(partnerFormIds).toEqual([]);
    expect(data.partnerChoice).toBeNull();
  });

  it("asks for no partner, and offers no Story, in a Play that tracks none", () => {
    const { data, partnerFormIds } = build({
      required_pokedex_species_count: 251,
      story_tracking_enabled: false,
    });

    expect(partnerFormIds).toEqual([]);
    expect(data.partnerChoice).toBeNull();
    expect(data.startSteps).toEqual(["add-pokemon", "pokedex"]);
  });

  it("offers nothing once the Play is under way", () => {
    const { data } = build(
      {
        active_team_count: 2,
        pokedex_caught_count: 0,
        required_pokedex_species_count: 251,
      },
      [
        { ...starter, is_completed: true },
        { ...pokedex, is_completed: true },
      ],
    );

    expect(data.startSteps).toEqual([]);
  });
});
