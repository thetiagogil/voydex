import type { MapPoint, RegionMapDrawing } from "../types";
import {
  getMapReadingWidth,
  getMapSheet,
  getMapTownBlock,
  toSheet,
} from "./region-map-drawing";

/*
 * What a finger gets on the map, in pixels on the screen. A town's picture
 * is 26 across and a cave's button 24, and both take a tap a little past
 * themselves. On a charted map a town is a block, as big as its squares
 * make it. A road takes a tap to each side of
 * its line. The wider reach of a phone is used, so what fits there fits
 * everywhere.
 */
const dotHalf = { spot: 12, town: 13 } as const;
const placeReach = 14;
const roadReach = 20;

/* The least a tap takes: a square of 24 pixels. */
export const mapTapSize = 24;

/*
 * What a road is given: a pixel more on each side, since a screen lays every
 * box on whole pixels and can take one away.
 */
const tapRoom = mapTapSize + 2;

/* How far a road's own spot stays from a town's picture or a cave's dot. */
const dotGap = 2;

/* A box on the sheet, in its units. */
export type MapSheetBox = {
  bottom: number;
  left: number;
  right: number;
  top: number;
};

export type MapRoadTapRoom = {
  /*
   * How long the road's free spot is, in pixels at the narrowest the map is
   * drawn: the stretch of it no town, cave or other road takes the tap on.
   */
  size: number;
  /*
   * A spot of its own, for a road with less room than a tap takes: it lies
   * over its neighbours' reach and stops short of their dots.
   */
  spot: MapSheetBox | null;
};

type Span = readonly [from: number, to: number];

/* One straight piece of a road: where it runs, and the line it runs on. */
type Stretch = { across: boolean; from: number; line: number; to: number };

const cutOut = (spans: readonly Span[], [from, to]: Span): Span[] =>
  spans.flatMap(([start, end]): Span[] =>
    to <= start || from >= end
      ? [[start, end]]
      : (
          [
            [start, from],
            [to, end],
          ] as const
        ).filter(([a, b]) => b > a),
  );

const longest = (spans: readonly Span[]): Span | null =>
  spans.reduce<Span | null>(
    (best, span) =>
      !best || span[1] - span[0] > best[1] - best[0] ? span : best,
    null,
  );

/*
 * What is left of a stretch once every box that lies on its line is cut out,
 * or within `beside` of it.
 */
const getFreeSpans = (
  stretch: Stretch,
  boxes: readonly MapSheetBox[],
  beside = 0,
) =>
  boxes.reduce<Span[]>(
    (spans, box) => {
      const [near, far, from, to] = stretch.across
        ? [box.top, box.bottom, box.left, box.right]
        : [box.left, box.right, box.top, box.bottom];

      return stretch.line + beside > near && stretch.line - beside < far
        ? cutOut(spans, [from, to])
        : spans;
    },
    [[stretch.from, stretch.to]],
  );

const boxRound = (
  [x, y]: readonly [number, number],
  halfWidth: number,
  halfHeight = halfWidth,
): MapSheetBox => ({
  bottom: y + halfHeight,
  left: x - halfWidth,
  right: x + halfWidth,
  top: y - halfHeight,
});

/*
 * The room each road of a map has for a tap. A short road between two towns
 * lies under their reach, and so does one that meets a longer road. Such a
 * road gets a spot of its own between the dots, which the map lays over
 * everything else, so every road can be opened.
 */
