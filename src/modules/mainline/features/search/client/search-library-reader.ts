import type { SearchLibrary } from "@/modules/mainline/features/search/data/search-model";
import type { LocalQueryClient } from "@/platform/local-db/local-db-context";
import { readLocalClaims } from "@/platform/local-db/local-claims";

const empty: SearchLibrary = { plans: [], plays: [] };

/* Each Play's names of one kind (its rules, its tags), by the Play's id. */
const namesByPlay = (
  links: readonly { id: string; playId: string }[],
  nameById: ReadonlyMap<string, string>,
) => {
  const names = new Map<string, string[]>();

  for (const link of links) {
    const name = nameById.get(link.id);

    if (!name) continue;

    const ofPlay = names.get(link.playId);

    if (ofPlay) {
      ofPlay.push(name);
    } else {
      names.set(link.playId, [name]);
    }
  }

  return names;
};

/*
 * Your Plays and Plans still in the library, as search finds them: each
 * Play with its game, its rules and its tags, each Plan with its game,
 * latest first. Nothing when no trainer is on this device.
 */
export const readSearchLibrary = async (
  client: LocalQueryClient,
): Promise<SearchLibrary> => {
  const claims = await readLocalClaims(client);
  const userId = claims?.data?.claims?.sub;

  if (!userId) return empty;

  const [plays, plans, rules, playRules, tags, playTags] = await Promise.all([
    client
      .schema("views")
      .from("mainline_play_summary")
      .select(
        "game_name, game_slug, play_id, play_name, status_name, trainer_name, version_group_slug",
      )
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("updated_at", { ascending: false }),
    client
      .schema("views")
      .from("mainline_team_plan_summary")
      .select("member_count, team_plan_id, team_plan_name, version_group_name")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("updated_at", { ascending: false }),
    client
      .schema("gameplay")
      .from("mainline_challenge_rules")
      .select("id, name"),
    client
      .schema("gameplay")
      .from("mainline_play_challenge_rules")
      .select("challenge_rule_id, play_id"),
    client.from("tags").select("id, name").eq("user_id", userId),
    client
      .schema("gameplay")
      .from("mainline_play_tags")
      .select("tag_id, play_id")
      .eq("user_id", userId),
  ]);

  if (
    plays.error ||
    plans.error ||
    rules.error ||
    playRules.error ||
    tags.error ||
    playTags.error
  ) {
    throw new Error("Unable to load your Plays and Plans for search.");
  }

  const rulesByPlay = namesByPlay(
    playRules.data.map((link) => ({
      id: link.challenge_rule_id,
      playId: link.play_id,
    })),
    new Map(rules.data.map((rule) => [rule.id, rule.name])),
  );
  const tagsByPlay = namesByPlay(
    playTags.data.map((link) => ({ id: link.tag_id, playId: link.play_id })),
    new Map(tags.data.map((tag) => [tag.id, tag.name])),
  );

  return {
    plans: plans.data.flatMap((plan) =>
      plan.team_plan_id && plan.team_plan_name && plan.version_group_name
        ? [
            {
              id: plan.team_plan_id,
              memberCount: plan.member_count ?? 0,
              name: plan.team_plan_name,
              versionGroupName: plan.version_group_name,
            },
          ]
        : [],
    ),
    plays: plays.data.flatMap((play) =>
      play.play_id &&
      play.play_name &&
      play.game_name &&
      play.game_slug &&
      play.version_group_slug
        ? [
            {
              gameName: play.game_name,
              gameSlug: play.game_slug,
              id: play.play_id,
              name: play.play_name,
              rules: rulesByPlay.get(play.play_id) ?? [],
              statusName: play.status_name,
              tags: tagsByPlay.get(play.play_id) ?? [],
              trainerName: play.trainer_name,
              versionGroupSlug: play.version_group_slug,
            },
          ]
        : [],
    ),
  };
};
