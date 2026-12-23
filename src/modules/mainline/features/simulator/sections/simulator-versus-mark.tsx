import { IconDisc } from "@/shared/components/labels/icon-disc";

/*
 * The VS between the two teams: in the middle of their cards where they
 * stand side by side, and between them where one stands over the other.
 * Its place on a wide screen is measured from the cards, so the teams'
 * heads (48px with their gap) don't pull it up.
 */
export const SimulatorVersusMark = ({
  between = false,
}: {
  /* The one between two stacked teams, in the page's flow. */
  between?: boolean;
}) =>
  between ? (
    <div className="flex justify-center lg:hidden">
      <IconDisc tone="paper" size="lg">
        VS
      </IconDisc>
    </div>
  ) : (
    <IconDisc
      tone="paper"
      size="lg"
      className="absolute top-[calc(50%+1.5rem)] left-1/2 -translate-1/2 max-lg:hidden"
    >
      VS
    </IconDisc>
  );
