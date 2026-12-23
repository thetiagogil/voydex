"use client";

import { appRoutes } from "@/config/routes";
import { useSharedTeam } from "@/modules/mainline/features/plans/shared-team/client/use-shared-team";
import { useTeamShareCode } from "@/modules/mainline/features/plans/shared-team/client/use-team-share-code";
import { teamShareProblems } from "@/modules/mainline/features/plans/shared-team/data/team-share-problems";
import { SharedTeamMemberCard } from "@/modules/mainline/features/plans/shared-team/sections/shared-team-member";
import { SharedTeamProblem } from "@/modules/mainline/features/plans/shared-team/sections/shared-team-problem";
import { GameCover } from "@/modules/reference/features/games/components/game-cover";
import { getGameCoverImageUrlBySlug } from "@/modules/reference/features/games/data/game-images";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageBand } from "@/shared/components/page/page-band";
import { PageHeader } from "@/shared/components/page/page-header";
import { PageLoadingState } from "@/shared/components/page/page-loading-state";
import { Button } from "@/shared/components/ui/button";

const pageTitle = "Shared team";

/*
 * A team someone shared, open to anyone with the link: its game, its
 * Pokémon with their moves and nicknames, and Import, which saves it as a
 * Plan in the app. The team is read from the link itself, so nothing about
 * it is asked of a server, and it never follows the sender's own team.
 */
export const MainlineSharedTeamPage = () => {
  const code = useTeamShareCode();
  const { read, retry } = useSharedTeam(code);

  if (read.status === "loading") {
    return <PageLoadingState label="Loading the team" />;
  }

  if (read.status === "problem") {
    return (
      <SharedTeamProblem
        {...teamShareProblems[read.problem]}
        pageTitle={pageTitle}
        action={
          read.problem === "unread" ? (
            <Button type="button" onClick={retry}>
              <AppIcon icon={appIcons.actions.retry} inline="start" />
              Try again
            </Button>
          ) : (
            <ButtonLink href={appRoutes.home}>
              <AppIcon icon={appIcons.actions.home} inline="start" />
              Back home
            </ButtonLink>
          )
        }
      />
    );
  }

  const { game, members, unknownCount } = read.team;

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
            title={pageTitle}
            description={`${members.length} Pokémon in ${getGameShortName(game.name)}`}
            note={
              unknownCount
                ? `${unknownCount} more need a newer Voydex to show.`
                : undefined
            }
            action={
              <ButtonLink href={appRoutes.mainlinePlanImport(code ?? "")}>
                <AppIcon icon={appIcons.actions.save} inline="start" />
                Import as a Plan
              </ButtonLink>
            }
          />
        </div>
      </PageBand>
      <ul
        aria-label="The team"
        className="grid grid-cols-[minmax(0,1fr)] gap-3 md:gap-4 lg:grid-cols-2"
      >
        {members.map((member) => (
          <SharedTeamMemberCard key={member.slot} member={member} />
        ))}
      </ul>
    </div>
  );
};
