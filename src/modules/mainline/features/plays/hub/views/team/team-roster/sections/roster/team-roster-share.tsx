"use client";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { shareTeam } from "@/modules/mainline/shared/client/send-team-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { toRosterTeamShare } from "../../data/roster-team-share";

/* Share, beside the active team's name: its link, once it has a Pokémon. */
export const TeamRosterShare = ({
  gameId,
  roster,
}: {
  gameId: number;
  roster: MainlinePlayTeamMember[];
}) => {
  const isPhone = useIsMobile();
  const share = toRosterTeamShare(gameId, roster);

  return share ? (
    <IconTip
      label="Share the team"
      trigger={
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label="Share the team"
          onClick={() => void shareTeam(share, isPhone)}
        >
          <AppIcon icon={appIcons.actions.share} />
        </Button>
      }
    />
  ) : null;
};
