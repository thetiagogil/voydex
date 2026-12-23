import { getSignedInTrainerId } from "@/modules/mainline/shared/client/signed-in-trainer";
import type {
  MyPlan,
  MyPlanMember,
} from "@/modules/mainline/features/plans/my-plans/data/my-plans-model";
import { toPlanMoveSlots } from "@/modules/mainline/features/plans/planner/utils/plan-move-slots";
import { toPlanGender } from "@/modules/mainline/features/plans/utils/plan-gender";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { getFormTypeSlugs } from "@/modules/reference/features/pokemon/data/form-type-slugs";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { readFormTypeSource } from "@/modules/reference/features/pokemon/server/form-type-reader";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import type { MainlinePageRead } from "@/modules/mainline/shared/client/use-local-page-data";

/*
 * Plans: every Plan with its version group, who follows it and its six
 * Pokémon (each with its types, read at the Plan's generation).
 */
export const getMyPlansPageData = async (): Promise<MyPlan[]> => {
  const supabase = await getLocalQueryClient();
  const userId = await getSignedInTrainerId(supabase);
  const plansResult = await supabase
    .schema("views")
    .from("mainline_team_plan_summary")
    .select(
      "game_id, game_slug, generation_id, linked_play_count, member_count, status_slug, team_plan_id, team_plan_name, updated_at, version_group_id, version_group_name, version_group_slug",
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
      "ability_id, gender, held_item_id, moves, nature_id, slot, target_form_id, target_form_name, target_species_name, target_form_slug, team_plan_id",
    )
    .in("team_plan_id", planIds)
    .order("slot");

  if (membersResult.error) {
    throw new Error("Unable to load your Plans' Pokémon.");
  }

  const members = membersResult.data ?? [];
  const [types, gamesResult] = await Promise.all([
    /* A missing tint falls back to neutral; it never hides a Plan. */
    readFormTypeSource(
      supabase,
      members.map((member) => member.target_form_id),
    ),
    /* The versions the Plans are for, for their names. */
    supabase
      .schema("reference")
      .from("games")
      .select("name, slug")
      .in(
        "slug",
        plans.flatMap((plan) => (plan.game_slug ? [plan.game_slug] : [])),
      ),
  ]);

  const gameNameBySlug = new Map(
    (gamesResult.error ? [] : gamesResult.data).map((game) => [
      game.slug,
      game.name,
    ]),
  );

  return plans.flatMap((plan): MyPlan[] => {
    if (!plan.team_plan_id) return [];

    const planMembers = members
      .filter((member) => member.team_plan_id === plan.team_plan_id)
      .map((member): MyPlanMember => ({
        abilityId: member.ability_id,
        formId: member.target_form_id,
        gender: toPlanGender(member.gender),
        heldItemId: member.held_item_id,
        imageUrl: getPokemonFormImageUrl({
          name: member.target_form_name ?? member.target_species_name ?? "",
          slug: member.target_form_slug,
        }),
        moveIds: toPlanMoveSlots(member.moves),
        name: member.target_species_name ?? "Pokémon",
        natureId: member.nature_id,
        slot: member.slot ?? 0,
        typeSlugs: getFormTypeSlugs(
          types,
          member.target_form_id,
          plan.generation_id,
        ),
      }));

    /* The version the Plan is for: one saved for either is its first. */
    const versionGroupName = plan.version_group_name ?? "Unknown game";
    const gameName =
      (plan.game_slug && gameNameBySlug.get(plan.game_slug)) ||
      versionGroupName;

    return [
      {
        gameId: plan.game_id,
        gameName,
        gameShortName: getGameShortName(gameName),
        gameSlug: plan.game_slug,
        id: plan.team_plan_id,
        isArchived: plan.status_slug === "archived",
        linkedPlayCount: plan.linked_play_count ?? 0,
        memberCount: plan.member_count ?? planMembers.length,
        members: planMembers,
        name: plan.team_plan_name ?? "Untitled Plan",
        updatedAt: plan.updated_at,
        versionGroupName,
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
