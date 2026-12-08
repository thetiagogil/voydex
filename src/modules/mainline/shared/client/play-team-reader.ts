import type { PlayTeam } from "@/modules/mainline/shared/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getFormTypeSlugs } from "@/modules/reference/features/pokemon/data/form-type-slugs";
import { readFormTypeSource } from "@/modules/reference/features/pokemon/server/form-type-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

const readFailure = "Unable to load those Plays.";

/*
 * Plays by name, each with its current team: its active Pokémon by slot,
 * with their types as they stood in that Play's generation (Clefairy is
 * Normal in Red). Plays you can't read are left out.
 */
export const readPlayTeams = async (
  supabase: ServerSupabaseClient,
  playIds: readonly string[],
): Promise<PlayTeam[]> => {
  const ids = [...new Set(playIds)];

  if (!ids.length) {
    return [];
  }

  const [playsResult, teamResult] = await Promise.all([
    supabase
      .schema("gameplay")
      .from("mainline_plays")
      .select("id, name, version_group_id")
      .in("id", ids),
    supabase
      .schema("views")
      .from("mainline_play_team_detail")
      .select(
        "form_id, form_name, form_slug, is_shiny, nickname, play_id, slot, species_name",
      )
      .in("play_id", ids)
      .eq("roster_state_slug", "active")
      .order("slot", { ascending: true, nullsFirst: false }),
  ]);

  if (playsResult.error || teamResult.error) {
    throw new Error(readFailure);
  }

  const plays = playsResult.data ?? [];
  const team = teamResult.data ?? [];
  const groupIds = [...new Set(plays.map((play) => play.version_group_id))];
  const [types, groupsResult] = await Promise.all([
    readFormTypeSource(
      supabase,
      team.map((member) => member.form_id),
    ),
    supabase
      .schema("reference")
      .from("version_groups")
      .select("id, generation_id")
      .in("id", groupIds),
  ]);

  if (groupsResult.error) {
    throw new Error(readFailure);
  }

  const generationByGroup = new Map(
    (groupsResult.data ?? []).map((group) => [group.id, group.generation_id]),
  );

  return plays
    .map((play) => ({
      members: team
        .filter((member) => member.play_id === play.id && member.slot !== null)
        .map((member) => ({
          imageUrl: getPlayTeamMemberImageUrl(member),
          name: getPlayTeamMemberName(member),
          slot: member.slot ?? 0,
          typeSlugs: getFormTypeSlugs(
            types,
            member.form_id,
            generationByGroup.get(play.version_group_id) ?? null,
          ),
        })),
      playId: play.id,
      playName: play.name,
    }))
    .sort((left, right) => left.playName.localeCompare(right.playName));
};
