import type {
  MapPoint,
  MapRoad,
  RegionMap,
  RegionMapDrawnPlace,
  RegionMapPage,
} from "../types";

/*
 * Every region map is drawn on the same sheet, in these units, and scaled
 * to the room it gets. A square of the game's map is wider than it is tall
 * here, so a town's name has room under it.
 */
export const mapSheet = { height: 640, width: 792 } as const;

/*
 * The narrowest a map is drawn, in pixels: 640, or more for a region with
 * more squares across (Hoenn), so a square never gets too narrow for the
 * names on it. In less room the map is dragged.
 */
export const getMapReadingWidth = (map: RegionMapPage) => {
  const [left, , right] = map.frame;

  return Math.max(640, Math.round((right - left) * 22));
};

/* How round a road turns a corner, in sheet units. */
const cornerRadius = 18;

type Xy = readonly [number, number];

const round = (value: number) => Math.round(value * 10) / 10;
const fmt = ([x, y]: Xy) => `${round(x)} ${round(y)}`;

/* A map square's point on the sheet. */
export const toSheet = (map: RegionMapPage, [x, y]: MapPoint): Xy => {
  const [left, top, right, bottom] = map.frame;

  return [
    ((x - left) / (right - left)) * mapSheet.width,
    ((y - top) / (bottom - top)) * mapSheet.height,
  ];
};

/* The same point as a share of the sheet, for what is laid over the drawing. */
export const toSheetShare = (map: RegionMapPage, point: MapPoint) => {
  const [x, y] = toSheet(map, point);

  return {
    left: `${round((x / mapSheet.width) * 100)}%`,
    top: `${round((y / mapSheet.height) * 100)}%`,
  };
};

/* A coast through its points, closed and smooth. */
export const getCoastPath = (map: RegionMapPage, coast: MapRoad) => {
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
  place: RegionMapPage["places"][string],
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
export const getMapRoads = (map: RegionMapPage): MapRoadDrawing[] => {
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

/* A map's pages in order: its own drawing, then the ones after it. */
export const getMapPages = (
  map: RegionMapPage & Pick<RegionMap, "more">,
): readonly RegionMapPage[] => [map, ...(map.more ?? [])];

/* A location on a map, whichever page has it. Null when none does. */
export const getMapPlace = (
  map: RegionMapPage & Pick<RegionMap, "more">,
  slug: string,
) => {
  const page = getMapPages(map).find((candidate) => slug in candidate.places);

  return page ? { page, place: page.places[slug] } : null;
};

/*
 * The place a location is drawn as on one page: itself, or the town it is
 * inside (a gym is its city's pill). Null when that page doesn't have it,
 * though another of the map's may.
 */
export const getDrawnPagePlace = (
  page: RegionMapPage,
  slug: string,
): { place: RegionMapDrawnPlace; slug: string } | null => {
  const place = page.places[slug];

  if (!place) {
    return null;
  }

  if (isDrawn(place)) {
    return { place, slug };
  }

  const holder = page.places[place.inside];

  return holder && isDrawn(holder)
    ? { place: holder, slug: place.inside }
    : null;
};

/*
 * The place a location is drawn as on a map, with the page it is on. Null
 * when the map doesn't have it.
 */
export const getDrawnMapPlace = (
  map: RegionMapPage & Pick<RegionMap, "more">,
  slug: string,
): { page: RegionMapPage; place: RegionMapDrawnPlace; slug: string } | null => {
  const found = getMapPlace(map, slug);
  const drawn = found ? getDrawnPagePlace(found.page, slug) : null;

  return found && drawn ? { ...drawn, page: found.page } : null;
};
