"use client";

import { useId, useState, useTransition } from "react";

import {
  decodePlanShare,
  type PlanShare,
} from "@/modules/mainline/features/plans/planner/utils/plan-share-code";
import {
  readSharedPlan,
  type SharedPlan,
} from "@/modules/mainline/features/plans/shared-team/client/shared-plan-reader";
import {
  canShareNatively,
  copyTeamLink,
  sendTeamLink,
} from "@/modules/mainline/shared/client/send-team-link";
import { findTeamShareCode } from "@/modules/mainline/shared/utils/team-share-code";
import { Button } from "@/shared/components/ui/button";
import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Input } from "@/shared/components/ui/input";
import { FieldError, FieldLabel } from "@/shared/components/ui/field";
import { useIsMobile } from "@/shared/hooks/use-mobile";

type PlannerShareDialogProps = {
  /* Empty while the team is. */
  link: string;
  /* An older Plan link's team. */
  onImport: (share: PlanShare) => void;
  /* A team link's, read and fitted to its game. */
  onImportTeam: (plan: SharedPlan) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/* Copy link and Import share one width, so the two rows line up. */
const actionWidth = "w-32 shrink-0";

/*
 * v3's Share or import a Plan: the link carries the team as it is now, so
 * it never changes a saved Plan; importing one (a Play's or a Plan's, or an
 * older Plan link) opens it as a new, unsaved Plan.
 */
export const PlannerShareDialog = ({
  link,
  onImport,
  onImportTeam,
  onOpenChange,
  open,
}: PlannerShareDialogProps) => {
  const [pasted, setPasted] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isReading, startReading] = useTransition();
  const exportId = useId();
  const importId = useId();
  const errorId = useId();

  /* On a phone the link goes to the phone's own share sheet. */
  const isPhone = useIsMobile();
  const sharesNatively = isPhone && canShareNatively();

  const importPlan = () => {
    const code = findTeamShareCode(pasted);
    const share = code ? null : decodePlanShare(pasted);

    if (code) {
      setError(null);
      startReading(async () => {
        const read = await readSharedPlan(code);

        if (read.status === "error") {
          setError(`${read.title}. ${read.message}`);
          return;
        }

        setPasted("");
        onOpenChange(false);
        onImportTeam(read.plan);
      });
      return;
    }

    if (!share) {
      setError("That isn't a Voydex team link.");
      return;
    }

    setError(null);
    setPasted("");
    onImport(share);
  };

  return (
    <OverlayDialog
      open={open}
      onOpenChange={onOpenChange}
      size="lg"
      title="Share or import a Plan"
      description="A link carries the Pokémon and their moves. It never changes the Plan you've saved."
    >
      <div className="grid gap-4">
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={exportId}>Export</FieldLabel>
          <div className="flex gap-2">
            <Input
              id={exportId}
              readOnly
              value={link}
              placeholder="Pick a Pokémon first"
              onFocus={(event) => event.currentTarget.select()}
              className="min-w-0 flex-1"
            />
            <Button
              type="button"
              size="lg"
              variant="secondary"
              disabled={!link}
              onClick={() =>
                sharesNatively ? sendTeamLink(link) : copyTeamLink(link)
              }
              className={actionWidth}
            >
              {sharesNatively ? "Share link" : "Copy link"}
            </Button>
          </div>
        </div>
        <form
          className="flex flex-col gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            importPlan();
          }}
        >
          <FieldLabel htmlFor={importId}>Import</FieldLabel>
          <div className="flex gap-2">
            <Input
              id={importId}
              value={pasted}
              placeholder="Paste a Voydex team link"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? errorId : undefined}
              onChange={(event) => setPasted(event.currentTarget.value)}
              className="min-w-0 flex-1"
            />
            <Button
              type="submit"
              size="lg"
              variant="secondary"
              disabled={!pasted.trim()}
              pending={isReading}
              className={actionWidth}
            >
              Import
            </Button>
          </div>
          {error ? (
            <FieldError id={errorId}>{error}</FieldError>
          ) : (
            <p className="text-ink-3 copy-meta">
              Importing opens it as a new, unsaved Plan. Nothing you&apos;ve
              saved is replaced.
            </p>
          )}
        </form>
      </div>
    </OverlayDialog>
  );
};
