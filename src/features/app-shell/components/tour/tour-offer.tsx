"use client";

import { OverlayDialog } from "@/shared/components/overlays/overlay-dialog";
import { Button } from "@/shared/components/ui/button";

/* Asked once, when the trainer step is done. Closing it says not now. */
export const TourOffer = ({
  onDecline,
  onTake,
}: {
  onDecline: () => void;
  onTake: () => void;
}) => (
  <OverlayDialog
    open
    onOpenChange={(open) => {
      if (!open) onDecline();
    }}
    size="sm"
    title="Take the tour?"
    footer={
      <>
        <Button type="button" variant="secondary" onClick={onDecline}>
          Not now
        </Button>
        <Button type="button" onClick={onTake}>
          Take the tour
        </Button>
      </>
    }
  >
    <p className="text-ink-2 copy-body">
      A few short notes on what each part of Voydex is for, shown the first time
      you get there. You can start it again from Settings.
    </p>
  </OverlayDialog>
);
