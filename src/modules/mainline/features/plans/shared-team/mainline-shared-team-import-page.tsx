"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import {
  importSharedTeam,
  type SharedTeamImport,
} from "@/modules/mainline/features/plans/shared-team/client/import-shared-team";
import { useTeamShareCode } from "@/modules/mainline/features/plans/shared-team/client/use-team-share-code";
import { SharedTeamProblem } from "@/modules/mainline/features/plans/shared-team/sections/shared-team-problem";
import { ButtonLink } from "@/shared/components/actions/button-link";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { PageLoadingState } from "@/shared/components/page/page-loading-state";
import { Button } from "@/shared/components/ui/button";

type ImportFailure = Extract<SharedTeamImport, { status: "error" }>;

/*
 * Where Import goes in the app: once the app is open on this device (its
 * first visit included) it saves the link's team as a new Plan, then opens
 * the Plan in its place, so Back returns to the shared team.
 */
export const MainlineSharedTeamImportPage = () => {
  const router = useRouter();
  const code = useTeamShareCode();
  const [failure, setFailure] = useState<ImportFailure | null>(null);
  /* The code being saved, so one visit never makes two Plans. */
  const importing = useRef<string | null>(null);

  const startImport = async (teamCode: string) => {
    if (importing.current === teamCode) return;

    importing.current = teamCode;
    setFailure(null);

    const result = await importSharedTeam(teamCode);

    if (result.status === "error") {
      importing.current = null;
      setFailure(result);
      return;
    }

    toast.success(`${result.name} saved to Plans`, {
      description: result.loss ?? undefined,
    });
    router.replace(appRoutes.mainlinePlan(result.planId));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the team is in the address, which only the browser has
    if (code !== null) void startImport(code);
    // Once for each link.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  if (!failure) return <PageLoadingState label="Saving the Plan" />;

  return (
    <SharedTeamProblem
      pageTitle="Import a team"
      title={failure.title}
      description={failure.message}
      action={
        <>
          {failure.canRetry ? (
            <Button type="button" onClick={() => void startImport(code ?? "")}>
              <AppIcon icon={appIcons.actions.retry} inline="start" />
              Try again
            </Button>
          ) : null}
          <ButtonLink
            href={appRoutes.mainlinePlans}
            variant={failure.canRetry ? "secondary" : "default"}
          >
            Go to Planner
          </ButtonLink>
        </>
      }
    />
  );
};
