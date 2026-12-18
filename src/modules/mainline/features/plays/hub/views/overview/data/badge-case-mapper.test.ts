import { describe, expect, it } from "vitest";

import {
  buildMainlinePlayBadgeCase,
  getBadgeByMilestoneId,
  type MainlinePlayBadgeCaseMilestone,
} from "./badge-case-mapper";

const milestone = (
  overrides: Partial<MainlinePlayBadgeCaseMilestone>,
): MainlinePlayBadgeCaseMilestone => ({
  badge_refs: [],
  completed_at: null,
  description: null,
  is_completed: false,
  milestone_id: 1,
  milestone_name: "Milestone",
  milestone_type_slug: "gym",
  version_group_id: 1,
  ...overrides,
});

describe("buildMainlinePlayBadgeCase", () => {
  it("has no badge case when the game has no gyms", () => {
    expect(
      buildMainlinePlayBadgeCase({
        milestones: [milestone({ milestone_type_slug: "champion" })],
        types: [],
      }),
    ).toBeNull();
  });

  it("orders gyms, then the League stamp, and marks the next one", () => {
    const badgeCase = buildMainlinePlayBadgeCase({
      milestones: [
        milestone({
          badge_refs: [{ sprite_slug: "galar-grass-badge", type_id: 12 }],
          completed_at: "2026-08-12T10:00:00Z",
          is_completed: true,
          milestone_id: 1,
          milestone_name: "Grass Badge",
        }),
        milestone({
          badge_refs: [{ type_id: 10 }],
          milestone_id: 2,
          milestone_name: "Water Badge",
        }),
        milestone({
          milestone_id: 3,
          milestone_name: "Become Champion",
          milestone_type_slug: "champion",
        }),
      ],
      types: [
        { id: 10, slug: "water" },
        { id: 12, slug: "grass" },
      ],
    });

    expect(badgeCase).toMatchObject({
      earnedGymCount: 1,
      gymCount: 2,
      lastEarnedAt: "2026-08-12T10:00:00Z",
      nextName: "Water Badge",
    });
    expect(
      badgeCase?.stamps.map((stamp) => [stamp.kind, stamp.state, stamp.badge]),
    ).toEqual([
      [
        "gym",
        "earned",
        {
          imageUrl: "https://assets.test/badges/galar-grass-badge.webp",
          type: "grass",
        },
      ],
      ["gym", "next", { imageUrl: null, type: "water" }],
      ["league", "todo", null],
    ]);
  });

  it("stamps Alola's trials and Grand Trials in their Z-Crystal's type", () => {
    const badgeCase = buildMainlinePlayBadgeCase({
      milestones: [
        milestone({
          badge_refs: [{ sprite_slug: "normalium-z", type_id: 1 }],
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
        }),
        milestone({
          milestone_id: 3,
          milestone_name: "Ilima's Bonus Trial",
          milestone_type_slug: "trial",
        }),
        milestone({
          milestone_id: 4,
          milestone_name: "Professor Kukui",
          milestone_type_slug: "champion",
        }),
      ],
      types: [
        { id: 1, slug: "normal" },
        { id: 7, slug: "fighting" },
      ],
    });

    expect(
      badgeCase?.stamps.map((stamp) => [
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
      ["Professor Kukui", "league", "todo", null],
    ]);
  });

  it("keeps a DLC champion out of the League stamp", () => {
    const badgeCase = buildMainlinePlayBadgeCase({
      milestones: [
        milestone({ milestone_id: 1, milestone_name: "Grass Badge" }),
        milestone({
          milestone_id: 2,
          milestone_name: "Become Champion",
          milestone_type_slug: "champion",
        }),
        milestone({
          milestone_id: 3,
          milestone_name: "DLC Champion",
          milestone_type_slug: "champion",
          version_group_id: 2,
        }),
      ],
      types: [],
    });

    expect(badgeCase?.stamps.map((stamp) => stamp.name)).toEqual([
      "Grass Badge",
      "Become Champion",
    ]);
  });

  it("keeps the League stamp where the journey reaches it", () => {
    const badgeCase = buildMainlinePlayBadgeCase({
      milestones: [
        milestone({ milestone_id: 1, milestone_name: "Rising Badge" }),
        milestone({
          milestone_id: 2,
          milestone_name: "Champion Lance",
          milestone_type_slug: "champion",
        }),
        milestone({ milestone_id: 3, milestone_name: "Boulder Badge" }),
      ],
      types: [],
    });

    expect(badgeCase?.stamps.map((stamp) => stamp.name)).toEqual([
      "Rising Badge",
      "Champion Lance",
      "Boulder Badge",
    ]);
    expect(badgeCase?.gymCount).toBe(2);
  });
});

describe("getBadgeByMilestoneId", () => {
  it("maps gym milestones to their badge and skips the rest", () => {
    expect(
      getBadgeByMilestoneId({
        milestones: [
          milestone({
            badge_refs: [{ sprite_slug: "cascade-badge", type_id: 10 }],
            milestone_id: 1,
          }),
          milestone({
            badge_refs: [{ type_id: 10 }],
            milestone_id: 2,
            milestone_type_slug: "champion",
          }),
          milestone({ badge_refs: [{ type_id: 99 }], milestone_id: 3 }),
        ],
        types: [
          { id: 10, slug: "water" },
          { id: 99, slug: "not-a-type" },
        ],
      }),
    ).toEqual(
      new Map([
        [
          1,
          {
            imageUrl: "https://assets.test/badges/cascade-badge.webp",
            type: "water",
          },
        ],
      ]),
    );
  });
});
