"use client";

import { notFound } from "next/navigation";
import { useMemo } from "react";

import { appRoutes } from "@/config/routes";
import { codexFiles } from "@/modules/mainline/features/codex/codex-files";
import { GameDetailGamePicker } from "@/modules/mainline/features/codex/games/detail/components/game-detail-game-picker";
import { GameDetailExclusivesSection } from "@/modules/mainline/features/codex/games/detail/components/game-detail-exclusives-section";
import { GameDetailHeaderSection } from "@/modules/mainline/features/codex/games/detail/components/game-detail-header-section";
import { GameDetailRegionSection } from "@/modules/mainline/features/codex/games/detail/components/game-detail-region-section";
import { GameDetailRelatedGamesSection } from "@/modules/mainline/features/codex/games/detail/components/game-detail-related-games-section";
import {
  buildGameDetailData,
  pickGameDetailVersion,
  type GameDetailRows,
} from "@/modules/mainline/features/codex/games/detail/data/game-detail-mappers";
import { useCodexFile } from "@/modules/mainline/features/codex/shared/client/use-codex-file";
import { useCodexVersionGroupRoute } from "@/modules/mainline/features/codex/shared/client/use-codex-version-group-route";
import { PageTrail } from "@/shared/components/page/page-trail";
import { getVersionGroupShortName } from "@/modules/reference/features/games/utils/game-display";
import { useGameCatalogue } from "@/modules/reference/features/games/client/game-catalogue";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { PageBand } from "@/shared/components/page/page-band";
import { PageLoadingState } from "@/shared/components/page/page-loading-state";
import {
  CodexGameYourPlays,
  CodexGameYourPlaysLink,
} from "@/modules/mainline/public-codex";

type GameDetailPageProps = {
  /* The game picked in the version switch. */
  versionSlug?: string;
  versionGroupSlug: string;
};

/*
 * A version group's page (v3 "Sword and Shield"): one page for the group,
 * with a switch for the game inside it, from the group's pre-built file. A
 * game's or an expansion's old address moves on here, keeping the game it
 * named.
 */
export const GameDetailPage = ({
  versionGroupSlug,
  versionSlug,
}: GameDetailPageProps) => {
  const address = useCodexVersionGroupRoute(versionGroupSlug, (route) =>
    appRoutes.codexVersionGroup(route.versionGroup.slug, route.game?.slug),
  );
  const rows = useCodexFile<GameDetailRows>(
    address ? codexFiles.game(address.route.versionGroup.slug) : undefined,
  );
  const catalogue = useGameCatalogue();
  const games = catalogue.status === "ready" ? catalogue.data : null;
  const data = useMemo(() => {
    if (!rows || !games) return null;

    const picked = pickGameDetailVersion(rows.versions, versionSlug);

    return buildGameDetailData(
      rows,
      versionSlug,
      picked ? (games.startersByGameSlug[picked.slug] ?? null) : null,
    );
  }, [games, rows, versionSlug]);

  if (catalogue.status === "failed" || catalogue.status === "missing") {
    throw new Error(
      "The games didn't download. Check the connection and try again.",
    );
  }

  if (!address || !rows || !games) {
    return <PageLoadingState />;
  }

  if (!data) {
    notFound();
  }

  return (
    <div className="flex w-full min-w-0 flex-col">
      <PageBand>
        <PageTrail
          trail={[{ href: appRoutes.codexGames, label: "Games" }]}
          trailEnd={
            <GameDetailGamePicker
              activeGameSlug={data.version.game.slug}
              games={games.games}
              label={getVersionGroupShortName(data.versionGroup.name)}
            />
          }
        />
        <GameDetailHeaderSection
          data={data}
          actions={
            <CodexGameYourPlaysLink versionGroupSlug={data.versionGroup.slug} />
          }
        />
      </PageBand>
      <GameDetailRegionSection data={data} />
      <GameDetailExclusivesSection
        /* Opening the other version starts the phone's switch on it. */
        key={data.version.game.slug}
        exclusives={data.versionExclusives}
      />
      <GameDetailRelatedGamesSection data={data} />
      <div id="your-plays" className="mt-8 sm:mt-10">
        <CodexGameYourPlays
          gameShortName={getGameShortName(data.version.game.name)}
          gameSlug={data.version.game.slug}
          versionGroupSlug={data.versionGroup.slug}
        />
      </div>
    </div>
  );
};
