"use client";

import { appRoutes } from "@/config/routes";
import { usePlayPhoneHead } from "@/modules/mainline/features/plays/hub/shell/phone/play-phone-head";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import {
  PhoneBarLink,
  PhoneTitleBar,
} from "@/shared/components/phone-title-bar";
import { cn } from "@/shared/utils/cn";

type PlayPhoneBarProps = {
  coverImageUrl: string | null;
  gameName: string;
  gameSlug: string | null;
  playId: string;
  title: string;
  versionGroupSlug: string | null;
};

/*
 * Phones, inside a Play: the red bar is the Play's. Back to your Plays, the
 * cover and the Play's name (the page's heading, which opens the Play's
 * head with its facts and quick edits), a search that opens the Codex on
 * this Play's game, and a gear for the Play's settings. The name takes two
 * lines inside the bar's height when one is not enough, so two Plays of one
 * game can be told apart; a short name stays on one.
 */
export const PlayPhoneBar = ({
  coverImageUrl,
  gameName,
  gameSlug,
  playId,
  title,
  versionGroupSlug,
}: PlayPhoneBarProps) => {
  const head = usePlayPhoneHead();

  return (
    <PhoneTitleBar
      className="-mt-(--page-top) ml-[calc(50%-50vw)] w-screen"
      back={{ href: appRoutes.mainlinePlays, label: "Back to Plays" }}
      title={
        <h1 className="min-w-0">
          <button
            type="button"
            aria-controls={head.headId}
            aria-expanded={head.open}
            onClick={head.toggle}
            className="focus-ring flex min-h-11 max-w-full min-w-0 items-center gap-2 rounded-full pr-2 pl-1 transition-colors hover:bg-(--bar-hover)"
          >
            <GameCover
              alt=""
              coverImageUrl={coverImageUrl}
              gameName={gameName}
              size="bar"
            />
            <span className="title-bar descender-room line-clamp-2 min-w-0 text-left wrap-anywhere">
              {title}
            </span>
            <AppIcon
              icon={appIcons.actions.expand}
              size="md"
              className={cn("shrink-0", head.open && "rotate-180")}
            />
          </button>
        </h1>
      }
      trailing={
        <>
          {versionGroupSlug ? (
            <PhoneBarLink
              href={appRoutes.codexVersionGroup(
                versionGroupSlug,
                gameSlug ?? undefined,
              )}
              icon={appIcons.actions.search}
              label={`Look up in the Codex for ${gameName}`}
            />
          ) : null}
          <PhoneBarLink
            href={appRoutes.mainlinePlaySettings(playId)}
            icon={appIcons.actions.settings}
            label="Play settings"
          />
        </>
      }
    />
  );
};
