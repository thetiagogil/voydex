import path from "node:path";

import { describe, expect, it } from "vitest";

import { createAuditContext, seedsRoot } from "../context.mjs";
import { assertOpponentTeamRows, assertTrackingCoreRows } from "./tracking.mjs";

const seedPath = path.join(seedsRoot, "03_tracking", "fixture.sql");

/* One version group with a gym Story point, its leader and the badge fight. */
function buildTableRows({ withOpponentRef }) {
  const rows = (table, list) => [
    table,
    list.map((row) => ({ table, row, filePath: seedPath })),
  ];
  return new Map([
    rows("reference.version_groups", [{ id: 1, slug: "red-blue" }]),
    rows("reference.types", [{ id: 13, slug: "rock" }]),
    rows("reference.pokemon_species", [{ id: 95, slug: "onix" }]),
    rows("reference.pokemon_forms", [{ id: 9500, species_id: 95 }]),
    rows("reference.game_content_scopes", [
      { game_id: 1, version_group_id: 1 },
    ]),
    rows("tracking.mainline_snapshot_policies", [{ id: 2, slug: "optional" }]),
    rows("tracking.mainline_milestone_types", [
      { id: 1, slug: "story" },
      { id: 2, slug: "gym" },
    ]),
    rows("tracking.mainline_milestone_prerequisite_kinds", []),
    rows("tracking.mainline_collectible_types", []),
    rows("tracking.mainline_categories", [
      {
        id: 101,
        version_group_id: 1,
        slug: "main-story",
        category_kind: "story",
        chapter_kind: "main-story",
        plays_in_any_order: false,
        sort_order: 1,
      },
    ]),
    rows("tracking.mainline_opponents", [
      {
        id: 1001,
        version_group_id: 1,
        game_id: null,
        slug: "brock",
        name: "Brock",
        opponent_role: "gym-leader",
        primary_type_id: 13,
        secondary_type_id: null,
        sprite_slug: "brock",
        sort_order: 1,
      },
    ]),
    rows("tracking.mainline_badges", []),
    rows("tracking.mainline_collectibles", []),
    rows("tracking.mainline_collectible_entries", []),
    rows("tracking.mainline_milestones", [
      {
        id: 10002,
        version_group_id: 1,
        game_id: null,
        category_id: 101,
        milestone_type_id: 1,
        snapshot_policy_id: 2,
        parent_milestone_id: null,
        slug: "receive-pokedex",
        name: "Receive Pokedex",
        description: "Receive the Pokedex.",
        sort_order: 1,
        is_required_for_completion: true,
      },
      {
        id: 10003,
        version_group_id: 1,
        game_id: null,
        category_id: 101,
        milestone_type_id: 2,
        snapshot_policy_id: 2,
        parent_milestone_id: null,
        slug: "boulder-badge",
        name: "Boulder Badge",
        description: "Defeat Brock.",
        sort_order: 2,
        is_required_for_completion: true,
      },
    ]),
    rows("tracking.mainline_milestone_pokemon_refs", []),
    rows(
      "tracking.mainline_battles",
      withOpponentRef
        ? [
            {
              id: 1001,
              version_group_id: 1,
              opponent_id: 1001,
              milestone_id: 10003,
              sort_order: 1,
              player_side: "own-team",
              team_size_limit: null,
              notes: null,
            },
          ]
        : [],
    ),
    rows("tracking.mainline_roadmap_steps", []),
    rows("tracking.mainline_milestone_badge_refs", []),
    rows("tracking.mainline_milestone_collectible_refs", []),
    rows("tracking.mainline_milestone_decision_options", []),
    rows("tracking.mainline_milestone_prerequisites", []),
  ]);
}

