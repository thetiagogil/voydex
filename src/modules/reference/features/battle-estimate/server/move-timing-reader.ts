import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import { toMoveTiming } from "../domain/legends-za-rules";
import type { BattleMoveTiming } from "../types";

/*
 * Each move's timing in a game whose battles play out in real time
 * (Legends: Z-A), by the move's slug: its cooldown, wind-up, execution,
 * hits and effect time. Empty for any other game; a failed read throws.
 */
export const readMoveTimings = async (
  supabase: ServerSupabaseClient,
  versionGroupId: number | null,
): Promise<ReadonlyMap<string, BattleMoveTiming>> => {
  if (versionGroupId === null) {
    return new Map();
  }

  const result = await supabase
    .schema("reference")
    .from("move_real_time_attributes")
    .select(
      "move_id, cooldown_seconds, wind_up_frames, execution_frames, hits, effect_seconds",
    )
    .eq("version_group_id", versionGroupId);

  if (result.error) {
    throw new Error("Unable to load the game's move cooldowns.");
  }

  const rows = result.data ?? [];

  if (!rows.length) {
    return new Map();
  }

  const movesResult = await supabase
    .schema("reference")
    .from("moves")
    .select("id, slug")
    .in(
      "id",
      rows.map((row) => row.move_id),
    );

  if (movesResult.error) {
    throw new Error("Unable to load the game's move cooldowns.");
  }

  const slugById = new Map(
    (movesResult.data ?? []).map((move) => [move.id, move.slug]),
  );
  const timingsByMove = new Map<string, BattleMoveTiming>();

  for (const row of rows) {
    const slug = slugById.get(row.move_id);

    if (slug) {
      timingsByMove.set(
        slug,
        toMoveTiming({
          cooldownSeconds: row.cooldown_seconds,
          effectSeconds:
            row.effect_seconds === null ? null : Number(row.effect_seconds),
          executionFrames: row.execution_frames,
          hits: row.hits,
          windUpFrames: row.wind_up_frames,
        }),
      );
    }
  }

  return timingsByMove;
};
