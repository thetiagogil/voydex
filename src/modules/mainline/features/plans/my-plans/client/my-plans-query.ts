import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import type {
  MyPlan,
  MyPlanMember,
} from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import { uniqueNumberIds } from "@/shared/utils/collections";
import type { MainlinePageRead } from "@/modules/mainline/shared/client/use-local-page-data";

/*
 * Plans: every Plan with its version group, who follows it and its six
 * Pokémon (each tinted by its primary type, read at the Plan's generation).
 */
export const getMyPlansPageData = async (): Promise<MyPlan[]> => {
  const supabase = await getLocalQueryClient();
  const userId = await getSignedInTrainerId(supabase);
  const plansResult = await supabase
    .schema("views")
    .from("mainline_team_plan_summary")
    .select(
      "game_slug, generation_id, is_either_version, linked_play_count, member_count, status_slug, team_plan_id, team_plan_name, updated_at, version_group_id, version_group_name, version_group_slug",
    )
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });

  if (plansResult.error) {
    throw new Error("Unable to load your Plans.");
  }

  const plans = plansResult.data ?? [];
  const planIds = plans.flatMap((plan) =>
    plan.team_plan_id ? [plan.team_plan_id] : [],
  );

  if (!planIds.length) {
    return [];
  }

  const membersResult = await supabase
    .schema("views")
    .from("mainline_team_plan_detail")
    .select(
      "slot, target_form_id, target_form_name, target_species_name, target_form_slug, team_plan_id",
    )
    .in("team_plan_id", planIds)
    .order("slot");

  if (membersResult.error) {
    throw new Error("Unable to load your Plans' Pokémon.");
  }

  const members = membersResult.data ?? [];
  const formIds = uniqueNumberIds(
    members.map((member) => member.target_form_id),
  );
  const [attributesResult, typesResult, gamesResult] = await Promise.all([
    formIds.length
      ? supabase
          .schema("reference")
          .from("pokemon_attributes")
          .select("form_id, generation_start_id, primary_type_id")
          .in("form_id", formIds)
          .order("generation_start_id", { ascending: false })
      : null,
    supabase.schema("reference").from("types").select("id, slug"),
    /* Each game's first version, for its cover: a Plan may be for the other. */
    supabase
      .schema("reference")
      .from("games")
      .select("name, slug, version_group_id")
      .in(
        "version_group_id",
        uniqueNumberIds(plans.map((plan) => plan.version_group_id)),
      )
      .order("sort_order")
      .order("id"),
  ]);

  /* A missing tint falls back to neutral; it never hides a Plan. */
  const attributes = attributesResult?.error
    ? []
    : (attributesResult?.data ?? []);
  const typeSlugById = new Map(
    (typesResult.error ? [] : typesResult.data).map((type) => [
      type.id,
      type.slug,
    ]),
  );

  /* Each game's versions, in order, and each version's short name. */
  const gameSlugsByGroup = new Map<number, string[]>();
  const gameNameBySlug = new Map<string, string>();

  for (const game of gamesResult.error ? [] : gamesResult.data) {
    gameNameBySlug.set(game.slug, getGameShortName(game.name));
    gameSlugsByGroup.set(game.version_group_id, [
      ...(gameSlugsByGroup.get(game.version_group_id) ?? []),
      game.slug,
    ]);
  }

  return plans.flatMap((plan): MyPlan[] => {
    if (!plan.team_plan_id) return [];

    const planMembers = members
      .filter((member) => member.team_plan_id === plan.team_plan_id)
      .map((member): MyPlanMember => {
        const attribute = attributes.find(
          (row) =>
            row.form_id === member.target_form_id &&
            (plan.generation_id === null ||
              row.generation_start_id <= plan.generation_id),
        );

        return {
          formSlug: member.target_form_slug ?? "",
          imageUrl: getPokemonFormImageUrl({
            name: member.target_form_name ?? member.target_species_name ?? "",
            slug: member.target_form_slug,
          }),
          name: member.target_species_name ?? "Pokémon",
          slot: member.slot ?? 0,
          typeSlug: attribute
            ? (typeSlugById.get(attribute.primary_type_id) ?? null)
            : null,
        };
      });

    const groupSlugs =
      plan.version_group_id === null
        ? []
        : (gameSlugsByGroup.get(plan.version_group_id) ?? []);

    return [
      {
        coverGameSlugs: groupSlugs.length
          ? groupSlugs.slice(0, 2)
          : plan.game_slug
            ? [plan.game_slug]
            : [],
        gameSlug: groupSlugs[0] || plan.game_slug,
        id: plan.team_plan_id,
        isArchived: plan.status_slug === "archived",
        linkedPlayCount: plan.linked_play_count ?? 0,
        memberCount: plan.member_count ?? planMembers.length,
        members: planMembers,
        name: plan.team_plan_name ?? "Untitled Plan",
        updatedAt: plan.updated_at,
        versionGroupName: plan.version_group_name ?? "Unknown game",
        versionGameName:
          plan.is_either_version === false && plan.game_slug
            ? (gameNameBySlug.get(plan.game_slug) ?? null)
            : null,
        versionGameSlug:
          plan.is_either_version === false ? plan.game_slug : null,
        versionGroupSlug: plan.version_group_slug ?? "",
      },
    ];
  });
};

/* Plans' read, both views. */
export const myPlansPageRead: MainlinePageRead<MyPlan[]> = {
  key: "plans",
  read: getMyPlansPageData,
};
