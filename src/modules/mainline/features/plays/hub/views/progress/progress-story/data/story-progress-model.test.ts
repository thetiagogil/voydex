import { describe, expect, it } from "vitest";

import type { StoryCategorySource, StoryMilestoneSource } from "../types";
import {
  buildStoryProgressModel,
  findStoryMilestone,
} from "./story-progress-model";

const category = (
  overrides: Partial<StoryCategorySource> = {},
): StoryCategorySource => ({
  category_id: 1,
  category_name: "Main Story",
  category_slug: "main-story",
  category_sort_order: 1,
  completed_required_milestone_count: 0,
  content_scope_sort_order: 1,
  chapter_kind: "main-story",
  is_open_world: false,
  plays_in_any_order: false,
  milestone_count: 1,
  required_milestone_count: 1,
  version_group_id: 1,
  version_group_name: "Red / Blue",
  ...overrides,
});

const milestone = (
  overrides: Partial<StoryMilestoneSource> = {},
): StoryMilestoneSource => ({
  badge_refs: [],
  category_id: 1,
  category_name: "Main Story",
  category_slug: "main-story",
  completed_at: null,
  completion_event_id: null,
  completion_event_team_snapshot_count: 0,
  decision_options: [],
  description: "A story milestone.",
  is_completed: false,
  is_required_for_completion: true,
  location_id: null,
  location_name: null,
  milestone_id: 1,
  milestone_name: "Choose Starter",
  milestone_type_name: "Decision",
  milestone_type_slug: "decision",
  pokemon_refs: [],
  prerequisites: [],
  progress_notes: null,
  selected_decision_option_id: null,
  selected_decision_option_label: null,
  snapshot_policy_slug: "none",
  sort_order: 1,
  version_group_id: 1,
  ...overrides,
});

