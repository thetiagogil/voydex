"use client";

import { appRoutes } from "@/config/routes";
import { useSharedTeam } from "@/modules/mainline/features/plans/shared-team/client/use-shared-team";
import { useTeamShareCode } from "@/modules/mainline/features/plans/shared-team/client/use-team-share-code";
import { teamShareProblems } from "@/modules/mainline/features/plans/shared-team/data/team-share-problems";
import { SharedTeamView } from "@/modules/mainline/features/plans/shared-team/sections/shared-team-view";
import { SharedTeamProblem } from "@/modules/mainline/features/plans/shared-team/sections/shared-team-problem";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageLoadingState } from "@/shared/components/page/page-loading-state";
import { Button } from "@/shared/components/ui/button";

const pageTitle = "Shared team";

/*
 * A team someone shared, open to anyone with the link: its game, its
 * Pokémon with all their trainer recorded, and Import, which saves it as a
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

  return (
    <SharedTeamView code={code ?? ""} team={read.team} title={pageTitle} />
  );
};