describe("tracking seed rules", () => {
  it("accepts a battle Story point that names its opponent", () => {
    const context = createAuditContext();

    assertTrackingCoreRows(context, buildTableRows({ withOpponentRef: true }));

    expect(context.errors).toEqual([]);
  });

  it("rejects a story chapter that doesn't say what it is to the journey", () => {
    const context = createAuditContext();
    const tableRows = buildTableRows({ withOpponentRef: true });
    const [category] = tableRows.get("tracking.mainline_categories");

    category.row.chapter_kind = null;
    assertTrackingCoreRows(context, tableRows);

    expect(context.errors).toEqual([
      "seeds/03_tracking/fixture.sql: tracking.mainline_categories row 101 has unsupported chapter_kind null.",
    ]);
  });

  it("rejects a battle Story point with no opponent to fight", () => {
    const context = createAuditContext();

    assertTrackingCoreRows(context, buildTableRows({ withOpponentRef: false }));

    expect(context.errors).toEqual([
      "seeds/03_tracking/fixture.sql: tracking.mainline_milestones row 10003 is a gym battle with no battle of its own in tracking.mainline_battles.",
    ]);
  });

  it("rejects a battle on the way that sits on no step of the route", () => {
    const context = createAuditContext();
    const tableRows = buildTableRows({ withOpponentRef: true });
    const [battle] = tableRows.get("tracking.mainline_battles");

    tableRows.get("tracking.mainline_battles").push({
      ...battle,
      row: { ...battle.row, id: 1002, milestone_id: null, sort_order: null },
    });
    assertTrackingCoreRows(context, tableRows);

    expect(context.errors).toEqual([
      "seeds/03_tracking/fixture.sql: tracking.mainline_battles row 1002 is a battle on the way on 0 steps of the route; it needs exactly one.",
    ]);
  });

  it("rejects a milestone's battle that is also a step of the route", () => {
    const context = createAuditContext();
    const tableRows = buildTableRows({ withOpponentRef: true });

    tableRows.get("tracking.mainline_roadmap_steps").push({
      filePath: seedPath,
      row: { battle_id: 1001, location_id: 52, version_group_id: 1 },
      table: "tracking.mainline_roadmap_steps",
    });
    assertTrackingCoreRows(context, tableRows);

    expect(context.errors).toEqual([
      "seeds/03_tracking/fixture.sql: tracking.mainline_battles row 1001 is milestone 10003's battle, so it can't also be a step of the route.",
    ]);
  });
});

/* One Story battle against Zacian, whose Crowned form needs the Rusted Sword. */
function buildTeamTableRows({ heldItemId }) {
  const rows = (table, list) => [
    table,
    list.map((row) => ({ table, row, filePath: seedPath })),
  ];
  return new Map([
    rows("reference.version_groups", [
      { id: 18, slug: "sword-shield", generation_id: 8 },
    ]),
    rows("reference.pokemon_forms", [
      { id: 88800, species_id: 888, slug: "zacian" },
      { id: 88801, species_id: 888, slug: "zacian-crowned" },
    ]),
    rows("reference.game_content_scopes", []),
    rows("reference.pokemon_attributes", [
      { form_id: 88800, generation_start_id: 8 },
      { form_id: 88801, generation_start_id: 8 },
    ]),
    rows("reference.pokemon_form_rules", [
      { form_id: 88801, battle_mechanic: null },
    ]),
    rows("reference.items", [
      {
        id: 361,
        slug: "rusted-sword",
        introduced_generation_id: 8,
        primary_category_id: 1,
      },
      {
        id: 187,
        slug: "sitrus-berry",
        introduced_generation_id: 3,
        primary_category_id: 2,
      },
    ]),
    rows("reference.item_categories", []),
    rows("reference.pokemon_form_item_requirements", [
      { form_id: 88801, item_id: 361, requirement_kind: "required_held_item" },
    ]),
    rows("tracking.mainline_opponents", [
      {
        id: 18018,
        version_group_id: 18,
        game_id: 32,
        slug: "zacian",
        name: "Zacian",
      },
    ]),
    rows("tracking.mainline_milestones", [
      { id: 180014, version_group_id: 18, game_id: null },
    ]),
    rows("tracking.mainline_battles", [
      { id: 18001, milestone_id: 180014, opponent_id: 18018 },
    ]),
    rows("tracking.mainline_milestone_decision_options", []),
    rows("tracking.mainline_opponent_team_members", [
      {
        battle_id: 18001,
        ally_opponent_id: null,
        version_group_id: 18,
        game_id: null,
        decision_milestone_id: null,
        decision_option_slug: null,
        variant_slug: null,
        variant_label: null,
        slot: 1,
        species_id: 888,
        form_id: 88801,
        level: 70,
        held_item_id: heldItemId,
        tera_type_id: null,
        dynamaxes: false,
      },
    ]),
  ]);
}

describe("opponent team held-item rules", () => {
  it("accepts a Crowned Zacian holding the Rusted Sword", () => {
    const context = createAuditContext();

    assertOpponentTeamRows(context, buildTeamTableRows({ heldItemId: 361 }));

    expect(context.errors).toEqual([]);
  });

  it("rejects a Crowned Zacian without the item its form requires", () => {
    const context = createAuditContext();

    assertOpponentTeamRows(context, buildTeamTableRows({ heldItemId: null }));

    expect(context.errors).toEqual([
      "seeds/03_tracking/fixture.sql: tracking.mainline_opponent_team_members row 18001/////1 battles as form 88801 without the item that form requires.",
    ]);
  });
});
