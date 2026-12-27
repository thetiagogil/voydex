"use client";

import { tourTarget } from "@/config/tour";
import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { shareTeam } from "@/modules/mainline/shared/client/send-team-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { IconTip } from "@/shared/components/tips/icon-tip";
import { Button } from "@/shared/components/ui/button";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { toRosterTeamShare } from "../../data/roster-team-share";

/*
 * Share: the active team's link, once it has a Pokémon. It sits in the page
 * head beside Add Pokémon, and beside the team's name on a phone, which has
 * no page head.
 */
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
          {...tourTarget("team-share")}
        >
          <AppIcon icon={appIcons.actions.share} />
        </Button>
      }
    />
  ) : null;
};
