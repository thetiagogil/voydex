"use client";

import { tourTarget } from "@/config/tour";
import { appRoutes } from "@/config/routes";
import { usePlayPhoneHead } from "@/modules/mainline/features/plays/hub/shell/phone/play-phone-head";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import {
  PhoneBarLink,
  PhoneBarSearch,
  PhoneBarTitleButton,
  PhoneTitleBar,
} from "@/shared/components/page/phone-title-bar";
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
 * head with its facts and quick edits), the app's search, the Codex's book,
 * which opens it on this Play's game, and a gear for the Play's settings.
 * The name stays on one line, a long one ending in "…".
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
      className="full-bleed -mt-(--page-top)"
      back={{ href: appRoutes.mainlinePlays, label: "Back to Plays" }}
      title={
        <h1 className="min-w-0">
          <PhoneBarTitleButton
            aria-controls={head.headId}
            aria-expanded={head.open}
            onClick={head.toggle}
            {...tourTarget("play-name")}
          >
            <GameCover
              alt=""
              coverImageUrl={coverImageUrl}
              gameName={gameName}
              size="bar"
            />
            <span className="title-bar descender-room min-w-0 truncate">
              {title}
            </span>
            <AppIcon
              icon={appIcons.actions.expand}
              size="md"
              className={cn("shrink-0", head.open && "rotate-180")}
            />
          </PhoneBarTitleButton>
        </h1>
      }
      trailing={
        <>
          <PhoneBarSearch />
          {versionGroupSlug ? (
            <PhoneBarLink
              href={appRoutes.codexVersionGroup(
                versionGroupSlug,
                gameSlug ?? undefined,
              )}
              icon={appIcons.modules.codex}
              label={`Open ${gameName} in the Codex`}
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
