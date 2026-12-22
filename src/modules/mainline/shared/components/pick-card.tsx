import type { ComponentProps, ReactNode } from "react";

import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import { Spinner } from "@/shared/components/ui/spinner";
import { cn } from "@/shared/utils/cn";

/*
 * The card that starts something from a pick (New Play, New Plan): a band
 * with the question and what you pick from, then a foot with its buttons.
 * The whole screen on a phone. At every size the buttons stay at the foot
 * and what is above them scrolls, so a short window never hides them.
 */
const pickCardClassName =
  "bg-surface relative mx-auto flex w-full max-w-220 flex-col overflow-hidden rounded-2xl max-sm:h-dvh max-sm:rounded-none sm:max-h-[calc(100dvh-2rem)]";
/*
 * What scrolls: the band and the fields, over the buttons. No scrollbar,
 * which would cut a strip off the band and run into the card's round corner
 * where scrollbars take room: the bottom edge fades while there is more.
 */
const pickCardBodyClassName =
  "no-scrollbar fade-more-below flex min-h-0 flex-1 flex-col overflow-y-auto";
/* The buttons, on a phone over the Home indicator, sharing the row. */
export const pickCardFootButtonClassName = "max-sm:flex-1";
const pickCardFootClassName =
  "border-line flex shrink-0 flex-wrap items-center gap-3 border-t px-5 py-4 max-sm:pb-[calc(1rem+env(safe-area-inset-bottom,0px))] sm:px-8";

export const PickCard = (
  props: Omit<ComponentProps<"section">, "className">,
) => <section data-slot="card" className={pickCardClassName} {...props} />;

/* The card's room while what you pick from loads. The label is read out. */
export const PickCardLoading = ({ label }: { label: string }) => (
  <div className="bg-surface mx-auto flex min-h-60 w-full max-w-220 items-center justify-center rounded-2xl max-sm:rounded-none">
    <Spinner aria-label={label} className="text-progress size-7" />
  </div>
);

export const PickCardBody = ({ children }: { children: ReactNode }) => (
  <div className={pickCardBodyClassName}>{children}</div>
);

/*
 * What stays at the top while the body scrolls (New Play's steps), on the
 * band's colour so it reads as the band's first line. Room on the right for
 * the close button.
 */
export const PickCardHead = ({ children }: { children: ReactNode }) => (
  <div className="bg-band shrink-0 px-14 pt-4 pb-1">{children}</div>
);

export const PickCardFoot = ({ children }: { children: ReactNode }) => (
  <div className={pickCardFootClassName}>{children}</div>
);

/*
 * The card's one close button, in the same corner, over the band. It
 * belongs to the card, not the band, so it stays put while a phone scrolls.
 */
export const PickCardClose = ({
  label,
  onClose,
}: {
  label: string;
  onClose: () => void;
}) => (
  <Button
    type="button"
    size="icon"
    variant="secondary"
    aria-label={label}
    onClick={onClose}
    className="absolute top-4 right-4 z-8"
  >
    <AppIcon icon={appIcons.actions.close} />
  </Button>
);

/*
 * The band, on its colour with no scenery: the steps, the question and what
 * you pick from, then who stands for the pick in a row at its foot.
 */
export const PickCardStage = ({
  cast,
  castClassName,
  children,
  fill = false,
}: {
  cast?: ReactNode;
  /* The row's least height, so the window doesn't jump between steps. */
  castClassName?: string;
  children: ReactNode;
  /*
   * On a phone the card is the whole screen: a step that asks one thing and
   * has no fields gives the band all of it, down to the buttons.
   */
  fill?: boolean;
}) => (
  <div
    className={cn(
      "bg-band relative isolate flex flex-col",
      fill && "max-sm:grow",
    )}
  >
    {children}
    <div className={cn("flex items-end justify-center pb-4", castClassName)}>
      {cast}
    </div>
  </div>
);
