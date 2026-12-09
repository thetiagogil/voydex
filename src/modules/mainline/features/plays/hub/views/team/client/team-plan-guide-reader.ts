import type {
  TeamPlanCatchSpot,
  TeamPlanGuideForm,
} from "@/modules/mainline/features/plays/hub/types";
import {
  getTeamPlanEarlierFormIds,
  type TeamPlanGuideSource,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-guide";
import { selectEvolutionEdgesInForce } from "@/modules/reference/features/pokemon/domain/evolution-scope";
import { readFormTypeSlugs } from "@/modules/reference/features/pokemon/server/form-type-reader";
import type { PokemonEvolutionEdge } from "@/modules/reference/types";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

type SpotRow = {
  encounter_ways: { name: string; slug: string; sort_order: number } | null;
  form_id: number;
  game_id: number | null;
  level_max: number | null;
  level_min: number | null;
  locations: { name: string } | null;
};

/*
 * What a Plan's targets need for their road: the evolutions in force in
 * this Play's game (its own way to evolve, not another game's), each target
 * and the stages it evolves from, by name and type, and where this game has
 * them. It only helps, so a failed read gives null: no road, and no claim
 * that the game lacks one, rather than a failed page.
 */
export const readMainlinePlayTeamPlanGuide = async (
  supabase: ServerSupabaseClient,
  {
    edges,
    gameId,
    generationId,
    plannedFormIds,
    versionGroupId,
  }: {
    edges: readonly PokemonEvolutionEdge[];
    gameId: number | null;
    generationId: number | null;
    plannedFormIds: readonly number[];
    versionGroupId: number | null;
  },
): Promise<TeamPlanGuideSource | null> => {
  const inForce =
    generationId === null
      ? [...edges]
      : selectEvolutionEdgesInForce({
          edges,
          generationOrder: generationId,
          versionGroupIds: versionGroupId === null ? [] : [versionGroupId],
        });
  const formIds = uniqueNumberIds(
    plannedFormIds.flatMap((formId) => [
      formId,
      ...getTeamPlanEarlierFormIds(formId, inForce),
    ]),
  );

  if (!formIds.length) {
    return { edges: inForce, forms: new Map(), read: true, spots: [] };
  }

  try {
    const [formsResult, typeSlugs, spotsResult] = await Promise.all([
      supabase
        .schema("reference")
        .from("pokemon_forms")
        .select("id, name, slug")
        .in("id", formIds),
      readFormTypeSlugs(supabase, formIds, generationId),
      versionGroupId
        ? supabase
            .schema("reference")
            .from("pokemon_encounters")
            .select(
              "form_id, game_id, level_min, level_max, locations(name), encounter_ways(name, slug, sort_order)",
            )
            .in("form_id", formIds)
            .eq("version_group_id", versionGroupId)
        : { data: [], error: null },
    ]);

    if (formsResult.error || spotsResult.error) return null;

    const forms = new Map<number, TeamPlanGuideForm>(
      (formsResult.data ?? []).map((form) => [
        form.id,
        {
          id: form.id,
          name: form.name,
          slug: form.slug,
          typeSlugs: typeSlugs[form.id] ?? [],
        },
      ]),
    );
    const spots: TeamPlanCatchSpot[] = (
      (spotsResult.data ?? []) as unknown as SpotRow[]
    ).flatMap((row) =>
      row.locations &&
      row.encounter_ways &&
      (row.game_id === null || row.game_id === gameId)
        ? [
            {
              formId: row.form_id,
              levelMax: row.level_max,
              levelMin: row.level_min,
              place: row.locations.name,
              way: row.encounter_ways.name,
              waySlug: row.encounter_ways.slug,
              waySortOrder: row.encounter_ways.sort_order,
            },
          ]
        : [],
    );

    return { edges: inForce, forms, read: true, spots };
  } catch {
    return null;
  }
};
