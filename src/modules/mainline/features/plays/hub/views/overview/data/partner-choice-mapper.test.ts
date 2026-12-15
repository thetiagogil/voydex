import { describe, expect, it } from "vitest";

import type { OverviewMilestone } from "./overview-milestones-mapper";
import {
  buildOverviewPartnerChoice,
  findOverviewPartnerMilestone,
  findPendingPartnerMilestone,
} from "./partner-choice-mapper";

const milestone = (overrides: Partial<OverviewMilestone>): OverviewMilestone =>
  ({
    badge_refs: [],
    category_id: 1,
    category_name: "Story",
    completed_at: null,
    decision_options: [],
    description: null,
    is_completed: false,
    is_required_for_completion: true,
    milestone_id: 1,
    milestone_name: "Milestone",
    milestone_type_name: "Story",
    milestone_type_slug: "story",
    prerequisites: [],
    selected_decision_option_id: null,
    sort_order: 1,
    version_group_id: 20,
    ...overrides,
  }) as OverviewMilestone;

const partner = milestone({
  decision_options: [
    {
      decision_option_id: 11,
      label: "Grookey",
      pokemon_form_id: 810,
      pokemon_species_id: 810,
      pokemon_species_name: "Grookey",
    },
    {
      decision_option_id: 12,
      label: "Scorbunny",
      pokemon_form_id: 813,
      pokemon_species_id: 813,
      pokemon_species_name: "Scorbunny",
    },
  ],
  milestone_id: 1,
  milestone_name: "Choose your partner",
});
const gym = milestone({ milestone_id: 2, milestone_name: "Grass Badge" });

describe("partner choice", () => {
  it("is the base game's first milestone when that is a choice of Pokémon", () => {
    expect(findOverviewPartnerMilestone([partner, gym], 20)?.milestone_id).toBe(
      1,
    );
    expect(findOverviewPartnerMilestone([partner, gym], 99)).toBeNull();
  });

  it("is none in a game that hands you your partner, whatever it lets you choose later", () => {
    /* Yellow: Pikachu is given, and the fossils come after the first badge. */
    const receivePikachu = milestone({ milestone_id: 3 });
    const fossil = { ...partner, milestone_id: 4, milestone_name: "Fossil" };

    expect(
      findOverviewPartnerMilestone([receivePikachu, gym, fossil], 20),
    ).toBeNull();
    expect(
      findPendingPartnerMilestone([receivePikachu, gym, fossil], 20),
    ).toBeNull();
  });

  it("is still to choose only while it is the next objective", () => {
    expect(findPendingPartnerMilestone([partner, gym], 20)?.milestone_id).toBe(
      1,
    );
    /* Recorded, with its decision or (through a later milestone) without. */
    expect(
      findPendingPartnerMilestone(
        [
          { ...partner, is_completed: true, selected_decision_option_id: 11 },
          gym,
        ],
        20,
      ),
    ).toBeNull();
    expect(
      findPendingPartnerMilestone(
        [
          { ...partner, is_completed: true },
          { ...gym, is_completed: true },
        ],
        20,
      ),
    ).toBeNull();
  });

  it("draws each option with its art and types at the Play's generation", () => {
    const choice = buildOverviewPartnerChoice({
      formRows: {
        attributes: [
          {
            form_id: 810,
            generation_start_id: 8,
            primary_type_id: 12,
            secondary_type_id: null,
          },
        ],
        forms: [{ id: 810, name: "Grookey", slug: "grookey" }],
        types: [{ id: 12, name: "Grass", slug: "grass" }],
      },
      milestone: partner,
    });

    expect(choice?.milestoneId).toBe(1);
    expect(choice?.options[0]).toMatchObject({
      name: "Grookey",
      primaryType: { slug: "grass" },
    });
    expect(choice?.options[0]?.imageUrl).toContain("grookey");
    expect(choice?.options[1]).toMatchObject({
      imageUrl: null,
      name: "Scorbunny",
      primaryType: null,
    });
  });
});
