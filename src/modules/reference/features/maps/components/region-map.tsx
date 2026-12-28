"use client";

import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import { AppIcon, appIcons } from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { useStoredChoice } from "@/shared/hooks/use-stored-choice";
import { cn } from "@/shared/utils/cn";

import {
  getCoastPath,
  getDrawnMapPlace,
  getMapAreaIndex,
  getMapPlaceAnchor,
  getMapReadingWidth,
  getMapRoads,
  getMapSheet,
  toSheet,
  toSheetShare,
} from "../data/region-map-drawing";
import { getRoadTapRoom } from "../data/region-map-taps";
import type {
  MapPoint,
  MapRoad,
  RegionMap as RegionMapData,
  RegionMapDrawing,
} from "../types";

/* Something that stands on a place: a milestone's mark, already drawn. */
export type RegionMapMark = {
  id?: string;
  key: string;
  /* What a screen reader calls it: "Rainbow Badge, recorded". */
  label: string;
  node: ReactNode;
  onSelect: () => void;
  selected: boolean;
};

/* A small name under a place: what is inside it. */
export type RegionMapTag = {
  key: string;
  label: string;
  onSelect?: () => void;
};

export type RegionMapPlaceView = {
  /* Its button's id, so focus can come back to it. */
  id?: string;
  marks?: RegionMapMark[];
  name: string;
  /* Only drawn, with its name: it opens nothing, so it is no button. */
  plain?: boolean;
  /* Its location's slug, which is its key on the map. */
  slug: string;
  tags?: RegionMapTag[];
  /* A tip card about it, shown under the pointer and on focus. */
  tip?: ReactNode;
  /* You've been there: its road is blue and its dot filled. */
  walked: boolean;
};

/* A road's width on the sheet. */
const roadWidth = 5.5;
/* A tunnel as round dots: a dash too short to see, a gap, round ends. */
const tunnelDash = `${roadWidth * 0.1} ${roadWidth * 1.9}`;

const hillPath = "M-26 12Q-12 -16 -4 -14Q4 -12 10 0Q16 -8 20 -4Q28 4 32 12Z";
const wavePath = "M-14 0q7 -7 14 0q7 7 14 0";

/* Past this many lit places their names crowd, so a road shows its own under the pointer. */
const maxNamedLit = 8;

/* A small name on the map: a road's, or a place inside a town. */
const tagClassName =
  "bg-surface text-link copy-mark inset-ring-action/25 grid min-h-6 place-items-center rounded-full px-2 whitespace-nowrap inset-ring";

/* A road's straight stretches as boxes round it, on the sheet. */
const getRoadBoxes = (map: RegionMapDrawing, roads: readonly MapRoad[]) => {
  const stretches = roads.flatMap((road) =>
    road.slice(1).map((point, index) => {
      const [from, to] = [toSheet(map, road[index]), toSheet(map, point)];

      return {
        bottom: Math.max(from[1], to[1]),
        left: Math.min(from[0], to[0]),
        right: Math.max(from[0], to[0]),
        top: Math.min(from[1], to[1]),
      };
    }),
  );
  const box = {
    bottom: Math.max(...stretches.map((stretch) => stretch.bottom)),
    left: Math.min(...stretches.map((stretch) => stretch.left)),
    right: Math.max(...stretches.map((stretch) => stretch.right)),
    top: Math.min(...stretches.map((stretch) => stretch.top)),
  };

  return { box, stretches };
};

const share = (value: number, of: number) =>
  `${Math.round((value / of) * 10000) / 100}%`;

/* Whether every name shows, kept on this device for every map. */
const nameChoices = ["off", "on"] as const;

/* Whether the marks show on their places, kept the same way. */
const markChoices = ["off", "on"] as const;

/* A town's picture: tall buildings for a city, houses for the rest. */
const getTownIcon = (name: string) =>
  name.endsWith(" City") ? appIcons.places.city : appIcons.places.town;

/* A move of the map you watch, or at once for someone who asked for less motion. */
const getGlide = (): ScrollBehavior =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? "instant"
    : "smooth";

/* The middle of some squares. */
const getMiddle = (points: readonly MapPoint[]): MapPoint | null => {
  if (!points.length) {
    return null;
  }

  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);

  return [
    (Math.min(...xs) + Math.max(...xs)) / 2,
    (Math.min(...ys) + Math.max(...ys)) / 2,
  ];
};