describe("buildStoryProgressModel", () => {
  it("keeps each place's Pokémon with its own game's scope", () => {
    const groups = [
      {
        pokemon: [
          {
            formId: 16,
            handover: null,
            levels: "Lv. 2–5",
            name: "Pidgey",
            slug: "pidgey",
            typeSlugs: ["normal", "flying"],
          },
        ],
        way: "Walking",
        waySlug: "tall-grass",
      },
    ];
    const model = buildStoryProgressModel({
      badgeTypes: [],
      categories: [category()],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [milestone()],
      placePokemon: [
        { groups, location_id: 38, version_group_id: 1 },
        { groups, location_id: 39, version_group_id: 99 },
      ],
      placeSlugs: [],
      snapshotEvents: [],
      subjects: [],
      steps: [],
    });

    expect([...(model.scopes[0]?.placePokemon.keys() ?? [])]).toEqual([38]);
    expect(model.scopes[0]?.placePokemon.get(38)).toBe(groups);
  });

  it("gives a milestone who it is about, and none where no one is", () => {
    const lance = {
      kind: "trainer" as const,
      opponent: {
        name: "Lance",
        pokemon: null,
        portraitUrl: "https://assets.test/trainers/lance.webp",
        role: "champion",
        typeSlug: "dragon" as const,
      },
    };
    const model = buildStoryProgressModel({
      badgeTypes: [],
      categories: [category()],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({ milestone_id: 7, milestone_name: "Pokémon League" }),
        milestone({ milestone_id: 8, milestone_name: "Receive Pokédex" }),
      ],
      placePokemon: [],
      placeSlugs: [],
      snapshotEvents: [],
      subjects: [[7, lance]],
      steps: [],
    });

    expect(findStoryMilestone(model, 7)?.subject).toBe(lance);
    expect(findStoryMilestone(model, 8)?.subject).toBeNull();
  });

  it("groups ordered sections into a base-game scope and calculates completion", () => {
    const model = buildStoryProgressModel({
      categories: [
        category({
          category_id: 2,
          category_name: "Post Game",
          category_slug: "post-game",
          category_sort_order: 2,
        }),
        category({
          completed_required_milestone_count: 1,
        }),
      ],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({
          category_id: 2,
          milestone_id: 2,
          milestone_name: "Rematch",
        }),
        milestone({
          completed_at: "2026-01-01T12:00:00Z",
          is_completed: true,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(model.scopes).toHaveLength(1);
    expect(model.scopes[0]?.label).toBe("Main game");
    expect(model.scopes[0]?.sections.map((section) => section.name)).toEqual([
      "Main Story",
      "Post Game",
    ]);
    expect(model.scopes[0]?.completedCount).toBe(1);
    expect(model.scopes[0]?.totalCount).toBe(2);
    expect(model.nextMilestone?.name).toBe("Rematch");
    expect(model.scopes[0]?.nextMilestone?.name).toBe("Rematch");
  });

  it("numbers only required milestones, so the sequence agrees with the count", () => {
    const model = buildStoryProgressModel({
      categories: [
        category({
          completed_required_milestone_count: 1,
          milestone_count: 2,
          required_milestone_count: 1,
        }),
      ],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({ is_completed: true }),
        milestone({
          is_required_for_completion: false,
          milestone_id: 2,
          milestone_name: "Optional detour",
          sort_order: 2,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(model.scopes[0]?.completedCount).toBe(1);
    expect(model.scopes[0]?.totalCount).toBe(1);
    expect(
      model.scopes[0]?.sections[0]?.milestones.map(({ sequence }) => sequence),
    ).toEqual([1, null]);
  });

  it("offers the open required milestones and choices before it and the recorded ones after it", () => {
    const journey = (isOpenWorld: boolean) =>
      buildStoryProgressModel({
        categories: [
          category({ is_open_world: isOpenWorld, milestone_count: 6 }),
        ],
        badgeTypes: [],
        placePokemon: [],
        placeSlugs: [],
        steps: [],
        decisionForms: [],
        formTypeSlugs: {},
        milestones: [
          milestone({
            is_completed: true,
            milestone_name: "Boulder Badge",
            milestone_type_slug: "gym",
          }),
          milestone({
            is_required_for_completion: false,
            milestone_id: 2,
            milestone_name: "Choose Fossil",
            sort_order: 2,
          }),
          milestone({
            milestone_id: 3,
            milestone_name: "Cascade Badge",
            milestone_type_slug: "gym",
            sort_order: 3,
          }),
          milestone({
            is_required_for_completion: false,
            milestone_id: 6,
            milestone_name: "Side story",
            milestone_type_slug: "story",
            sort_order: 4,
          }),
          milestone({
            milestone_id: 4,
            milestone_name: "Thunder Badge",
            milestone_type_slug: "gym",
            sort_order: 5,
          }),
          milestone({
            is_completed: true,
            milestone_id: 5,
            milestone_name: "Rainbow Badge",
            milestone_type_slug: "gym",
            sort_order: 6,
          }),
        ],
        snapshotEvents: [],
        subjects: [],
      }).scopes[0]?.sections[0]?.milestones ?? [];
    const [boulder, , , , thunder] = journey(false);

    // The optional Choose Fossil too, but not an optional side story.
    expect(thunder?.earlierToRecord).toEqual([
      { id: 2, name: "Choose Fossil" },
      { id: 3, name: "Cascade Badge" },
    ]);
    expect(boulder?.laterRecorded).toEqual([{ id: 5, name: "Rainbow Badge" }]);
    expect(
      boulder?.incompletionImpactWithLater.affectedMilestones.map(
        ({ id }) => id,
      ),
    ).toEqual([1, 5]);
    expect(
      journey(true).flatMap((entry) => [
        ...entry.earlierToRecord,
        ...entry.laterRecorded,
      ]),
    ).toEqual([]);
  });

  it("uses required prerequisite relationships rather than display order", () => {
    const model = buildStoryProgressModel({
      categories: [
        category({ category_id: 1, milestone_count: 2 }),
        category({
          category_id: 2,
          category_name: "Parallel Path",
          category_slug: "parallel-path",
        }),
      ],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({
          milestone_id: 1,
          milestone_name: "Blocked objective",
          prerequisites: [
            {
              prerequisite_kind_name: "Story Unlock",
              prerequisite_kind_slug: "story-unlock",
              prerequisite_milestone_id: 9,
              prerequisite_milestone_name: "Missing unlock",
            },
          ],
        }),
        milestone({
          milestone_id: 9,
          milestone_name: "Missing unlock",
          sort_order: 2,
        }),
        milestone({
          category_id: 2,
          milestone_id: 10,
          milestone_name: "Available parallel objective",
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(model.nextMilestone?.name).toBe("Missing unlock");
  });

  it("keeps only the Pokémon its own beat hands over (#548)", () => {
    const model = buildStoryProgressModel({
      categories: [category()],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({
          pokemon_refs: [
            { form_id: 35100, relation_kind: "handover" },
            { form_id: 38000, relation_kind: "featured" },
            { form_id: null, relation_kind: "handover" },
          ],
        }),
      ],
      subjects: [],
      snapshotEvents: [],
    });

    expect(
      model.scopes[0]?.sections[0]?.milestones[0]?.handoverFormIds,
    ).toEqual([35100]);
  });

  it("hydrates decision, prerequisite, and snapshot evidence with every type", () => {
    const model = buildStoryProgressModel({
      categories: [category()],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [{ id: 906, slug: "sprigatito" }],
      formTypeSlugs: { 906: ["grass"], 1008: ["electric", "dragon"] },
      milestones: [
        milestone({
          completion_event_team_snapshot_count: 6,
          decision_options: [
            {
              decision_option_id: 5,
              label: "Sprigatito",
              pokemon_form_id: 906,
              pokemon_form_name: "Sprigatito",
              pokemon_species_name: "Sprigatito",
            },
          ],
          prerequisites: [
            {
              prerequisite_kind_name: "Suggested",
              prerequisite_kind_slug: "suggested",
              prerequisite_milestone_id: 4,
              prerequisite_milestone_name: "Meet the director",
            },
          ],
          selected_decision_option_id: 5,
          selected_decision_option_label: "Sprigatito",
          snapshot_policy_slug: "recommended",
        }),
      ],
      subjects: [],
      snapshotEvents: [
        {
          milestone_id: 1,
          team_snapshots: [
            {
              form_id: 906,
              form_name: "Sprigatito",
              is_shiny: false,
              position: 1,
              species_name: "Sprigatito",
              slug: "sprigatito",
            },
            {
              form_id: 1008,
              form_name: "Miraidon (Drive Mode)",
              is_shiny: true,
              position: 2,
              species_name: "Miraidon",
              slug: "miraidon",
            },
          ],
        },
      ],
    });
    const result = model.scopes[0]?.sections[0]?.milestones[0];

    expect(result).toMatchObject({
      decisionOptions: [
        {
          id: 5,
          imageUrl: "https://assets.test/pokemon/home/md/sprigatito.webp",
          label: "Sprigatito",
          speciesName: "Sprigatito",
          typeSlugs: ["grass"],
        },
      ],
      selectedDecisionId: 5,
      selectedDecisionLabel: "Sprigatito",
      snapshotCount: 6,
      snapshotMembers: [
        {
          formName: "Sprigatito",
          imageUrl: "https://assets.test/pokemon/home/md/sprigatito.webp",
          isShiny: false,
          position: 1,
          speciesName: "Sprigatito",
          typeSlugs: ["grass"],
        },
        {
          formName: "Miraidon (Drive Mode)",
          imageUrl: "https://assets.test/pokemon/home-shiny/md/miraidon.webp",
          isShiny: true,
          position: 2,
          speciesName: "Miraidon",
          typeSlugs: ["electric", "dragon"],
        },
      ],
    });
    expect(result?.prerequisites).toEqual([
      {
        completed: false,
        id: 4,
        kindSlug: "suggested",
        name: "Meet the director",
      },
    ]);
  });

  it("keeps DLC in separate named scopes while joining its category sections", () => {
    const model = buildStoryProgressModel({
      categories: [
        category(),
        category({
          category_id: 2,
          category_name: "DLC Story",
          category_slug: "dlc-story",
          content_scope_sort_order: 2,
          version_group_id: 24,
          version_group_name: "The Teal Mask",
        }),
        category({
          category_id: 3,
          category_name: "DLC Side Content",
          category_slug: "dlc-side-content",
          category_sort_order: 2,
          content_scope_sort_order: 2,
          version_group_id: 24,
          version_group_name: "The Teal Mask",
        }),
      ],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone(),
        milestone({
          category_id: 2,
          milestone_id: 2,
          version_group_id: 24,
        }),
        milestone({
          category_id: 3,
          milestone_id: 3,
          version_group_id: 24,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(model.scopes.map((scope) => scope.label)).toEqual([
      "Main game",
      "The Teal Mask",
    ]);
    expect(model.scopes[1]?.sections.map((section) => section.name)).toEqual([
      "DLC Story",
      "DLC Side Content",
    ]);
    expect(model.scopes.map((scope) => scope.nextMilestone?.id)).toEqual([
      1, 2,
    ]);
  });

  it("marks hard prerequisites unavailable without treating suggestions as locks", () => {
    const model = buildStoryProgressModel({
      categories: [category({ milestone_count: 3 })],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone(),
        milestone({
          milestone_id: 2,
          milestone_name: "Suggested next step",
          prerequisites: [
            {
              prerequisite_kind_name: "Suggested",
              prerequisite_kind_slug: "suggested",
              prerequisite_milestone_id: 1,
              prerequisite_milestone_name: "Choose Starter",
            },
          ],
          sort_order: 2,
        }),
        milestone({
          milestone_id: 3,
          milestone_name: "Locked objective",
          prerequisites: [
            {
              prerequisite_kind_name: "Story Unlock",
              prerequisite_kind_slug: "story-unlock",
              prerequisite_milestone_id: 1,
              prerequisite_milestone_name: "Choose Starter",
            },
          ],
          sort_order: 3,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    const scopeMilestones = model.scopes[0]?.sections[0]?.milestones;

    expect(scopeMilestones?.[1]).toMatchObject({
      isAvailable: true,
      blockingPrerequisites: [],
    });
    expect(scopeMilestones?.[2]).toMatchObject({
      isAvailable: false,
      blockingPrerequisites: [{ id: 1 }],
    });
  });

  it("previews only completed transitive hard dependents for milestone correction", () => {
    const model = buildStoryProgressModel({
      categories: [category({ milestone_count: 4 })],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({
          completed_at: "2026-01-01T12:00:00Z",
          is_completed: true,
          progress_notes: "Started here.",
          selected_decision_option_id: 11,
          selected_decision_option_label: "Rowlet",
        }),
        milestone({
          completed_at: "2026-01-02T12:00:00Z",
          is_completed: true,
          milestone_id: 2,
          milestone_name: "Required dependent",
          prerequisites: [
            {
              prerequisite_kind_name: "Required",
              prerequisite_kind_slug: "required",
              prerequisite_milestone_id: 1,
              prerequisite_milestone_name: "Choose Starter",
            },
          ],
          sort_order: 2,
        }),
        milestone({
          completed_at: "2026-01-03T12:00:00Z",
          completion_event_id: "10000000-0000-0000-0000-000000000003",
          completion_event_team_snapshot_count: 6,
          is_completed: true,
          milestone_id: 3,
          milestone_name: "Transitive dependent",
          prerequisites: [
            {
              prerequisite_kind_name: "Story Unlock",
              prerequisite_kind_slug: "story-unlock",
              prerequisite_milestone_id: 2,
              prerequisite_milestone_name: "Required dependent",
            },
          ],
          sort_order: 3,
        }),
        milestone({
          completed_at: "2026-01-04T12:00:00Z",
          is_completed: true,
          milestone_id: 4,
          milestone_name: "Suggested branch",
          prerequisites: [
            {
              prerequisite_kind_name: "Suggested",
              prerequisite_kind_slug: "suggested",
              prerequisite_milestone_id: 1,
              prerequisite_milestone_name: "Choose Starter",
            },
          ],
          sort_order: 4,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });
    const target = model.scopes[0]?.sections[0]?.milestones[0];

    expect(target?.incompletionImpact).toEqual({
      affectedMilestones: [
        { id: 1, name: "Choose Starter" },
        { id: 2, name: "Required dependent" },
        { id: 3, name: "Transitive dependent" },
      ],
      decisionCount: 1,
      historyEventCount: 1,
      noteCount: 1,
      snapshotCount: 1,
    });
  });
  it("builds the stamp card from the gym badges and the League chapter", () => {
    const model = buildStoryProgressModel({
      badgeTypes: [
        { id: 12, slug: "grass" },
        { id: 11, slug: "water" },
      ],
      categories: [
        category({ milestone_count: 3 }),
        category({
          category_id: 2,
          category_name: "Pokémon League",
          category_slug: "pokemon-league",
          category_sort_order: 2,
          milestone_count: 2,
        }),
      ],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({ milestone_id: 1 }),
        milestone({
          badge_refs: [{ sprite_slug: "galar-grass-badge", type_id: 12 }],
          completed_at: "2026-02-01T12:00:00Z",
          is_completed: true,
          milestone_id: 2,
          milestone_name: "Grass Badge",
          milestone_type_slug: "gym",
          sort_order: 2,
        }),
        milestone({
          badge_refs: [{ type_id: 11 }],
          milestone_id: 3,
          milestone_name: "Water Badge",
          milestone_type_slug: "gym",
          sort_order: 3,
        }),
        milestone({
          category_id: 2,
          milestone_id: 4,
          milestone_name: "Champion Leon",
          milestone_type_slug: "champion",
        }),
        milestone({
          category_id: 2,
          milestone_id: 5,
          milestone_name: "Elite Four",
          milestone_type_slug: "elite-four",
          sort_order: 2,
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(
      model.scopes[0]?.stamps?.map((stamp) => [
        stamp.name,
        stamp.kind,
        stamp.state,
        stamp.badge,
      ]),
    ).toEqual([
      [
        "Grass Badge",
        "gym",
        "earned",
        {
          imageUrl: "https://assets.test/badges/galar-grass-badge.webp",
          type: "grass",
        },
      ],
      ["Water Badge", "gym", "next", { imageUrl: null, type: "water" }],
      ["Champion Leon", "league", "todo", null],
      ["Elite Four", "league", "todo", null],
    ]);
  });

  it("builds an Alola stamp card from the trials with a Z-Crystal", () => {
    const model = buildStoryProgressModel({
      badgeTypes: [
        { id: 1, slug: "normal" },
        { id: 7, slug: "fighting" },
      ],
      categories: [
        category({ milestone_count: 3 }),
        category({
          category_id: 2,
          category_name: "Pokémon League",
          category_slug: "pokemon-league",
          category_sort_order: 2,
          milestone_count: 1,
        }),
      ],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone({
          badge_refs: [{ sprite_slug: "normalium-z", type_id: 1 }],
          completed_at: "2026-02-01T12:00:00Z",
          is_completed: true,
          milestone_id: 1,
          milestone_name: "Ilima's Trial",
          milestone_type_slug: "trial",
        }),
        milestone({
          badge_refs: [{ type_id: 7 }],
          milestone_id: 2,
          milestone_name: "Hala's Grand Trial",
          milestone_type_slug: "grand-trial",
          sort_order: 2,
        }),
        milestone({
          milestone_id: 3,
          milestone_name: "Ilima's Bonus Trial",
          milestone_type_slug: "trial",
          sort_order: 3,
        }),
        milestone({
          category_id: 2,
          milestone_id: 4,
          milestone_name: "Elite Four Hala",
          milestone_type_slug: "elite-four",
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(
      model.scopes[0]?.stamps?.map((stamp) => [
        stamp.name,
        stamp.kind,
        stamp.state,
        stamp.badge,
      ]),
    ).toEqual([
      [
        "Ilima's Trial",
        "trial",
        "earned",
        {
          imageUrl: "https://assets.test/badges/normalium-z.webp",
          isWide: true,
          type: "normal",
        },
      ],
      [
        "Hala's Grand Trial",
        "grand-trial",
        "next",
        { imageUrl: null, isWide: true, type: "fighting" },
      ],
      ["Elite Four Hala", "league", "todo", null],
    ]);
  });

  it("has no stamp card for a scope without gyms", () => {
    const model = buildStoryProgressModel({
      badgeTypes: [],
      categories: [category()],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [milestone()],
      snapshotEvents: [],
      subjects: [],
    });

    expect(model.scopes[0]?.stamps).toBeNull();
  });
});

describe("findStoryMilestone", () => {
  it("finds a milestone by id in any section, or null", () => {
    const model = buildStoryProgressModel({
      categories: [
        category({ category_id: 2, category_slug: "post-game" }),
        category(),
      ],
      badgeTypes: [],
      placePokemon: [],
      placeSlugs: [],
      steps: [],
      decisionForms: [],
      formTypeSlugs: {},
      milestones: [
        milestone(),
        milestone({
          category_id: 2,
          milestone_id: 7,
          milestone_name: "Rematch",
        }),
      ],
      snapshotEvents: [],
      subjects: [],
    });

    expect(findStoryMilestone(model, 7)?.name).toBe("Rematch");
    expect(findStoryMilestone(model, 99)).toBeNull();
  });
});
