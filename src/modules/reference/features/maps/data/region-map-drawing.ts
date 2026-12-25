import type {
  MapPoint,
  MapRoad,
  RegionMapDrawing,
  RegionMapDrawnPlace,
  RegionMapPlace,
} from "../types";

/*
 * Every region map is drawn on the same sheet, in these units, and scaled
 * to the room it gets. A drawing's frame has the sheet's shape, so a square
 * of the game's map stays square and the land keeps its real proportions.
 */
export const mapSheet = { height: 640, width: 792 } as const;

/* A map's own sheet: one sheet wide for each region drawn on it. */
export const getMapSheet = (map: Pick<RegionMapDrawing, "areas">) => ({
  height: mapSheet.height,
  width: mapSheet.width * (map.areas?.length ?? 1),
});

/*
 * The narrowest a map is drawn, in pixels: 640 for each region on it, or
 * more for a region with more squares across (Hoenn), so a square never
 * gets too narrow for the names on it. In less room the map is dragged.
 */
export const getMapReadingWidth = (map: RegionMapDrawing) => {
  const [left, , right] = map.frame;

  return Math.max(
    640 * (map.areas?.length ?? 1),
    Math.round((right - left) * 22),
  );
};

/* How round a road turns a corner, in sheet units. */
const cornerRadius = 18;

type Xy = readonly [number, number];

const round = (value: number) => Math.round(value * 10) / 10;
const fmt = ([x, y]: Xy) => `${round(x)} ${round(y)}`;

/* A map square's point on the sheet. */
export const toSheet = (map: RegionMapDrawing, [x, y]: MapPoint): Xy => {
  const [left, top, right, bottom] = map.frame;

  const sheet = getMapSheet(map);

  return [
    ((x - left) / (right - left)) * sheet.width,
    ((y - top) / (bottom - top)) * sheet.height,
  ];
};

/* The same point as a share of the sheet, for what is laid over the drawing. */
export const toSheetShare = (map: RegionMapDrawing, point: MapPoint) => {
  const [x, y] = toSheet(map, point);
  const sheet = getMapSheet(map);

  return {
    /* Hundredths: a sheet of two regions is twice as wide to be exact on. */
    left: `${Math.round((x / sheet.width) * 10000) / 100}%`,
    top: `${Math.round((y / sheet.height) * 10000) / 100}%`,
  };
};

/* A coast through its points, closed and smooth. */
export const getCoastPath = (map: RegionMapDrawing, coast: MapRoad) => {
  const points = coast.map((point) => toSheet(map, point));
  const count = points.length;
  const at = (index: number) => points[(index + count) % count];
  let path = `M${fmt(points[0])}`;

  for (let index = 0; index < count; index += 1) {
    const [before, from, to, after] = [
      at(index - 1),
      at(index),
      at(index + 1),
      at(index + 2),
    ];

    path += `C${fmt([
      from[0] + (to[0] - before[0]) / 6,
      from[1] + (to[1] - before[1]) / 6,
    ])} ${fmt([
      to[0] - (after[0] - from[0]) / 6,
      to[1] - (after[1] - from[1]) / 6,
    ])} ${fmt(to)}`;
  }

  return `${path}Z`;
};

/* The point `reach` from `corner` toward `toward`, never past halfway. */
const toward = (corner: Xy, target: Xy, reach: number): Xy => {
  const length = Math.hypot(target[0] - corner[0], target[1] - corner[1]) || 1;
  const step = Math.min(reach, length / 2);

  return [
    corner[0] + ((target[0] - corner[0]) / length) * step,
    corner[1] + ((target[1] - corner[1]) / length) * step,
  ];
};

const middle = (a: Xy, b: Xy): Xy => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/*
 * A road on the sheet: straight lines with round corners. Where its end
 * meets another road at a bend (`startJoin`, `endJoin`: the other road's
 * next corner), it runs round half the bend and stops, and the other road
 * draws the other half. So one road lit on its own never sticks out past
 * the bend, and two together make one smooth turn.
 */
