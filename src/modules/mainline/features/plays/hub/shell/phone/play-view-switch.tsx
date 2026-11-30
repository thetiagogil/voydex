"use client";

import { usePathname } from "next/navigation";

import {
  getMainlinePlayNavigationState,
  getMainlinePlayProgressViews,
  getMainlinePlayTeamViews,
} from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";
import { SegmentedControl } from "@/shared/components/segmented-control";

type PlayViewSwitchProps = {
  collectiblesAvailable: boolean;
  playId: string;
  storyTracked: boolean;
};

/*
 * Phones: Team and Progress each hold their views, switched at the top of
 * the page (the bottom bar has one tab for each), in the order their tabs'
 * menus list them from 768px. Nothing on the other sections.
 */
export const PlayViewSwitch = ({
  collectiblesAvailable,
  playId,
  storyTracked,
}: PlayViewSwitchProps) => {
  const state = getMainlinePlayNavigationState(usePathname(), playId);

  if (state.activeSection === "team") {
    return (
      <SegmentedControl
        ariaLabel="Team views"
        className="md:hidden"
        fullWidth
        options={getMainlinePlayTeamViews(playId)}
        value={state.activeTeamView ?? ""}
        variant="tabs"
      />
    );
  }

  if (state.activeSection === "progress") {
    const views = getMainlinePlayProgressViews(playId, {
      collectiblesAvailable,
      storyTracked,
    });

    return views.length > 1 ? (
      <SegmentedControl
        ariaLabel="Progress views"
        className="md:hidden"
        fullWidth
        options={views}
        value={state.activeProgressView ?? ""}
        variant="tabs"
      />
    ) : null;
  }

  return null;
};
