import type {
  MapLabelSide,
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
 * gets too narrow for the names on it. A charted map's towns are blocks
 * that take most of a square, so its squares stay wider: the places on a
 * road keep room between them for a tap. In less room the map is dragged.
 */
export const getMapReadingWidth = (map: RegionMapDrawing) => {
  const [left, , right] = map.frame;

  return Math.max(
    640 * (map.areas?.length ?? 1),
    Math.round((right - left) * (map.look === "charted" ? 45 : 22)),
  );
};

/* A road's width on the sheet. */
export const mapRoadWidth = 5.5;

/* The white a road has on each side, in sheet units. */
export const mapRoadEdge = 2.5;

/*
 * A town's block on a charted map, in squares across and down: a city is
 * the bigger one.
 */
export const mapTownBlocks = {
  city: [1.36, 1.06],
  town: [0.82, 0.68],
} as const;

type MapTown = { name: string };

export const isMapCity = ({ name }: MapTown) => name.endsWith(" City");

export const getMapTownBlock = (town: MapTown) =>
  mapTownBlocks[isMapCity(town) ? "city" : "town"];

/*
 * How far a place's ground reaches past its dot on the side its name
 * stands, in squares, so the name stands clear of the ground and not on it.
 */
export const getMapGroundReach = (
  place: RegionMapDrawnPlace,
  side: MapLabelSide,
) => {
  if (place.kind !== "spot" || !place.ground) {
    return 0;
  }

  const { at, size } = place.ground;

  return Math.max(
    side === "left"
      ? place.at[0] - (at[0] - size[0] / 2)
      : side === "right"
        ? at[0] + size[0] / 2 - place.at[0]
        : side === "above"
          ? place.at[1] - (at[1] - size[1] / 2)
          : at[1] + size[1] / 2 - place.at[1],
    0,
  );
};

/*
 * How far from a corner a road starts its turn, in sheet units. A charted
 * map turns sharp, as the games' roads do: straight lines at right angles.
 */
export const mapRoadTurns = { charted: 0, first: 18 } as const;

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

/* The point `reach` from `corner` toward `toward`, never past halfway. */
const toward = (corner: Xy, target: Xy, reach: number): Xy => {
  const length = Math.hypot(target[0] - corner[0], target[1] - corner[1]) || 1;
  const step = Math.min(reach, length / 2);

  return [
    corner[0] + ((target[0] - corner[0]) / length) * step,
    corner[1] + ((target[1] - corner[1]) / length) * step,
  ];
};

/* How far from a corner a charted coast starts its turn, in sheet units. */
const coastTurn = 4.5;

/*
 * A coast through its points, closed. A charted map's coast runs straight
 * from corner to corner and turns each one a little round, so the land
 * keeps the rough edge it was traced with. Any other is one smooth curve.
 */
export const getCoastPath = (map: RegionMapDrawing, coast: MapRoad) => {
  const points = coast.map((point) => toSheet(map, point));
  const count = points.length;
  const at = (index: number) => points[(index + count) % count];

  if (map.look === "charted") {
    return `${points
      .map((corner, index) => {
        const from = toward(corner, at(index - 1), coastTurn);
        const to = toward(corner, at(index + 1), coastTurn);

        return `${index ? "L" : "M"}${fmt(from)}Q${fmt(corner)} ${fmt(to)}`;
      })
      .join("")}Z`;
  }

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

const middle = (a: Xy, b: Xy): Xy => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/*
 * A road on the sheet: straight lines with round corners. Where its end
 * meets another road at a bend (`startJoin`, `endJoin`: the other road's
 * next corner), it runs round half the bend and stops, and the other road
 * draws the other half. So one road lit on its own never sticks out past
 * the bend, and two together make one smooth turn. With no `cornerRadius`
 * the corners are sharp, and an end at a bend takes one short step round
 * it, so each road draws the corner's point at its own width.
 */
export const getRoadPath = (
  points: readonly Xy[],
  joins: { end?: Xy | null; start?: Xy | null } = {},
  cornerRadius: number = mapRoadTurns.first,
) => {
  const last = points.length - 1;

  if (!cornerRadius) {
    return points
      .map((point, index) => `${index ? "L" : "M"}${fmt(point)}`)
      .join("");
  }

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
/* How far apart a dotted road's dots stand on the sheet, as near as its stretches allow. */
export const mapDotStep = mapRoadWidth * 2;

/* Half of a spot's square, in pixels on the screen (`size-4`). */
const spotHalf = 8;

/*
 * One end of a stretch of dots. A bare end, a corner or where the next
 * road takes over, has a dot on it. An end under a mark has none: `cover`
 * is how far the mark reaches along the road, a town's block, a spot's
 * square or the road it runs into.
 */
export type MapDotStop = { at: Xy; cover?: number };

/*
 * A dotted road as its dots, each a stroke too short to see with a round
 * end. Each stretch spreads its dots evenly, a dot on a bare end and, at a
 * mark, the same gap to the mark's edge as between two dots, so a row of
 * dots turns a corner in step and no dot is half under a block.
 */
export const getRoadDots = (
  stretches: readonly (readonly [MapDotStop, MapDotStop])[],
) => {
  const dots = stretches.flatMap(([from, to]) => {
    const length = Math.hypot(to.at[0] - from.at[0], to.at[1] - from.at[1]);
    /* A mark counts as a dot whose rim is the mark's edge. */
    const start = from.cover === undefined ? 0 : from.cover - mapRoadWidth / 2;
    const end =
      length - (to.cover === undefined ? 0 : to.cover - mapRoadWidth / 2);
    const steps = Math.max(1, Math.round((end - start) / mapDotStep));

    return Array.from({ length: steps + 1 }, (_, step) => step)
      .filter(
        (step) =>
          (step > 0 || from.cover === undefined) &&
          (step < steps || to.cover === undefined),
      )
      .map((step): Xy => {
        const along = (start + ((end - start) * step) / steps) / (length || 1);

        return [
          from.at[0] + (to.at[0] - from.at[0]) * along,
          from.at[1] + (to.at[1] - from.at[1]) * along,
        ];
      });
  });

  return [...new Set(dots.map((dot) => `M${fmt(dot)}h0.1`))].join("");
};

const isStraight = (corner: MapPoint, a: MapPoint, b: MapPoint) =>
  (a[0] - corner[0]) * (b[1] - corner[1]) ===
  (a[1] - corner[1]) * (b[0] - corner[0]);

/* How far a road's `bodyPath` stops short of its ends, to leave them for `ends`. */
const roadEndInset = 3;

/* An end of a road on the sheet, with the way it points in degrees. */
export type MapRoadEnd = { at: readonly [number, number]; turn: number };

export type MapRoadDrawing = {
  /* The road short of its `ends`, which are drawn apart. An open end stays on it. */
  bodyPath: string;
  /* Drawn as dots: a tunnel, a way over the water, a cave you walk through. */
  dots: boolean;
  /* On a charted map, a dotted road's dots as a path, each in its place. Elsewhere the road's own path is dashed. */
  dotsPath: string | null;
  /* On a charted map, the ends that meet something. The open road's are drawn with soft corners. */
  ends: readonly MapRoadEnd[];
  /*
   * On a charted map, a road's white bed: its path, a white edge longer where
   * it has a corner to itself.
   */
  bedPath: string;
  /* Its ends that reach nothing, on the sheet: each is drawn round on a charted map. */
  openEnds: readonly (readonly [number, number])[];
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
 * round turn half each. On a charted map a road that ends on the side of
 * another stops at that road's edge, so once walked its blue never runs
 * onto a road you have not walked. An end no town, dot or road is at (the
 * far end of Route 25) is an open end.
 */
export const getMapRoads = (map: RegionMapDrawing): MapRoadDrawing[] => {
  const ends = new Map<string, { next: MapPoint; road: MapRoad }[]>();
  const stands = new Set<string>();
  /* The town or spot drawn on a point. */
  const marks = new Map<string, { at: MapPoint; place: RegionMapDrawnPlace }>();
  /* Where a town or a dot is drawn. A route's own point has no mark until something happens on it. */
  const drawn = new Set<string>();
  const roads: {
    corners: string[];
    dots: boolean;
    road: MapRoad;
    slug: string;
    tunnel: boolean;
  }[] = [];

  for (const [slug, place] of Object.entries(map.places)) {
    if (!isDrawn(place)) {
      continue;
    }

    for (const point of [
      ...(place.at ? [place.at] : []),
      ...(place.doors ?? []),
    ]) {
      stands.add(pointKey(point));

      if (place.kind !== "route") {
        drawn.add(pointKey(point));
        marks.set(pointKey(point), { at: point, place });
      }
    }

    for (const road of place.roads ?? []) {
      const tunnel = place.kind === "tunnel";

      roads.push({
        corners: (place.corners ?? []).map(pointKey),
        dots: tunnel || Boolean(place.dots),
        road,
        slug,
        tunnel,
      });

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

  /* Whether an end lies on another road, at one of its points or along it. */
  const onRoad = (road: MapRoad, end: MapPoint) =>
    roads.some(
      (other) =>
        other.road !== road &&
        other.road.slice(1).some((to, index) => {
          const from = other.road[index];

          return (
            isStraight(end, from, to) &&
            (end[0] - from[0]) * (end[0] - to[0]) <= 0 &&
            (end[1] - from[1]) * (end[1] - to[1]) <= 0
          );
        }),
    );

  /* An end that no place stands on and no other road ends on, on the side of another road. */
  const meetsSide = (road: MapRoad, end: MapPoint) => {
    const key = pointKey(end);

    return (
      map.look === "charted" &&
      !stands.has(key) &&
      (ends.get(key) ?? []).length === 1 &&
      onRoad(road, end)
    );
  };

  /* A square's width on the sheet. */
  const square = toSheet(map, [1, 0])[0] - toSheet(map, [0, 0])[0];
  /*
   * Half a spot's square on the sheet. The square keeps its size on the
   * screen while the sheet grows with the map, from its reading width to
   * about a third wider, so this aims at the middle of the two.
   */
  const spotCover =
    (spotHalf / (getMapReadingWidth(map) * 1.15)) * getMapSheet(map).width;

  /* How far the mark on a point covers a road that leaves it toward another point. */
  const coverOf = (
    { place }: { place: RegionMapDrawnPlace },
    from: Xy,
    to: Xy,
  ) => {
    if (place.kind !== "town") {
      return spotCover;
    }

    const [across, down] = getMapTownBlock(place);
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;

    return Math.min(
      ((across / 2) * square * length) / Math.abs(to[0] - from[0]),
      ((down / 2) * square * length) / Math.abs(to[1] - from[1]),
    );
  };

  /*
   * A dotted road as its stretches: from one end, corner or mark to the
   * next. A spot standing along the road splits it in two.
   */
  const getDotStretches = (
    road: MapRoad,
    points: readonly Xy[],
    /* Whether an end is a corner that is the other road's ground. */
    yields: (point: MapPoint) => boolean,
  ) =>
    road.slice(1).flatMap((to, index) => {
      const from = road[index];
      const along = ([x, y]: MapPoint) => Math.hypot(x - from[0], y - from[1]);
      const between = [...marks.values()]
        .filter(
          ({ at }) =>
            isStraight(at, from, to) &&
            (at[0] - from[0]) * (at[0] - to[0]) +
              (at[1] - from[1]) * (at[1] - to[1]) <
              0,
        )
        .sort((a, b) => along(a.at) - along(b.at));
      const stop = (point: MapPoint, at: Xy, other: Xy): MapDotStop => {
        const mark = marks.get(pointKey(point));

        return mark
          ? { at, cover: coverOf(mark, at, other) }
          : meetsSide(road, point)
            ? { at, cover: 0 }
            : yields(point)
              ? /* The other road's dot is on the corner, so this one starts a step on. */
                { at, cover: mapRoadWidth / 2 }
              : { at };
      };
      const stops = [
        stop(from, points[index], points[index + 1]),
        ...between.map((mark) => {
          const at = toSheet(map, mark.at);

          return { at, cover: coverOf(mark, at, points[index]) };
        }),
        stop(to, points[index + 1], points[index]),
      ];

      return stops
        .slice(1)
        .map((next, at): [MapDotStop, MapDotStop] => [stops[at], next]);
    });

  return roads.map(({ corners, dots, road, slug, tunnel }) => {
    const last = road.length - 1;
    const points = road.map((point, index) => {
      const at = toSheet(map, point);

      return (index === 0 || index === last) && meetsSide(road, point)
        ? toward(at, toSheet(map, road[index ? last - 1 : 1]), mapRoadWidth / 2)
        : at;
    });

    const turn = mapRoadTurns[map.look ?? "first"];
    const openEnds =
      map.look === "charted" && !dots
        ? [0, last].filter(
            (index) =>
              !drawn.has(pointKey(road[index])) && !onRoad(road, road[index]),
          )
        : [];
    const joins = {
      end: joinAt(road, road[last], road[last - 1]),
      start: joinAt(road, road[0], road[1]),
    };
    /*
     * On a charted map a corner two roads share is the ground of one, which
     * runs to its far side. The other stops straight at its edge.
     */
    const ownsCorner = (index: number) =>
      corners.includes(pointKey(road[index]));
    const isCorner = (index: number) =>
      map.look === "charted" &&
      Boolean(index ? joins.end : index === 0 && joins.start);
    const moveEnds = (reach: (index: number) => number) =>
      points.map((point, index) =>
        index === 0 || index === last
          ? toward(point, points[index ? last - 1 : 1], reach(index))
          : point,
      );
    const getCornerReach = (index: number, edge = 0) =>
      !isCorner(index)
        ? 0
        : ownsCorner(index)
          ? -(mapRoadWidth / 2 + edge)
          : (dots ? mapDotStep : mapRoadWidth) / 2;
    /* The open road keeps its white edge on its own side of a road it stops at. */
    const getOpenReach = (index: number) =>
      getCornerReach(index) +
      ((isCorner(index) && !ownsCorner(index)) || meetsSide(road, road[index])
        ? mapRoadEdge
        : 0);

    return {
      bedPath: getRoadPath(
        moveEnds((index) => getCornerReach(index, mapRoadEdge)),
        {},
        turn,
      ),
      bodyPath: getRoadPath(
        moveEnds((index) =>
          openEnds.includes(index) ? 0 : getOpenReach(index) + roadEndInset,
        ),
        {},
        turn,
      ),
      dots,
      dotsPath:
        dots && map.look === "charted"
          ? getRoadDots(
              getDotStretches(road, points, (point) =>
                [0, last].some(
                  (index) =>
                    road[index] === point &&
                    isCorner(index) &&
                    !ownsCorner(index),
                ),
              ),
            )
          : null,
      ends:
        map.look === "charted"
          ? [0, last]
              .filter((index) => !openEnds.includes(index))
              .map((index) => {
                const next = points[index ? last - 1 : 1];
                const at = toward(points[index], next, getOpenReach(index));

                return {
                  at,
                  turn:
                    (Math.atan2(at[1] - next[1], at[0] - next[0]) * 180) /
                    Math.PI,
                };
              })
          : [],
      openEnds: openEnds.map((index) => toSheet(map, road[index])),
      path:
        map.look === "charted"
          ? getRoadPath(moveEnds(getCornerReach), {}, turn)
          : getRoadPath(points, joins, turn),
      slug,
      tunnel,
    };
  });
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
