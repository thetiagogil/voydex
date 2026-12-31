/* The line's thickness: its round ends reach half of it past each dash. */
export const ROUTE_LINE_WIDTH = 4;

/* What a dash and a dot measure with their round ends, and the space they like. */
const marks = {
  dash: { length: 7, space: 5.5 },
  dot: { length: 4.5, space: 4.5 },
};

/*
 * The dashes (or an optional stretch's dots) of one stretch of the Story
 * line, from one marker's edge to the next one's. Every dash is whole and the
 * same length, and the space is the same between them and at both ends: only
 * that space gives, a little, to fit how far apart the two markers stand.
 * `inset` is where the first dash's stroke starts and the last one's ends.
 */
export const fitRouteDashes = (length: number, dotted: boolean) => {
  const { length: mark, space } = dotted ? marks.dot : marks.dash;
  const spaceWith = (count: number) => (length - count * mark) / (count + 1);
  const fewer = Math.max(1, Math.floor((length - space) / (mark + space)));
  const count =
    Math.abs(spaceWith(fewer + 1) - space) < Math.abs(spaceWith(fewer) - space)
      ? fewer + 1
      : fewer;
  const fitted = Math.max(0, spaceWith(count));

  return {
    count,
    dashArray: `${mark - ROUTE_LINE_WIDTH} ${fitted + ROUTE_LINE_WIDTH}`,
    inset: fitted + ROUTE_LINE_WIDTH / 2,
  };
};