export const getRoadPath = (
  points: readonly Xy[],
  joins: { end?: Xy | null; start?: Xy | null } = {},
) => {
  const last = points.length - 1;
  let path: string;

  if (joins.start) {
    const corner = points[0];
    const from = toward(corner, joins.start, cornerRadius);
    const to = toward(corner, points[1], cornerRadius);
    const half: Xy = [
      (from[0] + 2 * corner[0] + to[0]) / 4,
      (from[1] + 2 * corner[1] + to[1]) / 4,
    ];

    path = `M${fmt(half)}Q${fmt(middle(corner, to))} ${fmt(to)}`;
  } else {
    path = `M${fmt(points[0])}`;
  }

  for (let index = 1; index < last; index += 1) {
    const corner = points[index];

    path += `L${fmt(toward(corner, points[index - 1], cornerRadius))}Q${fmt(
      corner,
    )} ${fmt(toward(corner, points[index + 1], cornerRadius))}`;
  }

  if (joins.end) {
    const corner = points[last];
    const from = toward(corner, points[last - 1], cornerRadius);
    const to = toward(corner, joins.end, cornerRadius);
    const half: Xy = [
      (from[0] + 2 * corner[0] + to[0]) / 4,
      (from[1] + 2 * corner[1] + to[1]) / 4,
    ];

    return `${path}L${fmt(from)}Q${fmt(middle(from, corner))} ${fmt(half)}`;
  }

  return `${path}L${fmt(points[last])}`;
};

const pointKey = ([x, y]: MapPoint) => `${x}/${y}`;

const isDrawn = (
  place: RegionMapDrawing["places"][string],
): place is RegionMapDrawnPlace => place.kind !== "inside";

/* Two steps from one corner that carry straight on, not a bend. */
const isStraight = (corner: MapPoint, a: MapPoint, b: MapPoint) =>
  (a[0] - corner[0]) * (b[1] - corner[1]) ===
  (a[1] - corner[1]) * (b[0] - corner[0]);

export type MapRoadDrawing = {
  /* The road as an SVG path, on the sheet. */
  path: string;
  /* The place whose road it is. */
  slug: string;
  /* Under the ground: drawn as dots. */
  tunnel: boolean;
};

/*
 * Every road of a map as a path on the sheet. Two roads that end on the
 * same corner at a bend, with no town or dot standing there, share its
 * round turn half each.
 */
export const getMapRoads = (map: RegionMapDrawing): MapRoadDrawing[] => {
  const ends = new Map<string, { next: MapPoint; road: MapRoad }[]>();
  const stands = new Set<string>();
  const roads: { road: MapRoad; slug: string; tunnel: boolean }[] = [];

  for (const [slug, place] of Object.entries(map.places)) {
    if (!isDrawn(place)) {
      continue;
    }

    if (place.at) {
      stands.add(pointKey(place.at));
    }

    for (const road of place.roads ?? []) {
      roads.push({ road, slug, tunnel: place.kind === "tunnel" });

      for (const [end, next] of [
        [road[0], road[1]],
        [road[road.length - 1], road[road.length - 2]],
      ] as const) {
        const key = pointKey(end);

        ends.set(key, [...(ends.get(key) ?? []), { next, road }]);
      }
    }
  }

  const joinAt = (road: MapRoad, end: MapPoint, own: MapPoint) => {
    const key = pointKey(end);
    const others = (ends.get(key) ?? []).filter((other) => other.road !== road);

    return !stands.has(key) &&
      others.length === 1 &&
      !isStraight(end, own, others[0].next)
      ? toSheet(map, others[0].next)
      : null;
  };

  return roads.map(({ road, slug, tunnel }) => ({
    path: getRoadPath(
      road.map((point) => toSheet(map, point)),
      {
        end: joinAt(road, road[road.length - 1], road[road.length - 2]),
        start: joinAt(road, road[0], road[1]),
      },
    ),
    slug,
    tunnel,
  }));
};

/*
 * Where a place's name tag stands, in map squares: on its dot, or for a road
 * with no dot, the middle of its longest straight stretch. `along` says
 * which way that stretch runs, so the tag sits beside it and not on it.
 */
export const getMapPlaceAnchor = (
  place: RegionMapDrawnPlace,
): { along: "across" | "down" | "dot"; at: MapPoint } => {
  if (place.at) {
    return { along: "dot", at: place.at };
  }

  let best: { from: MapPoint; length: number; to: MapPoint } | null = null;

  for (const road of place.roads ?? []) {
    for (let index = 1; index < road.length; index += 1) {
      const [from, to] = [road[index - 1], road[index]];
      const length = Math.hypot(to[0] - from[0], to[1] - from[1]);

      if (!best || length > best.length) {
        best = { from, length, to };
      }
    }
  }

  if (!best) {
    return { along: "dot", at: [0, 0] };
  }

  return {
    along: best.from[1] === best.to[1] ? "across" : "down",
    at: [(best.from[0] + best.to[0]) / 2, (best.from[1] + best.to[1]) / 2],
  };
};

