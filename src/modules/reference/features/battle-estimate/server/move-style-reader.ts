import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

import type { BattleMoveStyles, MoveStyleSlug } from "../types";

const moveStyleSlugs: readonly MoveStyleSlug[] = [
  "standard",
  "agile",
  "strong",
];

const isMoveStyleSlug = (value: string): value is MoveStyleSlug =>
  moveStyleSlugs.includes(value as MoveStyleSlug);

const toShare = (percent: number | null) =>
  percent === null ? null : percent / 100;

/*
 * Each move's numbers in every style of a game that has move styles
 * (Legends: Arceus), by the move's slug. Empty for any other game; a failed
 * read throws.
 */
export const readMoveStyles = async (
  supabase: ServerSupabaseClient,
  versionGroupId: number | null,
): Promise<ReadonlyMap<string, BattleMoveStyles>> => {
  if (versionGroupId === null) {
    return new Map();
  }

  const result = await supabase
    .schema("reference")
    .from("move_style_attributes")
    .select(
      "move_id, style, power, accuracy, user_wait, target_wait, effect_chance, effect_turns, crit_stage, damage_hp_percent, max_hp_percent",
    )
    .eq("version_group_id", versionGroupId);

  if (result.error) {
    throw new Error("Unable to load the game's move styles.");
  }

  const rows = result.data ?? [];

  if (!rows.length) {
    return new Map();
  }

  const movesResult = await supabase
    .schema("reference")
    .from("moves")
    .select("id, slug")
    .in("id", [...new Set(rows.map((row) => row.move_id))]);

  if (movesResult.error) {
    throw new Error("Unable to load the game's move styles.");
  }

  const slugById = new Map(
    (movesResult.data ?? []).map((move) => [move.id, move.slug]),
  );
  const stylesByMove = new Map<string, BattleMoveStyles>();

  for (const row of rows) {
    const slug = slugById.get(row.move_id);

    if (!slug || !isMoveStyleSlug(row.style)) {
      continue;
    }

    const styles = stylesByMove.get(slug) ?? {};

    styles[row.style] = {
      accuracy: row.accuracy,
      critStage: row.crit_stage,
      damageHpShare: toShare(row.damage_hp_percent),
      effectChance: row.effect_chance,
      effectTurns: row.effect_turns,
      maxHpShare: toShare(row.max_hp_percent),
      power: row.power,
      targetWait: row.target_wait,
      userWait: row.user_wait,
    };
    stylesByMove.set(slug, styles);
  }

  return stylesByMove;
};