export const getRoadTapRoom = (
  map: RegionMapDrawing,
): ReadonlyMap<string, MapRoadTapRoom> => {
  /* Sheet units for one pixel, at the narrowest the map is drawn. */
  const pixel = getMapSheet(map).width / getMapReadingWidth(map);
  const sheet = getMapSheet(map);
  const [frameLeft, frameTop, frameRight, frameBottom] = map.frame;
  /* Half of some squares across and down, in sheet units. */
  const halfOf = ([across, down]: readonly [number, number]) =>
    [
      ((across / (frameRight - frameLeft)) * sheet.width) / 2,
      ((down / (frameBottom - frameTop)) * sheet.height) / 2,
    ] as const;
  const places: {
    at: readonly [number, number];
    halfDown: number;
    halfAcross: number;
  }[] = [];
  const roads: { slug: string; stretches: Stretch[]; taps: boolean }[] = [];

  for (const [slug, place] of Object.entries(map.places)) {
    if (place.kind === "inside") {
      continue;
    }

    if (place.kind === "town" || place.kind === "spot") {
      const dot = dotHalf[place.kind] * pixel;
      const [halfAcross, halfDown] =
        place.kind === "town" && map.look === "charted"
          ? halfOf(getMapTownBlock(place))
          : [dot, dot];

      places.push({ at: toSheet(map, place.at), halfAcross, halfDown });

      /* A cave's other way in is a dot like its first. */
      for (const door of place.doors ?? []) {
        places.push({
          at: toSheet(map, door),
          halfAcross: dot,
          halfDown: dot,
        });
      }
    }

    /* A building on a road is a dot like a cave's. */
    if (place.kind === "route") {
      const dot = dotHalf.spot * pixel;

      for (const door of place.doors ?? []) {
        places.push({
          at: toSheet(map, door),
          halfAcross: dot,
          halfDown: dot,
        });
      }
    }

    const stretches = (place.roads ?? []).flatMap((road) =>
      road.slice(1).flatMap((point: MapPoint, index): Stretch[] => {
        const [a, b] = [toSheet(map, road[index]), toSheet(map, point)];
        const across = a[1] === b[1];

        /* A road runs across or down. One that leans has no box to give. */
        return across || a[0] === b[0]
          ? [
              {
                across,
                from: Math.min(across ? a[0] : a[1], across ? b[0] : b[1]),
                line: across ? a[1] : a[0],
                to: Math.max(across ? a[0] : a[1], across ? b[0] : b[1]),
              },
            ]
          : [];
      }),
    );

    if (stretches.length) {
      roads.push({
        slug,
        stretches,
        /* A cave's own road is only drawn: it is no button. */
        taps: place.kind === "route" || place.kind === "tunnel",
      });
    }
  }

  const toBox = (stretch: Stretch, reach: number): MapSheetBox =>
    stretch.across
      ? {
          bottom: stretch.line + reach,
          left: stretch.from - reach,
          right: stretch.to + reach,
          top: stretch.line - reach,
        }
      : {
          bottom: stretch.to + reach,
          left: stretch.line - reach,
          right: stretch.line + reach,
          top: stretch.from - reach,
        };

  const reaches = places.map((place) =>
    boxRound(
      place.at,
      place.halfAcross + placeReach * pixel,
      place.halfDown + placeReach * pixel,
    ),
  );
  const spotHalf = (tapRoom / 2) * pixel;

  return new Map(
    roads
      .filter((road) => road.taps)
      .map((road): [string, MapRoadTapRoom] => {
        const others = roads
          .filter((other) => other.taps && other.slug !== road.slug)
          .flatMap((other) =>
            other.stretches.map((stretch) => toBox(stretch, roadReach * pixel)),
          );
        const free = Math.max(
          0,
          ...road.stretches.map((stretch) => {
            /* Free is where a whole square fits, not only the line. */
            const span = longest(
              getFreeSpans(stretch, [...reaches, ...others], spotHalf),
            );

            return span ? span[1] - span[0] : 0;
          }),
        );

        if (free >= tapRoom * pixel) {
          return [road.slug, { size: free / pixel, spot: null }];
        }

        /* Its own spot: the longest piece of it clear of every dot. */
        let best: { span: Span; stretch: Stretch } | null = null;

        for (const stretch of road.stretches) {
          const span = longest(
            getFreeSpans(
              stretch,
              places.map((place) => {
                const across = place.halfAcross + dotGap * pixel;
                const down = place.halfDown + dotGap * pixel;

                return stretch.across
                  ? boxRound(place.at, across, down + spotHalf)
                  : boxRound(place.at, across + spotHalf, down);
              }),
            ),
          );

          if (
            span &&
            (!best || span[1] - span[0] > best.span[1] - best.span[0])
          ) {
            best = { span, stretch };
          }
        }

        if (!best) {
          return [road.slug, { size: 0, spot: null }];
        }

        const { span, stretch } = best;

        return [
          road.slug,
          {
            size: (span[1] - span[0]) / pixel,
            spot: stretch.across
              ? {
                  bottom: stretch.line + spotHalf,
                  left: span[0],
                  right: span[1],
                  top: stretch.line - spotHalf,
                }
              : {
                  bottom: span[1],
                  left: stretch.line - spotHalf,
                  right: stretch.line + spotHalf,
                  top: span[0],
                },
          },
        ];
      }),
  );
};
