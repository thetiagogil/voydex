"use client";

import type { ReactNode } from "react";

import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { DockedBar } from "@/shared/components/page/docked-bar";
import { ScrollRow } from "@/shared/components/surfaces/scroll-row";

type MainlinePlayDockedBarProps = {
  children: ReactNode;
  coverImageUrl: string | null;
  gameName: string;
  navigation: ReactNode;
  title: string;
};

/*
 * Once the Play's head scrolls away, it comes back condensed and docks to the
 * top edge (`DockedBar`): the cover, the name and the same tabs. Sticky
 * panels read `--play-dock-offset` to stay clear of it. Not on phones,
 * where the Play's title bar stays at the top and its tabs are at the bottom.
 */
export const MainlinePlayDockedBar = ({
  children,
  coverImageUrl,
  gameName,
  navigation,
  title,
}: MainlinePlayDockedBarProps) => (
  <DockedBar
    offsetProperty="--play-dock-offset"
    onPhones={false}
    picture={
      <GameCover
        alt=""
        coverImageUrl={coverImageUrl}
        gameName={gameName}
        size="dock"
      />
    }
    scrollPadding="92px"
    title={title}
    trailing={
      <ScrollRow className="-m-1.5 max-w-full min-w-0 p-1.5">
        {navigation}
      </ScrollRow>
    }
  >
    {children}
  </DockedBar>
);
