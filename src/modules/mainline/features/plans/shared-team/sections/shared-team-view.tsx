"use client";

import { useState } from "react";

import { appRoutes } from "@/config/routes";
import type {
  SharedTeam,
  SharedTeamMember,
} from "@/modules/mainline/features/plans/shared-team/data/shared-team-model";
import {
  TeamViewSwitch,
  type TeamView,
} from "@/modules/mainline/shared/components/team-view-switch";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useStoredChoice } from "@/shared/hooks/use-stored-choice";

import { SharedTeamCards } from "./shared-team-cards";
import { SharedTeamMemberSheet } from "./shared-team-member-sheet";

/* Compact first: a link is opened to read the whole team. */
const sharedTeamViews = [
  "compact",
  "comfortable",
] as const satisfies readonly TeamView[];

/*
 * A link's team: its game, Import, and its Pokémon in the roster's two
 * views, each opening its sheet. A phone has the cards alone, as the roster
 * does there.
 */
export const SharedTeamView = ({
  code,
  team,
  title,
}: {
  /* The link's code, which Import takes along. */
  code: string;
  team: SharedTeam;
  title: string;
}) => {
  const { game, members, unknownCount } = team;
  const isPhone = useIsMobile();
  const [storedView, storeView] = useStoredChoice(
    "voydex-shared-team-view",
    sharedTeamViews,
  );
  /* Kept after its sheet closes, so the sheet leaves with its words on. */
  const [opened, setOpened] = useState<SharedTeamMember | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);

  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <PageBand>
        <div className="flex min-w-0 items-start gap-4 pt-4 sm:items-end sm:gap-6 sm:pt-6">
          <GameCover
            alt=""
            className="shrink-0"
            coverImageUrl={getGameCoverImageUrlBySlug(game.slug)}
            gameName={game.name}
            gameSlug={game.slug}
            size="header"
          />
          <PageHeader
            className="flex-1 pt-0 sm:pt-0"
            title={title}
            description={`${members.length} Pokémon in ${getGameShortName(game.name)}`}
            note={
              unknownCount
                ? `${unknownCount} more need a newer Voydex to show.`
                : undefined
            }
            action={
              <>
                {isPhone ? null : (
                  <TeamViewSwitch
                    ariaLabel="Team view"
                    view={storedView}
                    onViewChange={storeView}
                  />
                )}
                <ButtonLink href={appRoutes.mainlinePlanImport(code)}>
                  <AppIcon icon={appIcons.actions.save} inline="start" />
                  Import as a Plan
                </ButtonLink>
              </>
            }
          />
        </div>
      </PageBand>
      <SharedTeamCards
        members={members}
        onOpen={(member) => {
          setOpened(member);
          setSheetOpen(true);
        }}
        view={isPhone ? "comfortable" : storedView}
      />
      {opened ? (
        <SharedTeamMemberSheet
          member={opened}
          open={sheetOpen}
          onOpenChange={setSheetOpen}
        />
      ) : null}
    </div>
  );
};
