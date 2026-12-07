"use client";

import { useId, useState } from "react";
import { toast } from "sonner";

import {
  decodePlanShare,
  type PlanShare,
} from "@/modules/mainline/features/plans/planner/utils/plan-share-code";
import { Button } from "@/shared/components/ui/button";
import { OverlayDialog } from "@/shared/components/overlay-dialog";
import { Input } from "@/shared/components/ui/input";
import { FieldError, FieldLabel } from "@/shared/components/ui/field";
import { useIsMobile } from "@/shared/hooks/use-mobile";

/* Whether this browser has its own share sheet, as phones do. */
const canShareNatively = () =>
  typeof navigator !== "undefined" && typeof navigator.share === "function";

type PlannerShareDialogProps = {
  link: string;
  onImport: (share: PlanShare) => void;
  onOpenChange: (open: boolean) => void;
  open: boolean;
};

/* Copy link and Import share one width, so the two rows line up. */
const actionWidth = "w-32 shrink-0";

/*
 * v3's Share or import a Plan: the link carries the six Pokémon in its
 * hash, so it never changes a saved Plan; importing one opens it as a new,
 * unsaved Plan.
 */
export const PlannerShareDialog = ({
  link,
  onImport,
  onOpenChange,
  open,
}: PlannerShareDialogProps) => {
  const [pasted, setPasted] = useState("");
  const [error, setError] = useState<string | null>(null);
  const exportId = useId();
  const importId = useId();
  const errorId = useId();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error(
        "Your browser didn't allow copying. Select the link instead.",
      );
    }
  };

  /*
   * On a phone the link goes to the phone's own share sheet; copying is the
   * fallback where the browser has none or it fails.
   */
  const isPhone = useIsMobile();
  const sharesNatively = isPhone && canShareNatively();
  const share = async () => {
    try {
      await navigator.share({ title: "Voydex Plan", url: link });
    } catch (shareError) {
      /* Closing the share sheet is not a failure. */
      if (
        shareError instanceof DOMException &&
        shareError.name === "AbortError"
      ) {
        return;
      }

      await copy();
    }
  };

  const importPlan = () => {
    const share = decodePlanShare(pasted);

    if (!share) {
      setError("That isn't a Voydex Plan link.");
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
      description="A link carries the six Pokémon. It never changes the Plan you've saved."
    >
      <div className="grid gap-4">
        <div className="flex flex-col gap-2">
          <FieldLabel htmlFor={exportId}>Export</FieldLabel>
          <div className="flex gap-2">
            <Input
              id={exportId}
              readOnly
              value={link}
              onFocus={(event) => event.currentTarget.select()}
              className="text-13 min-w-0 flex-1 font-mono"
            />
            <Button
              type="button"
              size="lg"
              variant="secondary"
              onClick={sharesNatively ? share : copy}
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
              placeholder="Paste a Voydex Plan link"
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