/*
 * The place a location is drawn as: itself, or the town it is inside (a gym
 * is its city's pill). Null when the map doesn't have it.
 */
export const getDrawnMapPlace = (
  map: Pick<RegionMapDrawing, "places">,
  slug: string,
): { place: RegionMapDrawnPlace; slug: string } | null => {
  const place = map.places[slug];

  if (!place) {
    return null;
  }

  if (isDrawn(place)) {
    return { place, slug };
  }

  const holder = map.places[place.inside];

  return holder && isDrawn(holder)
    ? { place: holder, slug: place.inside }
    : null;
};

/* Which of a map's regions a square is in: 0 for the first, or for a map of one. */
export const getMapAreaIndex = (map: RegionMapDrawing, [x]: MapPoint) => {
  const count = map.areas?.length ?? 1;
  const [left, , right] = map.frame;

  return Math.min(
    count - 1,
    Math.max(0, Math.floor(((x - left) / (right - left)) * count)),
  );
};

const toHundredth = (value: number) => Math.round(value * 100) / 100;

/*
 * Where a square of `right` stands once `right` is drawn on a sheet of its
 * own after `left`, in `left`'s squares.
 */
export const getJoinedPoint = (
  left: Pick<RegionMapDrawing, "frame">,
  right: Pick<RegionMapDrawing, "frame">,
  [x, y]: MapPoint,
): MapPoint => {
  const [l, t, r, b] = left.frame;
  const [rightLeft, rightTop, rightRight, rightBottom] = right.frame;

  return [
    toHundredth(r + ((x - rightLeft) / (rightRight - rightLeft)) * (r - l)),
    toHundredth(t + ((y - rightTop) / (rightBottom - rightTop)) * (b - t)),
  ];
};

/* The square of `right` that stands at a square of the two joined. */
export const getUnjoinedPoint = (
  left: Pick<RegionMapDrawing, "frame">,
  right: Pick<RegionMapDrawing, "frame">,
  [x, y]: MapPoint,
): MapPoint => {
  const [l, t, r, b] = left.frame;
  const [rightLeft, rightTop, rightRight, rightBottom] = right.frame;

  return [
    rightLeft + ((x - r) / (r - l)) * (rightRight - rightLeft),
    rightTop + ((y - t) / (b - t)) * (rightBottom - rightTop),
  ];
};

/*
 * Two drawings as one, side by side: `left` as it is and `right` on a sheet
 * of its own after it, each as big as it is drawn alone. A road may run from
 * one into the other, and land that overlaps is one land.
 */
export const joinMapDrawings = (
  left: RegionMapDrawing,
  right: RegionMapDrawing,
): RegionMapDrawing => {
  const [l, t, r, b] = left.frame;
  const move = (point: MapPoint) => getJoinedPoint(left, right, point);
  const moveRoad = (road: MapRoad): MapRoad => road.map(move);
  const movePlace = (place: RegionMapPlace): RegionMapPlace =>
    place.kind === "inside"
      ? place
      : ({
          ...place,
          ...(place.at ? { at: move(place.at) } : {}),
          ...(place.roads ? { roads: place.roads.map(moveRoad) } : {}),
          ...(place.tagAt ? { tagAt: move(place.tagAt) } : {}),
        } as RegionMapPlace);

  return {
    areas: [left.name, right.name],
    frame: [l, t, r + (r - l), b],
    hills: [
      ...left.hills,
      ...right.hills.map(([x, y, scale]) => [...move([x, y]), scale] as const),
    ],
    lakes: [...(left.lakes ?? []), ...(right.lakes ?? []).map(moveRoad)],
    land: [...left.land, ...right.land.map(moveRoad)],
    name: left.name,
    places: {
      ...left.places,
      ...Object.fromEntries(
        Object.entries(right.places).map(([slug, place]) => [
          slug,
          movePlace(place),
        ]),
      ),
    },
    trees: [...left.trees, ...right.trees.map(move)],
    waves: [...left.waves, ...right.waves.map(move)],
  };
};
