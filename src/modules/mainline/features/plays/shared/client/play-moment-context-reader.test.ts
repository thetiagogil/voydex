import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import {
  addTestGameData,
  addTestMilestones,
  createTestDevice,
} from "@/platform/local-db/local-db-test-support";
import { createLocalQueryClient } from "@/platform/local-db/local-query-client";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import {
  readMainlinePlayMomentContext,
  readMainlinePlayMomentContexts,
  type PlayMomentContextRequest,
} from "./play-moment-context-reader";

const ice = "10000000-0000-4000-8000-000000000001";
const shadow = "10000000-0000-4000-8000-000000000002";

const recorded = (milestoneId: number) =>
  ({
    milestone_id: milestoneId,
    pokemon_refs: [],
    team_snapshots: [],
  }) as unknown as MainlinePlayTimelineEvent;

/*
 * Two Plays of one game that chose differently at Brock (101), and whose
 * Calyrex at Misty's milestone (103) follows that choice.
 */
const requests: PlayMomentContextRequest[] = [
  { events: [recorded(101), recorded(103)], generationId: 1, playId: ice },
  { events: [recorded(103)], generationId: 1, playId: shadow },
];

describe("readMainlinePlayMomentContexts", () => {
  let db: PGlite;
  let client: ServerSupabaseClient;

  beforeAll(async () => {
    db = await createTestDevice();
    await addTestGameData(db);
    await addTestMilestones(db);
    client = createLocalQueryClient(db);
    await db.exec(`
      SET session_replication_role = replica;
      INSERT INTO reference.types (id, slug, name, introduced_generation_id, sort_order)
        VALUES (15, 'ice', 'Ice', 1, 15), (8, 'ghost', 'Ghost', 1, 8);
      INSERT INTO reference.pokemon_forms (id, species_id, slug, name, introduced_generation_id, form_order)
        VALUES (1, 898, 'calyrex-ice', 'Calyrex (Ice Rider)', 1, 1),
          (2, 898, 'calyrex-shadow', 'Calyrex (Shadow Rider)', 1, 2);
      INSERT INTO reference.pokemon_attributes (species_id, form_id, generation_start_id, primary_type_id, base_hp, base_attack, base_defense, base_special_attack, base_special_defense, base_speed)
        VALUES (898, 1, 1, 15, 1, 1, 1, 1, 1, 1), (898, 2, 1, 8, 1, 1, 1, 1, 1, 1);
      INSERT INTO tracking.mainline_milestone_decision_options (id, milestone_id, slug, label, sort_order)
        VALUES (11, 101, 'glastrier', 'Glastrier', 1),
          (12, 101, 'spectrier', 'Spectrier', 2);
      INSERT INTO tracking.mainline_opponents (id, version_group_id, slug, name, opponent_role, sort_order)
        VALUES (7, 1, 'calyrex', 'Calyrex', 'legendary', 1);
      INSERT INTO tracking.mainline_battles (id, version_group_id, opponent_id, milestone_id, sort_order)
        VALUES (70, 1, 7, 103, 1);
      INSERT INTO tracking.mainline_opponent_team_members (battle_id, version_group_id, decision_milestone_id, decision_option_slug, slot, species_id, form_id, level)
        VALUES (70, 1, 101, 'glastrier', 1, 898, 1, 80),
          (70, 1, 101, 'spectrier', 1, 898, 2, 80);
      INSERT INTO gameplay.mainline_plays (id, user_id, game_id, version_group_id, name)
        VALUES ('${ice}', auth.uid(), 1, 1, 'Ice'),
          ('${shadow}', auth.uid(), 1, 1, 'Shadow');
      INSERT INTO gameplay.mainline_play_milestone_decisions (play_id, milestone_id, decision_option_id)
        VALUES ('${ice}', 101, 11), ('${shadow}', 101, 12);
      SET session_replication_role = origin;
    `);
  });

  afterAll(() => db.close());

  it("gives each Play its own milestones and who they were about", async () => {
    const contexts = await readMainlinePlayMomentContexts(client, requests);
    const metAt = (playId: string) =>
      contexts
        .get(playId)
        ?.milestoneById.map(([id, milestone]) => [
          id,
          milestone.opponents.map(({ pokemon }) => pokemon?.typeSlugs),
        ]);

    expect(metAt(ice)?.sort()).toEqual([
      [101, []],
      [103, [["ice"]]],
    ]);
    expect(metAt(shadow)).toEqual([[103, [["ghost"]]]]);

    /* The same as each Play read alone, as its History does. */
    for (const request of requests) {
      expect(contexts.get(request.playId)).toEqual(
        await readMainlinePlayMomentContext(client, request),
      );
    }
  });

  it("asks the device once, however many Plays there are", async () => {
    const query = vi.spyOn(db, "query");

    await readMainlinePlayMomentContexts(client, requests.slice(0, 1));

    const one = query.mock.calls.length;

    query.mockClear();
    await readMainlinePlayMomentContexts(client, requests);

    expect(query.mock.calls.length).toBe(one);
    query.mockRestore();
  });

  it("reads nothing for no Plays", async () => {
    await expect(readMainlinePlayMomentContexts(client, [])).resolves.toEqual(
      new Map(),
    );
  });
});
