import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/app-icon";
import { cn } from "@/shared/utils/cn";

import {
  getTeamPlanMemberPlacement,
  type TeamPlanMemberPlacement,
} from "../team-plan-model";
import { teamPlanPastIcon } from "./team-plan-pill";

export const getTeamPlanPlannedImageUrl = (
  comparison: MainlinePlayTeamPlanMemberComparison,
) =>
  getPokemonFormImageUrl({
    name: comparison.plannedName,
    slug: comparison.plannedFormSlug,
  });

const placementIcons: Record<TeamPlanMemberPlacement, AppIconComponent> = {
  past: teamPlanPastIcon,
  reserve: appIcons.product.reserve,
  team: appIcons.product.caught,
};

/* v3 `.wchip`: the Pokémon this target matched, and where it is now. */
export const TeamPlanMatchLine = ({
  className,
  member,
}: {
  className?: string;
  member: MainlinePlayTeamMember | null;
}) => {
  if (!member) {
    return (
      <span
        className={cn(
          "copy-meta text-ink-3 inline-flex items-center gap-1.5",
          className,
        )}
      >
        <AppIcon icon={appIcons.product.uncaught} size="sm" />
        Not caught yet
      </span>
    );
  }

  const placement = getTeamPlanMemberPlacement(member);

  return (
    <span
      className={cn(
        "text-ink-2 copy-meta flex max-w-full min-w-0 items-center justify-center gap-1.5",
        className,
      )}
    >
      <AppIcon icon={placementIcons[placement.kind]} size="sm" />
      <span className="truncate">
        <b className="text-ink font-extrabold">
          {getPlayTeamMemberName(member)}
        </b>{" "}
        · {placement.label}
      </span>
    </span>
  );
};
