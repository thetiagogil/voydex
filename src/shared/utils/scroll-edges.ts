/* Which ends of a sideways scroller have more to show. */
export type ScrollEdges = {
  canScrollEnd: boolean;
  canScrollStart: boolean;
};

/* A pixel of slack: fractional scroll positions never quite reach the end. */
const EDGE_SLACK = 1;

/*
 * Whether a horizontal scroller can move back and forward from where it is:
 * neither when its content fits.
 */
export const readScrollEdges = ({
  clientWidth,
  scrollLeft,
  scrollWidth,
}: Pick<
  HTMLElement,
  "clientWidth" | "scrollLeft" | "scrollWidth"
>): ScrollEdges => {
  const maxScroll = scrollWidth - clientWidth;

  if (maxScroll <= EDGE_SLACK) {
    return { canScrollEnd: false, canScrollStart: false };
  }

  return {
    canScrollEnd: scrollLeft < maxScroll - EDGE_SLACK,
    canScrollStart: scrollLeft > EDGE_SLACK,
  };
};

type Span = { left: number; right: number };

/*
 * How far a sideways row has to scroll so an item inside it sits `clearance`
 * clear of both ends (the room a faded edge takes): negative goes back, 0
 * when it is already clear. An item wider than the room lines up its start.
 * The browser stops the scroll at the row's ends, so the first and last
 * items may still sit nearer the edge, where no fade is drawn.
 */
export const getClearScrollDelta = (
  row: Span,
  item: Span,
  clearance: number,
): number => {
  const start = row.left + clearance;
  const end = row.right - clearance;

  if (item.left < start || item.right - item.left > end - start) {
    return item.left - start;
  }

  if (item.right > end) {
    return item.right - end;
  }

  return 0;
};
