"use client";

import { usePathname } from "next/navigation";

import type { PokedexMode } from "@/config/play-tracking";
import { appRoutes } from "@/config/routes";
import { getMainlinePlayNavigationState } from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";
import { PlayAddMenu } from "@/modules/mainline/features/plays/hub/shell/phone/play-add-menu";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import {
  BottomTab,
  BottomTabBar,
} from "@/shared/components/page/bottom-tab-bar";

type PlayTabBarProps = {
  playId: string;
  pokedexMode: PokedexMode;
  storyTracked: boolean;
};

/*
 * Phones, inside a Play: the bottom bar is the Play's. Overview, Team, the
 * red + with what you do while playing, Progress and History. Team and
 * Progress switch their views at the top of their page.
 */
export const PlayTabBar = ({
  playId,
  pokedexMode,
  storyTracked,
}: PlayTabBarProps) => {
  const section = getMainlinePlayNavigationState(
    usePathname(),
    playId,
  ).activeSection;

  return (
    <BottomTabBar label="Play sections">
      <BottomTab
        href={appRoutes.mainlinePlay(playId)}
        icon={<AppIcon icon={appIcons.views.mainline.overview} size="xl" />}
        isCurrent={section === "overview"}
        label="Overview"
      />
      <BottomTab
        href={appRoutes.mainlinePlayTeam(playId)}
        icon={<AppIcon icon={appIcons.views.mainline.team} size="xl" />}
        isCurrent={section === "team"}
        label="Team"
      />
      <PlayAddMenu
        playId={playId}
        pokedexMode={pokedexMode}
        storyTracked={storyTracked}
      />
      <BottomTab
        href={
          storyTracked
            ? appRoutes.mainlinePlayProgressStory(playId)
            : appRoutes.mainlinePlayProgressPokedex(playId)
        }
        icon={<AppIcon icon={appIcons.views.mainline.progress} size="xl" />}
        isCurrent={section === "progress"}
        label="Progress"
      />
      <BottomTab
        href={appRoutes.mainlinePlayHistory(playId)}
        icon={<AppIcon icon={appIcons.product.playtime} size="xl" />}
        isCurrent={section === "history"}
        label="History"
      />
    </BottomTabBar>
  );
};
