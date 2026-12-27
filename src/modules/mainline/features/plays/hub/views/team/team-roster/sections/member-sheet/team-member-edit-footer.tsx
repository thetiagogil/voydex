import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { cn } from "@/shared/utils/cn";

import type { SheetChange } from "../../client/use-sheet-change-report";

/* Where each change saves at once: the last one, with its Undo. */
export const LastChangeFooter = ({ last }: { last: SheetChange | null }) => (
  <div className="flex min-h-9 w-full items-center gap-3 max-md:min-h-11">
    <p
      role="status"
      className={cn(
        "copy-note mr-auto inline-flex min-w-0 items-center gap-2",
        last?.tone === "failed" ? "text-danger-deep" : "text-ink-2",
      )}
    >
      {last ? (
        <AppIcon
          icon={
            last.tone === "failed"
              ? appIcons.status.error
              : appIcons.status.active
          }
          className={last.tone === "failed" ? "text-danger" : "text-ok"}
        />
      ) : null}
      {last?.message ?? "Each change saves as you make it."}
    </p>
    {last?.undo ? (
      <Button type="button" variant="secondary" onClick={last.undo}>
        Undo
      </Button>
    ) : null}
  </div>
);

/* Where changes wait for Save: Review them, Cancel or Save. */
export const DraftFooter = ({
  changeCount,
  formId,
  isReviewing,
  isSaving,
  onCancel,
  onReview,
}: {
  changeCount: number;
  /* The form Save submits. */
  formId: string;
  isReviewing: boolean;
  isSaving: boolean;
  onCancel: () => void;
  /* Shows the changes in place of the form, or the form again. */
  onReview: () => void;
}) => (
  <>
    <Button
      type="button"
      variant="secondary"
      className="mr-auto"
      disabled={!changeCount}
      onClick={onReview}
    >
      {changeCount
        ? `${isReviewing ? "Hide" : "Review"} ${changeCount} ${changeCount === 1 ? "change" : "changes"}`
        : "No changes yet"}
    </Button>
    <Button
      type="button"
      variant="secondary"
      disabled={isSaving}
      onClick={onCancel}
    >
      Cancel
    </Button>
    <Button
      type="submit"
      form={formId}
      disabled={!changeCount}
      pending={isSaving}
    >
      Save
    </Button>
  </>
);