/* A town's or a cave's place on the map, with its tip when it has one. */
const PlaceBox = ({
  children,
  style,
  tip,
}: {
  children: ReactNode;
  style: { left: string; top: string };
  tip?: ReactNode;
}) => {
  const className =
    "absolute z-10 grid -translate-x-1/2 -translate-y-1/2 place-items-center";

  return tip ? (
    <Tooltip>
      <TooltipTrigger render={<div className={className} style={style} />}>
        {children}
      </TooltipTrigger>
      <TooltipContent variant="card">{tip}</TooltipContent>
    </Tooltip>
  ) : (
    <div className={className} style={style}>
      {children}
    </div>
  );
};

/*
 * A region's map (#109): our own drawing of its land with every town, cave
 * and road where the game's region map has them. Roads you've walked are
 * blue, a tunnel is a row of dots, and each place is a button that opens
 * it: a town as a white pill holding what happens there, a cave as a small
 * dot, a road along its whole length. The place that is open is drawn in
 * the action red with its name on a tag. `litSlugs` lights a set of places
 * together (where one Pokémon is found): they glow in a soft red that fades
 * out and back, and the rest of the map goes pale. Up to eight lit roads
 * wear their names; past that the names would crowd, so a road shows its
 * own under the pointer or when it is opened.
 *
 * The drawing never gets smaller than it reads at (640px, more for a
 * region with more squares across, `getMapReadingWidth`): in less room
 * (a phone) it opens centred on `here`, or with no `here` on the lit
 * places, you drag it to move, and a round button brings you back.
 * `shownSlug` moves it to a place picked outside it (in a list under the
 * map). A `plain` place is only drawn, for a map that shows where things
 * are and opens nothing else.
 *
 * A map of two regions (the Johto games walk Johto, then Kanto) draws
 * them side by side, each as big as a map of one, joined by the road
 * between them. A switch on its corner slides from one to the other and
 * says which is in the window, and you can drag across too. It opens on the
 * open place's region, else yours, else the first with a lit place, and a
 * place opened or shown from outside the map slides to its region. The
 * switch counts the lit places of each, so none is missed off the window.
 *
 * Names are off at first, so the map reads as a drawing: only where you
 * are, the open place and the lit ones wear theirs. The Names button shows
 * every name, and the device remembers it for every map. A place with a
 * `tip` shows that card under the pointer and on focus.
 *
 * A town is a round picture of a city or of houses, blue once you've been
 * there. With `marksName` ("Milestones") a second button stands by Names:
 * off at first, it puts each place's marks on the map in place of its
 * picture, and the device remembers it too. With no `marksName` the marks
 * always show.
 */
