import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

export const getTeamPlanPlannedImageUrl = (
  comparison: MainlinePlayTeamPlanMemberComparison,
) =>
  getPokemonFormImageUrl({
    name: comparison.plannedName,
    slug: comparison.plannedFormSlug,
  });
