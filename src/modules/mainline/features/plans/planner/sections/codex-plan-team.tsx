"use client";

import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";

import { appRoutes } from "@/config/routes";
import { AppIcon, appIcons } from "@/shared/components/app-icon";
import { Link } from "@/shared/components/link";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { Button, buttonVariants } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { useIsMobile } from "@/shared/hooks/use-mobile";

import { MainlinePlannerPage } from "../mainline-planner-page";
import { openPlannerAction } from "../client/planner-open-action";
import type { PlannerPageData } from "@/modules/mainline/features/plans/types";

type CodexPlanTeamProps = {
  /* The version the new Plan starts on (the page's pick) and its game. */
  versionGameSlug: string;
  versionGroupSlug: string;
};

/*
 * A game page's "Plan a team" (Mainline's piece, injected through the Codex's
 * slots): the Team Planner opens over the page on this version, blank, and
 * leaving the Codex happens only when the Plan is saved. Closing it, with
 * the corner button, Escape or a tap outside, leaves you where you were.
 * A phone has no room for a Planner over a page: there it is a link to the
 * Planner tab, open on this version.
 */
export const CodexPlanTeam = ({
  versionGameSlug,
  versionGroupSlug,
}: CodexPlanTeamProps) => {
  const isPhone = useIsMobile();
  const [data, setData] = useState<PlannerPageData | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isOpening, startOpening] = useTransition();
  /* Bumped on every open and close, so a slow answer never reaches a later opening. */
  const opening = useRef(0);

  /* Reads the Planner of a game; null when it can't be read (a toast says why). */
  const read = async (slug: string) => {
    try {
      const result = await openPlannerAction({ versionGroupSlug: slug });

      if (result.status === "error") {
        toast.error(result.message);
        return null;
      }

      return result.data;
    } catch {
      toast.error("Unable to open the Team Planner. Try again.");
      return null;
    }
  };

  const open = () => {
    /* The button stays focusable while it waits, so focus returns to it. */
    if (isOpening) return;

    const current = ++opening.current;

    startOpening(async () => {
      const opened = await read(versionGroupSlug);

      if (opened && current === opening.current) {
        setData(opened);
        setIsOpen(true);
      }
    });
  };

  const changeOpen = (nextOpen: boolean) => {
    if (!nextOpen) opening.current += 1;

    setIsOpen(nextOpen);
  };

  if (isPhone) {
    return (
      <Link
        href={appRoutes.mainlinePlanNew(versionGroupSlug, versionGameSlug)}
        className={buttonVariants({ variant: "secondary" })}
      >
        <AppIcon icon={appIcons.product.team} inline="start" />
        Plan a team
      </Link>
    );
  }

  return (
    <>
      <Button
        type="button"
        variant="secondary"
        aria-haspopup="dialog"
        aria-busy={isOpening}
        onClick={open}
      >
        {isOpening ? (
          <Spinner data-icon="inline-start" />
        ) : (
          <AppIcon icon={appIcons.product.team} inline="start" />
        )}
        Plan a team
      </Button>
      <OverlayDialog
        open={isOpen}
        onOpenChange={changeOpen}
        title="Plan a team"
        size="full"
      >
        {data ? (
          <MainlinePlannerPage
            data={data}
            initialVersionGameSlug={versionGameSlug}
            embedding={{
              onSwitchVersionGroup: async (slug) => {
                const current = opening.current;
                const next = await read(slug);

                if (!next || current !== opening.current) return false;

                setData(next);
                return true;
              },
            }}
          />
        ) : null}
      </OverlayDialog>
    </>
  );
};
