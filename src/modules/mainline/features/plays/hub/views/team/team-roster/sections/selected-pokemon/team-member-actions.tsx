import { appRoutes } from "@/config/routes";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";

import { canEditTeamMember } from "./team-member-model";

/*
 * The two actions of a Pokémon you look at, in its head: Edit, where Evolve,
 * Replace, Retire and the rest live, and Open in Codex. A Pokémon that
 * retired or was replaced has only Open in Codex: History keeps it as it was.
 */
export const TeamMemberActions = ({
  member,
  onEdit,
  versionGroupSlug,
}: {
  member: MainlinePlayTeamMember;
  onEdit: () => void;
  versionGroupSlug: string | null;
}) => (
  <div className="flex flex-wrap gap-2">
    {canEditTeamMember(member) ? (
      <Button
        type="button"
        variant="secondary"
        aria-label={`Edit ${getPlayTeamMemberName(member)}`}
        onClick={onEdit}
      >
        <AppIcon icon={appIcons.actions.edit} inline="start" />
        Edit
      </Button>
    ) : null}
    {versionGroupSlug && member.species_slug ? (
      <ButtonLink
        href={appRoutes.codexPokemonEntry(
          versionGroupSlug,
          member.species_slug,
        )}
        variant="secondary"
      >
        <AppIcon icon={appIcons.modules.codex} inline="start" />
        Open in Codex
      </ButtonLink>
    ) : null}
  </div>
);