export const RegionMap = ({
  here = null,
  label,
  litSlugs = null,
  map,
  marksName,
  notice,
  onPlaceSelect,
  opensSheet = false,
  places,
  pointedSlug = null,
  selectedSlug: chosenSlug,
  shownSlug = null,
}: {
  /* Where you are: its picture stands over that place, and a phone opens on it. */
  here?: { label: string; node: ReactNode; slug: string } | null;
  /* What the map is called: "Kanto map". */
  label: string;
  litSlugs?: ReadonlySet<string> | null;
  map: RegionMapData;
  /* What its marks are called, on the button that shows them: "Milestones". */
  marksName?: string;
  /* Stands on the map's top corner: what the lit places are, and its way out. */
  notice?: ReactNode;
  onPlaceSelect: (slug: string) => void;
  /* A place opens a sheet (below 1024px), not a panel beside the map. */
  opensSheet?: boolean;
  /* The places you can open, in the order the keyboard walks them. */
  places: RegionMapPlaceView[];
  /*
   * A place pointed at in a list beside the map: drawn as the open one
   * while its page is the one shown, and never turns the page.
   */
  pointedSlug?: string | null;
  /* The open place. Its page is brought when it changes. */
  selectedSlug: string | null;
  /* A place to bring into view when it changes: one picked in a list. */
  shownSlug?: string | null;
}) => {
  const viewport = useRef<HTMLDivElement>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  /* The drawing is bigger than its window, so it can be dragged about. */
  const [canMove, setCanMove] = useState(false);
  /* The region in the middle of the window, on a map of several. */
  const [areaIndex, setAreaIndex] = useState(0);
  /* The region a slide is on its way to, so the switch doesn't flick back. */
  const slidingTo = useRef<number | null>(null);
  const [namesChoice, chooseNames] = useStoredChoice(
    "voydex-map-names",
    nameChoices,
  );
  const namesOn = namesChoice === "on";
  const [marksChoice, chooseMarks] = useStoredChoice(
    "voydex-map-marks",
    markChoices,
  );
  const marksOn = !marksName || marksChoice === "on";
  const lit = litSlugs?.size ? litSlugs : null;
  const sheet = getMapSheet(map);
  const areas = map.areas ?? [];
  const areaCount = Math.max(areas.length, 1);
  const selectedSlug =
    pointedSlug && getDrawnMapPlace(map, pointedSlug)
      ? pointedSlug
      : chosenSlug;
  const roads = useMemo(() => getMapRoads(map), [map]);
  const tapRoom = useMemo(() => getRoadTapRoom(map), [map]);
  const coasts = useMemo(
    () => map.land.map((coast) => getCoastPath(map, coast)),
    [map],
  );
  const lakes = useMemo(
    () => (map.lakes ?? []).map((lake) => getCoastPath(map, lake)),
    [map],
  );

  const bySlug = useMemo(
    () => new Map(places.map((place) => [place.slug, place])),
    [places],
  );
  const getPoint = (slug: string | null | undefined) => {
    const drawn = slug ? getDrawnMapPlace(map, slug) : null;

    return drawn ? getMapPlaceAnchor(drawn.place).at : null;
  };
  const hereAt = here ? getDrawnMapPlace(map, here.slug) : null;
  const herePoint = hereAt ? getMapPlaceAnchor(hereAt.place).at : null;
  /* Lit roads wear their names while they are few enough to read apart. */
  const namesLit = (lit?.size ?? 0) <= maxNamedLit;

  /* The lit places of each region, as squares. */
  const litPoints = useMemo(() => {
    const byArea: MapPoint[][] = Array.from({ length: areaCount }, () => []);

    for (const slug of lit ?? []) {
      const drawn = getDrawnMapPlace(map, slug);

      if (drawn) {
        const at = getMapPlaceAnchor(drawn.place).at;

        byArea[getMapAreaIndex(map, at)].push(at);
      }
    }

    return byArea;
  }, [areaCount, lit, map]);
  /* Where the map opens with no `here`: the middle of the first region's lit places. */
  const litMiddle = getMiddle(litPoints.find((points) => points.length) ?? []);
  const home = herePoint ?? litMiddle;

  /*
   * Brings a square into the window. Where a region fits the window (a
   * map of two on a computer) its whole region comes, else the square
   * comes to the middle.
   */
  const bring = (point: MapPoint, behavior: ScrollBehavior) => {
    const frame = viewport.current;

    if (!frame) {
      return;
    }

    const [x, y] = toSheet(map, point);
    const areaWidth = frame.scrollWidth / areaCount;
    const index = getMapAreaIndex(map, point);

    if (areaCount > 1 && behavior !== "instant") {
      slidingTo.current = index;
      setAreaIndex(index);
    }

    frame.scrollTo({
      behavior,
      left:
        areaCount > 1 && areaWidth <= frame.clientWidth + 1
          ? index * areaWidth
          : (x / sheet.width) * frame.scrollWidth - frame.clientWidth / 2,
      top: (y / sheet.height) * frame.scrollHeight - frame.clientHeight / 2,
    });
  };
  /* The switch: slides to a region, onto you or its lit places when they are there. */
  const slideTo = (index: number) => {
    const frame = viewport.current;
    const target =
      herePoint && getMapAreaIndex(map, herePoint) === index
        ? herePoint
        : getMiddle(litPoints[index] ?? []);

    slidingTo.current = index;
    setAreaIndex(index);

    if (!frame) {
      return;
    }

    if (target) {
      bring(target, getGlide());

      return;
    }

    const areaWidth = frame.scrollWidth / areaCount;

    frame.scrollTo({
      behavior: getGlide(),
      left: index * areaWidth + Math.max(0, areaWidth - frame.clientWidth) / 2,
    });
  };
  /* Which region the middle of the window is on. */
  const readArea = () => {
    const frame = viewport.current;

    if (!frame || areaCount < 2 || !frame.scrollWidth) {
      return;
    }

    const index = Math.min(
      areaCount - 1,
      Math.floor(
        (frame.scrollLeft + frame.clientWidth / 2) /
          (frame.scrollWidth / areaCount),
      ),
    );

    if (slidingTo.current !== null) {
      if (slidingTo.current === index) {
        slidingTo.current = null;
      }

      return;
    }

    setAreaIndex(index);
  };
  /* A square shows in the window, clear of its edges. */
  const isInView = (point: MapPoint) => {
    const frame = viewport.current;

    if (!frame) {
      return true;
    }

    const x = (toSheet(map, point)[0] / sheet.width) * frame.scrollWidth;

    return (
      x >= frame.scrollLeft + 24 &&
      x <= frame.scrollLeft + frame.clientWidth - 24
    );
  };
  const actions = { bring, getPoint, isInView, readArea };
  const actionsRef = useRef(actions);
  const openOn = getPoint(chosenSlug) ?? home;
  const openOnRef = useRef(openOn);

  /* Before the effects below, so a new map opens with its own squares. */
  useLayoutEffect(() => {
    actionsRef.current = actions;
    openOnRef.current = openOn;
  });

  /* Opens on the open place, else on where you are, else on the lit places. */
  useLayoutEffect(() => {
    if (openOnRef.current) {
      actionsRef.current.bring(openOnRef.current, "instant");
    }

    actionsRef.current.readArea();
  }, [map]);

  /* A place picked in a list comes into view. */
  useEffect(() => {
    const point = actionsRef.current.getPoint(shownSlug);

    if (point) {
      actionsRef.current.bring(point, getGlide());
    }
  }, [map, shownSlug]);

  /* A place opened from outside the window (a badge in the row above) slides in. */
  useEffect(() => {
    const point = actionsRef.current.getPoint(chosenSlug);

    if (point && !actionsRef.current.isInView(point)) {
      actionsRef.current.bring(point, getGlide());
    }
  }, [chosenSlug, map]);

  useEffect(() => {
    const frame = viewport.current;

    if (!frame) {
      return;
    }

    const measure = () => {
      setCanMove(
        frame.scrollWidth > frame.clientWidth + 1 ||
          frame.scrollHeight > frame.clientHeight + 1,
      );
      actionsRef.current.readArea();
    };
    const observer = new ResizeObserver(measure);

    observer.observe(frame);
    measure();

    return () => observer.disconnect();
  }, []);

  const roadState = (slug: string) => ({
    known: bySlug.has(slug),
    lit: Boolean(lit?.has(slug)),
    walked: Boolean(bySlug.get(slug)?.walked),
  });

  return (
    <div data-slot="region-map" className="@container/map relative min-w-0">
      <div
        ref={viewport}
        role="group"
        aria-label={label}
        onScroll={readArea}
        onPointerDown={() => {
          slidingTo.current = null;
        }}
        onWheel={() => {
          slidingTo.current = null;
        }}
        className="bg-band no-scrollbar overflow-auto overscroll-x-contain rounded-2xl max-md:max-h-[min(30rem,62svh)]"
      >
        {/* Its layers stay its own, so nothing on the sheet lies over the buttons round it. */}
        <div
          className="relative isolate"
          style={{
            aspectRatio: `${sheet.width} / ${sheet.height}`,
            width: `max(${areaCount * 100}%, ${getMapReadingWidth(map)}px)`,
          }}
        >
          <svg
            aria-hidden
            viewBox={`0 0 ${sheet.width} ${sheet.height}`}
            className="absolute inset-0 size-full"
          >
            <g className={cn("transition-opacity", lit && "opacity-50")}>
              {coasts.map((coast) => (
                <path
                  key={coast}
                  d={coast}
                  className="stroke-map-shore fill-none"
                  strokeWidth={24}
                  strokeLinejoin="round"
                />
              ))}
              {/* Every coast's white line, then every land over them: land that overlaps is one land. */}
              {coasts.map((coast) => (
                <path
                  key={coast}
                  d={coast}
                  className="stroke-surface fill-none"
                  strokeWidth={6}
                  strokeLinejoin="round"
                />
              ))}
              {coasts.map((coast) => (
                <path key={coast} d={coast} className="fill-hill" />
              ))}
              {/* A lake is shallow water with the coast's white line round it. */}
              {lakes.map((lake) => (
                <path
                  key={lake}
                  d={lake}
                  className="fill-map-shore stroke-surface"
                  strokeWidth={3}
                  strokeLinejoin="round"
                />
              ))}
              {map.hills.map(([x, y, scale]) => {
                const [left, top] = toSheet(map, [x, y]);

                return (
                  <path
                    key={`${x}/${y}`}
                    d={hillPath}
                    transform={`translate(${left} ${top}) scale(${scale})`}
                    className="fill-map-hill"
                  />
                );
              })}
              {map.trees.map((tree) => {
                const [left, top] = toSheet(map, tree);

                return (
                  <g
                    key={tree.join("/")}
                    transform={`translate(${left} ${top})`}
                  >
                    <circle r={8} className="fill-map-tree" />
                    <circle
                      cx={11}
                      cy={4}
                      r={6.5}
                      className="fill-map-tree-2"
                    />
                  </g>
                );
              })}
              {map.waves.map((wave) => {
                const [left, top] = toSheet(map, wave);

                return (
                  <path
                    key={wave.join("/")}
                    d={wavePath}
                    transform={`translate(${left} ${top})`}
                    className="stroke-map-wave fill-none"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                );
              })}
              {/* Every road in white, then the walked ones in blue over them. */}
              {roads.map((road) =>
                road.tunnel ? null : (
                  <path
                    key={`${road.slug}/${road.path}`}
                    d={road.path}
                    className="stroke-surface fill-none"
                    strokeWidth={roadWidth}
                    strokeLinecap="round"
                  />
                ),
              )}
              {roads.map((road) =>
                !road.tunnel && roadState(road.slug).walked ? (
                  <g key={`${road.slug}/${road.path}`} data-walked={road.slug}>
                    <path
                      d={road.path}
                      className="stroke-surface fill-none"
                      strokeWidth={roadWidth + 5}
                      strokeLinecap="round"
                    />
                    <path
                      d={road.path}
                      className="stroke-progress fill-none"
                      strokeWidth={roadWidth}
                      strokeLinecap="round"
                    />
                  </g>
                ) : null,
              )}
              {/* A tunnel last, so its dots show on the street above it. */}
              {roads.map((road) =>
                road.tunnel && roadState(road.slug).known ? (
                  <path
                    key={`${road.slug}/${road.path}`}
                    d={road.path}
                    data-walked={
                      roadState(road.slug).walked ? road.slug : undefined
                    }
                    className={cn(
                      "fill-none",
                      roadState(road.slug).walked
                        ? "stroke-progress"
                        : "stroke-dash",
                    )}
                    strokeWidth={roadWidth}
                    strokeLinecap="round"
                    strokeDasharray={tunnelDash}
                  />
                ) : null,
              )}
            </g>
            {/* Under the pointer: the road comes forward a little. */}
            {roads.map((road) =>
              road.slug === hoveredSlug && road.slug !== selectedSlug ? (
                <path
                  key={`${road.slug}/${road.path}`}
                  d={road.path}
                  className="stroke-ink/15 fill-none"
                  strokeWidth={roadWidth + 12}
                  strokeLinecap="round"
                />
              ) : null,
            )}
            {/* Lit together: a soft red that fades out and back. */}
            {lit ? (
              <g className="animate-map-glow motion-reduce:animate-none">
                {roads.map((road) =>
                  roadState(road.slug).lit ? (
                    <g key={`${road.slug}/${road.path}`} data-lit={road.slug}>
                      <path
                        d={road.path}
                        className="stroke-action/12 fill-none"
                        strokeWidth={roadWidth + 18}
                        strokeLinecap="round"
                      />
                      <path
                        d={road.path}
                        className="stroke-surface fill-none"
                        strokeWidth={roadWidth + 6}
                        strokeLinecap="round"
                      />
                      <path
                        d={road.path}
                        className="stroke-action-lit fill-none"
                        strokeWidth={roadWidth + 1}
                        strokeLinecap="round"
                      />
                    </g>
                  ) : null,
                )}
              </g>
            ) : null}
            {/* The one that is open, in the action red. */}
            {roads.map((road) =>
              road.slug === selectedSlug ? (
                <g key={`${road.slug}/${road.path}`} data-picked={road.slug}>
                  <path
                    d={road.path}
                    className="stroke-action/18 fill-none"
                    strokeWidth={roadWidth + 16}
                    strokeLinecap="round"
                  />
                  <path
                    d={road.path}
                    className="stroke-surface fill-none"
                    strokeWidth={roadWidth + 6}
                    strokeLinecap="round"
                  />
                  <path
                    d={road.path}
                    className="stroke-action fill-none"
                    strokeWidth={roadWidth + 1}
                    strokeLinecap="round"
                    strokeDasharray={road.tunnel ? tunnelDash : undefined}
                  />
                </g>
              ) : null,
            )}
          </svg>

          {places.map((view) => {
            const place = map.places[view.slug];

            if (!place || place.kind === "inside") {
              return null;
            }

            const selected = view.slug === selectedSlug;
            const isLit = Boolean(lit?.has(view.slug));
            /*
             * While others are lit its mark steps back. Its name only goes
             * quiet, so it still reads.
             */
            const pale = lit !== null && !isLit;
            const paleClassName = pale && "opacity-55 grayscale";
            const anchor = getMapPlaceAnchor(place);
            const marks = marksOn ? (view.marks ?? []) : [];
            const tags = view.tags ?? [];
            const isRoad = place.kind === "route" || place.kind === "tunnel";
            /*
             * A cave's dot is 14px in a button of 24px, the least a tap
             * takes, so its name stands 5px nearer to keep its place.
             */
            const isDotButton =
              place.kind === "spot" && !view.plain && !marks.length;
            /*
             * Where its name stands from its dot or pill. You stand over the
             * place you are at, so its name goes under it.
             */
            const nameSide =
              place.label === "above" && hereAt?.slug !== view.slug
                ? cn(
                    "bottom-full left-1/2 -translate-x-1/2",
                    isDotButton ? "-mb-px" : "mb-1",
                  )
                : place.label === "right"
                  ? cn(
                      "top-1/2 left-full -translate-y-1/2",
                      isDotButton ? "ml-px" : "ml-1.5",
                    )
                  : cn(
                      "top-full left-1/2 -translate-x-1/2",
                      isDotButton ? "-mt-px" : "mt-1",
                    );
            const { box, stretches } = isRoad
              ? getRoadBoxes(map, place.roads)
              : { box: null, stretches: [] };
            const width = box ? Math.max(box.right - box.left, 1) : 1;
            const height = box ? Math.max(box.bottom - box.top, 1) : 1;
            const spot = isRoad ? (tapRoom.get(view.slug)?.spot ?? null) : null;
            const glow = isLit ? (
              <span
                aria-hidden
                data-lit={view.slug}
                className="animate-map-glow ring-action/55 pointer-events-none absolute -inset-1 rounded-full ring-[3px] motion-reduce:animate-none"
              />
            ) : null;
            /* Names are off at first: only yours, the open one and the lit ones show. */
            const named =
              namesOn || selected || isLit || hereAt?.slug === view.slug;
            const name = (
              <span
                className={cn(
                  !named && "sr-only",
                  "bg-surface/80 block rounded-full px-1.5 leading-tight whitespace-nowrap",
                  place.kind === "spot" ? "copy-number" : "copy-mark",
                  selected || isLit
                    ? "text-link"
                    : place.kind === "spot" || pale
                      ? "text-ink-3 group-hover/place:text-ink"
                      : "text-ink",
                )}
              >
                {view.name}
                {isRoad ? null : (
                  <>
                    {view.walked ? (
                      <span className="sr-only">, passed</span>
                    ) : null}
                    {here && hereAt?.slug === view.slug ? (
                      <span className="sr-only">, {here.label}</span>
                    ) : null}
                  </>
                )}
              </span>
            );
            const caveDotClassName = cn(
              "relative size-3.5 rounded-full transition-[scale,opacity] duration-150 group-hover/place:scale-125",
              paleClassName,
              view.walked
                ? "bg-progress inset-ring-surface inset-ring-2"
                : "bg-surface inset-ring-dash inset-ring-[3px]",
              selected && "outline-action outline-[3px] outline-offset-2",
            );
            /* A town's picture or a cave's dot: filled once you've been there. */
            const dot =
              place.kind === "town" ? (
                <span
                  data-map-town={view.slug}
                  className={cn(
                    "bubble relative grid size-6.5 place-items-center rounded-full transition-[scale,opacity] duration-150 group-hover/place:scale-115",
                    paleClassName,
                    view.walked
                      ? "bg-progress text-white"
                      : "bg-surface text-ink-3",
                    selected && "outline-action outline-[3px] outline-offset-2",
                  )}
                >
                  <AppIcon icon={getTownIcon(place.name)} size="sm" />
                  {glow}
                </span>
              ) : (
                <span className={caveDotClassName}>{glow}</span>
              );
            /* A cave's other way in: its dot and name again. The glow stays on the first. */
            const doorDot = (
              <>
                <span className={caveDotClassName} />
                <span className="absolute top-1/2 left-full ml-px -translate-y-1/2">
                  {name}
                </span>
              </>
            );

            const roadButton =
              box && !view.plain ? (
                <button
                  id={view.id}
                  type="button"
                  aria-haspopup={opensSheet ? "dialog" : undefined}
                  aria-current={selected ? "true" : undefined}
                  aria-label={`${view.name}${view.walked ? ", passed" : ""}`}
                  onClick={() => onPlaceSelect(view.slug)}
                  onPointerEnter={() => setHoveredSlug(view.slug)}
                  onPointerLeave={() => setHoveredSlug(null)}
                  className="focus-ring pointer-events-none absolute rounded-full"
                  style={{
                    height: share(height, sheet.height),
                    left: share(box.left, sheet.width),
                    top: share(box.top, sheet.height),
                    width: share(width, sheet.width),
                  }}
                >
                  {/* Its reach is added round the stretch, the same past both ends. */}
                  {stretches.map((stretch) => (
                    <span
                      key={`${stretch.left}/${stretch.top}/${stretch.right}/${stretch.bottom}`}
                      className="pointer-events-auto absolute -m-3 box-content cursor-pointer p-3 pointer-coarse:-m-5 pointer-coarse:p-5"
                      style={{
                        height: share(stretch.bottom - stretch.top, height),
                        left: share(stretch.left - box.left, width),
                        top: share(stretch.top - box.top, height),
                        width: share(stretch.right - stretch.left, width),
                      }}
                    />
                  ))}
                  {/*
                   * A short road lies under the reach of the towns and roads
                   * beside it: its own spot goes over them, clear of their dots.
                   */}
                  {spot ? (
                    <span
                      data-map-road-spot={view.slug}
                      className="pointer-events-auto absolute z-20 cursor-pointer"
                      style={{
                        height: share(spot.bottom - spot.top, height),
                        left: share(spot.left - box.left, width),
                        top: share(spot.top - box.top, height),
                        width: share(spot.right - spot.left, width),
                      }}
                    />
                  ) : null}
                </button>
              ) : null;

            return (
              <div key={view.slug} data-map-place={view.slug}>
                {/* A road is a button along its whole length. Its tip follows the pointer along it. */}
                {roadButton && view.tip ? (
                  <Tooltip trackCursorAxis="both">
                    <TooltipTrigger render={roadButton} />
                    <TooltipContent variant="card" sideOffset={16}>
                      {view.tip}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  roadButton
                )}

                {/* A road's name shows only while it is open or lit. */}
                {isRoad &&
                !marks.length &&
                (selected ||
                  (isLit && (namesLit || view.slug === hoveredSlug))) ? (
                  <span
                    aria-hidden
                    data-map-tag={view.slug}
                    className={cn(
                      "copy-mark pointer-events-none absolute z-10 grid min-h-6 place-items-center rounded-full px-2 whitespace-nowrap",
                      anchor.along !== "down"
                        ? "-translate-x-1/2 -translate-y-[calc(100%+0.625rem)]"
                        : place.tagSide === "left"
                          ? "-translate-x-[calc(100%+0.75rem)] -translate-y-1/2"
                          : "translate-x-3 -translate-y-1/2",
                      selected
                        ? "bg-action text-white"
                        : "bg-surface text-link inset-ring-action/25 inset-ring",
                    )}
                    style={toSheetShare(map, anchor.at)}
                  >
                    {view.name}
                  </span>
                ) : null}

                {/* A town, a cave, or a road with something on it: a dot or a pill, and its name. */}
                {!isRoad || marks.length ? (
                  <PlaceBox style={toSheetShare(map, anchor.at)} tip={view.tip}>
                    {marks.length ? (
                      <span
                        className={cn(
                          "bg-surface bubble relative flex items-center gap-0.5 rounded-full p-0.75 transition-opacity",
                          paleClassName,
                          selected &&
                            !marks.some((mark) => mark.selected) &&
                            "outline-action outline-[3px] outline-offset-1",
                        )}
                      >
                        {marks.map((mark) => (
                          <button
                            key={mark.key}
                            id={mark.id}
                            type="button"
                            aria-haspopup={opensSheet ? "dialog" : undefined}
                            aria-current={mark.selected ? "true" : undefined}
                            aria-label={mark.label}
                            onClick={mark.onSelect}
                            className={cn(
                              "focus-ring relative grid place-items-center rounded-full transition-[scale] duration-150 hover:scale-108 max-md:after:absolute max-md:after:-inset-x-0.5 max-md:after:-inset-y-2",
                              mark.selected &&
                                "outline-action outline-[3px] outline-offset-1",
                            )}
                          >
                            {mark.node}
                          </button>
                        ))}
                        {glow}
                      </span>
                    ) : null}
                    {isRoad ? (
                      <span className={cn("absolute", nameSide)}>{name}</span>
                    ) : view.plain ? (
                      <span className="relative grid place-items-center">
                        {dot}
                        <span className={cn("absolute", nameSide)}>{name}</span>
                      </span>
                    ) : (
                      <button
                        id={view.id}
                        type="button"
                        aria-haspopup={opensSheet ? "dialog" : undefined}
                        aria-current={selected ? "true" : undefined}
                        onClick={() => onPlaceSelect(view.slug)}
                        className={cn(
                          "focus-ring group/place rounded-full",
                          marks.length
                            ? /* A name is short: its tap area is 24px at least. */
                              cn(
                                "absolute grid min-h-6 min-w-6 place-items-center",
                                nameSide,
                                "mt-0 mb-0",
                              )
                            : "relative grid min-h-6 min-w-6 place-items-center after:absolute after:-inset-2 pointer-coarse:after:-inset-3.5",
                        )}
                      >
                        {marks.length ? null : dot}
                        {marks.length ? (
                          name
                        ) : (
                          <span className={cn("absolute", nameSide)}>
                            {name}
                          </span>
                        )}
                      </button>
                    )}
                    {/* What is inside it, while it is open or lit: past its name. */}
                    {tags.length ? (
                      <span
                        className={cn(
                          "absolute left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1",
                          place.label === "above"
                            ? "bottom-[calc(100%+1.75rem)]"
                            : "top-[calc(100%+1.75rem)]",
                        )}
                      >
                        {tags.map((tag) =>
                          tag.onSelect ? (
                            <button
                              key={tag.key}
                              type="button"
                              aria-haspopup={opensSheet ? "dialog" : undefined}
                              onClick={tag.onSelect}
                              className={cn(
                                tagClassName,
                                "focus-ring hover:bg-action-soft",
                              )}
                            >
                              {tag.label}
                            </button>
                          ) : (
                            <span key={tag.key} className={tagClassName}>
                              {tag.label}
                            </span>
                          ),
                        )}
                      </span>
                    ) : null}
                  </PlaceBox>
                ) : null}

                {/* Its other ways in: the same dot and name again. */}
                {place.kind === "spot" && !marks.length
                  ? place.doors?.map((door) => (
                      <PlaceBox
                        key={door.join("/")}
                        style={toSheetShare(map, door)}
                        tip={view.tip}
                      >
                        {view.plain ? (
                          <span className="relative grid place-items-center">
                            {doorDot}
                          </span>
                        ) : (
                          <button
                            type="button"
                            data-map-door={view.slug}
                            aria-haspopup={opensSheet ? "dialog" : undefined}
                            aria-current={selected ? "true" : undefined}
                            aria-label={`${view.name}, its other way in`}
                            onClick={() => onPlaceSelect(view.slug)}
                            className="focus-ring group/place relative grid min-h-6 min-w-6 place-items-center rounded-full after:absolute after:-inset-2 pointer-coarse:after:-inset-3.5"
                          >
                            {doorDot}
                          </button>
                        )}
                      </PlaceBox>
                    ))
                  : null}
              </div>
            );
          })}

          {/* You: over the place you are at, clear of its dot or pill. */}
          {here && herePoint ? (
            <span
              aria-hidden
              data-map-here={hereAt?.slug}
              className={cn(
                "pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+1.25rem)] transition-opacity",
                lit && "opacity-55",
              )}
              style={toSheetShare(map, herePoint)}
            >
              <span className="border-action bg-surface bubble grid rounded-full border-2 p-0.5">
                {here.node}
              </span>
            </span>
          ) : null}
        </div>
      </div>

      {areas.length > 1 || notice ? (
        <div
          className={cn(
            "absolute top-3 left-3 z-10 flex flex-col items-start gap-2",
            marksName
              ? "max-w-[calc(100%-8.5rem)]"
              : "max-w-[calc(100%-6.5rem)]",
          )}
        >
          {areas.length > 1 ? (
            <SegmentedControl
              ariaLabel={`${label}, its regions`}
              size="sm"
              selectedTone="strong"
              options={areas.map((area, index) => ({
                /* How many lit places it has, so none is missed off the window. */
                count: lit ? litPoints[index].length : undefined,
                label: area,
                value: String(index),
              }))}
              value={String(areaIndex)}
              onValueChange={(value) => slideTo(Number(value))}
            />
          ) : null}
          {notice}
        </div>
      ) : null}

      {/* Side by side, or one under the other where the map is a phone's width. */}
      <div className="absolute top-3 right-3 z-10 flex flex-col items-end gap-2 @md/map:flex-row">
        {marksName ? (
          <Button
            type="button"
            variant="secondary"
            aria-pressed={marksOn}
            onClick={() => chooseMarks(marksOn ? "off" : "on")}
          >
            {marksName}
          </Button>
        ) : null}
        <Button
          type="button"
          variant="secondary"
          aria-pressed={namesOn}
          onClick={() => chooseNames(namesOn ? "off" : "on")}
        >
          Names
        </Button>
      </div>

      {canMove && here && herePoint ? (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Back to ${here.label}`}
          onClick={() => {
            if (herePoint) {
              bring(herePoint, getGlide());
            }
          }}
          className="absolute right-3 bottom-3 z-10"
        >
          <AppIcon icon={appIcons.actions.recenter} />
        </Button>
      ) : null}
    </div>
  );
};
