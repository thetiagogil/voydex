/* A box's top and bottom edges on the screen, in pixels from its top. */
type Edges = { bottom: number; top: number };

/*
 * Where a phone's Story lands on arrival. Nowhere when the next objective is
 * already on the first screen, so the tabs and the chapter's name stay in
 * sight. When it is further down the route, the stop before it comes up
 * under the bar, so you see where you came from. Where that stop is too tall
 * to leave the objective on screen (or there is none), the objective itself
 * comes up.
 */
export const getStoryArrivalTarget = ({
  before,
  stop,
  view,
}: {
  /* The route's row before the objective, when it has one. */
  before: Edges | null;
  /* The next objective's row. */
  stop: Edges;
  /* The part of the screen the bars leave free. */
  view: Edges;
}): "before" | "stop" | null => {
  if (stop.top >= view.top && stop.bottom <= view.bottom) {
    return null;
  }

  return before && stop.bottom - before.top <= view.bottom - view.top
    ? "before"
    : "stop";
};
