import { describe, expect, it } from "vitest";

import { buildEdge } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import { readMainlinePlayTeamPlanGuide } from "./team-plan-guide-reader";

type Result = { data: unknown; error: unknown };

/* A client that answers by table, whatever the order of the reads. */
const clientOf = (tables: Record<string, Result>) => {
  const read: string[] = [];
  const queryOf = (table: string) => {
    read.push(table);
    const result = tables[table] ?? { data: [], error: null };
    const query = {
      eq: () => query,
      in: () => query,
      order: () => query,
      range: () => query,
      select: () => query,
      then: (onFulfilled: (value: Result) => unknown) =>
        Promise.resolve(result).then(onFulfilled),
    };

    return query;
  };

  return {
    client: {
      schema: () => ({ from: queryOf }),
    } as unknown as ServerSupabaseClient,
    read,
  };
};

const forms = {
  data: [
    { id: 1, name: "Magnemite", slug: "magnemite" },
    { id: 2, name: "Magneton", slug: "magneton" },
    { id: 3, name: "Magnezone", slug: "magnezone" },
  ],
  error: null,
};
const place = (formId: number, gameId: number | null, name: string) => ({
  encounter_ways: { name: "Tall grass", sort_order: 1 },
  form_id: formId,
  game_id: gameId,
  level_max: 30,
  level_min: 28,
  locations: { name },
});

/* Magneton into Magnezone: a place in Generations 4 to 7, a stone in 8. */
const edges = [
  buildEdge(1, 2, {
    requirements: [{ mark: "levelUp", text: "Level 30" }],
    introduced_generation_id: 1,
  }),
  buildEdge(2, 3, {
    requirements: [{ mark: "levelUp", text: "Level up at Chargestone Cave" }],
    introduced_generation_id: 5,
  }),
  buildEdge(2, 3, {
    requirements: [{ mark: "item", text: "Use a Thunder Stone" }],
    introduced_generation_id: 8,
  }),
];

const read = (tables: Record<string, Result>, generationId = 8) =>
  readMainlinePlayTeamPlanGuide(clientOf(tables).client, {
    edges,
    gameId: 40,
    generationId,
    plannedFormIds: [3],
    versionGroupId: 20,
  });

describe("readMainlinePlayTeamPlanGuide", () => {
  it("keeps only the evolutions in force in the Play's game", async () => {
    const sword = await read({ pokemon_forms: forms });
    const platinum = await read({ pokemon_forms: forms }, 5);

    expect(
      sword?.edges
        .filter((edge) => edge.to_form_id === 3)
        .map((edge) => edge.requirements),
    ).toEqual([[{ mark: "item", text: "Use a Thunder Stone" }]]);
    expect(
      platinum?.edges
        .filter((edge) => edge.to_form_id === 3)
        .map((edge) => edge.requirements),
    ).toEqual([[{ mark: "levelUp", text: "Level up at Chargestone Cave" }]]);
  });

  it("names the target and every stage before it, and where this game has them", async () => {
    const guide = await read({
      pokemon_encounters: {
        data: [
          place(1, null, "Route 6"),
          place(1, 40, "Lake of Outrage"),
          /* The other game's own: not this Play's. */
          place(2, 41, "Giant's Cap"),
        ],
        error: null,
      },
      pokemon_forms: forms,
    });

    expect(guide?.read).toBe(true);
    expect([...(guide?.forms.keys() ?? [])]).toEqual([1, 2, 3]);
    expect(guide?.spots.map((spot) => spot.place)).toEqual([
      "Route 6",
      "Lake of Outrage",
    ]);
  });

  it("gives null when a read fails, so nothing claims the game lacks it", async () => {
    expect(
      await read({ pokemon_forms: { data: null, error: new Error("no") } }),
    ).toBeNull();
    expect(
      await read({
        pokemon_encounters: { data: null, error: new Error("no") },
        pokemon_forms: forms,
      }),
    ).toBeNull();
  });

  it("reads nothing without a target", async () => {
    const { client, read: tables } = clientOf({});

    await expect(
      readMainlinePlayTeamPlanGuide(client, {
        edges,
        gameId: 40,
        generationId: 8,
        plannedFormIds: [],
        versionGroupId: 20,
      }),
    ).resolves.toMatchObject({ read: true, spots: [] });
    expect(tables).toEqual([]);
  });
});
