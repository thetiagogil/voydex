import type { PlayMomentContextEntries } from "@/modules/mainline/features/plays/shared/data/play-moment-record";
import { getMainlineTimelinePokemonFormIds } from "@/modules/mainline/features/plays/shared/data/play-timeline-mappers";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";
import { isTrophyMilestone } from "@/modules/mainline/features/plays/shared/utils/milestone-icon";
import {
  getMilestoneBadge,
  getTypedStampKind,
  type MilestoneBadge,
} from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { toTypeSlugById } from "@/modules/reference/features/pokemon/data/form-type-slugs";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { readFormTypeSlugs } from "@/modules/reference/features/pokemon/server/form-type-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

/*
 * What moment medallions need beyond the events themselves: each gym's (or
 * Alola trial's) badge, and the types of every form the moments name (read
 * at the Play's generation), so a Pokémon medallion's tip shows them all.
 */
export const readMainlinePlayMomentContext = async (
  supabase: ServerSupabaseClient,
  {
    events,
    generationId,
    playId,
  }: {
    events: MainlinePlayTimelineEvent[];
    generationId: number | null;
    playId: string;
  },
): Promise<PlayMomentContextEntries> => {
  const milestoneIds = uniqueNumberIds(
    events.map((event) => event.milestone_id),
  );
  const formIds = getMainlineTimelinePokemonFormIds(events);

  const [milestonesResult, typeSlugsByFormId, typesResult] = await Promise.all([
    supabase
      .schema("views")
      .from("mainline_play_milestone_detail")
      .select("milestone_id, milestone_type_slug, badge_refs")
      .eq("play_id", playId)
      .in("milestone_id", milestoneIds.length ? milestoneIds : [-1]),
    readFormTypeSlugs(supabase, formIds, generationId),
    /* Badges need the types even when no Pokémon is in the moments. */
    supabase.schema("reference").from("types").select("id, slug"),
  ]);

  if (milestonesResult.error || typesResult.error) {
    throw new Error("Unable to load the Play's moment details.");
  }

  const typeSlugById = toTypeSlugById(typesResult.data ?? []);
  const badgeByMilestoneId = (milestonesResult.data ?? []).flatMap(
    (milestone): [number, MilestoneBadge][] => {
      const badge = getMilestoneBadge({
        badgeRefs: milestone.badge_refs,
        milestoneTypeSlug: milestone.milestone_type_slug,
        typeSlugById,
      });

      return getTypedStampKind(milestone.milestone_type_slug, true) &&
        milestone.milestone_id !== null &&
        badge
        ? [[milestone.milestone_id, badge]]
        : [];
    },
  );
  return {
    badgeByMilestoneId,
    trophyMilestoneIds: (milestonesResult.data ?? []).flatMap((milestone) =>
      milestone.milestone_id !== null &&
      isTrophyMilestone(milestone.milestone_type_slug)
        ? [milestone.milestone_id]
        : [],
    ),
    typeSlugsByFormId: Object.entries(typeSlugsByFormId).map(
      ([formId, typeSlugs]): [number, PokemonTypeSlug[]] => [
        Number(formId),
        typeSlugs,
      ],
    ),
  };
};
