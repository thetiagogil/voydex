"use client";

import { usePathname } from "next/navigation";

import { appRoutes } from "@/config/routes";
import { getMainlinePlayNavigationState } from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";
import {
  SegmentedControl,
  type SegmentedControlOption,
} from "@/shared/components/segmented-control";

type PlayViewSwitchProps = {
  collectiblesAvailable: boolean;
  playId: string;
  storyTracked: boolean;
};

/*
 * Phones: Team and Progress each hold three views, switched at the top of
 * the page (the bottom bar has one tab for each). Nothing on the other
 * sections.
 */
export const PlayViewSwitch = ({
  collectiblesAvailable,
  playId,
  storyTracked,
}: PlayViewSwitchProps) => {
  const state = getMainlinePlayNavigationState(usePathname(), playId);

  if (state.activeSection === "team") {
    const options: SegmentedControlOption<string>[] = [
      {
        href: appRoutes.mainlinePlayTeam(playId),
        label: "Roster",
        value: "roster",
      },
      {
        href: appRoutes.mainlinePlayTeamAnalysis(playId),
        label: "Analysis",
        value: "analysis",
      },
      {
        href: appRoutes.mainlinePlayTeamPlan(playId),
        label: "Plan",
        value: "plan",
      },
    ];

    return (
      <SegmentedControl
        ariaLabel="Team views"
        className="md:hidden"
        fullWidth
        options={options}
        value={state.activeTeamView ?? ""}
        variant="tabs"
      />
    );
  }

  if (state.activeSection === "progress") {
    const options: SegmentedControlOption<string>[] = [
      ...(storyTracked
        ? [
            {
              href: appRoutes.mainlinePlayProgressStory(playId),
              label: "Story",
              value: "story",
            },
          ]
        : []),
      {
        href: appRoutes.mainlinePlayProgressPokedex(playId),
        label: "Pokédex",
        value: "pokedex",
      },
      ...(collectiblesAvailable
        ? [
            {
              href: appRoutes.mainlinePlayProgressCollectibles(playId),
              label: "Collectibles",
              value: "collectibles",
            },
          ]
        : []),
    ];

    return options.length > 1 ? (
      <SegmentedControl
        ariaLabel="Progress views"
        className="md:hidden"
        fullWidth
        options={options}
        value={state.activeProgressView ?? ""}
        variant="tabs"
      />
    ) : null;
  }

  return null;
};
