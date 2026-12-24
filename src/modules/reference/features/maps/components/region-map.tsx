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
import { cn } from "@/shared/utils/cn";

import {
  getCoastPath,
  getMapReadingWidth,
  getDrawnPagePlace,
  getMapPages,
  getMapPlaceAnchor,
  getMapRoads,
  mapSheet,
  toSheet,
  toSheetShare,
} from "../data/region-map-drawing";
import type {
  MapRoad,
  RegionMap as RegionMapData,
  RegionMapPage,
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
const getRoadBoxes = (map: RegionMapPage, roads: readonly MapRoad[]) => {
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
  `${Math.round((value / of) * 1000) / 10}%`;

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
 * A map of two regions (the Johto games walk Johto, then Kanto) shows one
 * at a time, with a switch on its corner. It opens on the open place's
 * page, else yours, else the first with a lit place. A place opened or
 * shown from outside the map brings its page, and the switch counts the
 * lit places of each so none is missed on the page not shown.
 */
export const RegionMap = ({
  here = null,
  label,
  litSlugs = null,
  map: wholeMap,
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
  const lit = litSlugs?.size ? litSlugs : null;
  const pages = useMemo(() => getMapPages(wholeMap), [wholeMap]);
  const getPageIndex = (slug: string | null | undefined) => {
    const index = slug ? pages.findIndex((page) => slug in page.places) : -1;

    return index < 0 ? null : index;
  };
  /* A map opens on the open place's page, else yours, else the first with a lit place. */
  const homeIndex =
    getPageIndex(chosenSlug) ??
    getPageIndex(here?.slug) ??
    getPageIndex(
      [...(lit ?? [])].find((slug) => getPageIndex(slug) !== null),
    ) ??
    0;
  const [turned, setTurned] = useState({
    chosenSlug,
    index: homeIndex,
    shownSlug,
    wholeMap,
  });
  let pageIndex = turned.index;

  /* A place opened or shown from outside the map brings its page with it. */
  if (
    turned.wholeMap !== wholeMap ||
    turned.chosenSlug !== chosenSlug ||
    turned.shownSlug !== shownSlug
  ) {
    pageIndex =
      turned.wholeMap === wholeMap
        ? (getPageIndex(turned.shownSlug === shownSlug ? null : shownSlug) ??
          getPageIndex(turned.chosenSlug === chosenSlug ? null : chosenSlug) ??
          turned.index)
        : homeIndex;
    setTurned({ chosenSlug, index: pageIndex, shownSlug, wholeMap });
  }

  /* The page shown: all that is drawn below is this one drawing. */
  const map = pages[pageIndex] ?? wholeMap;
  const selectedSlug =
    pointedSlug && getDrawnPagePlace(map, pointedSlug)
      ? pointedSlug
      : chosenSlug;
  const roads = useMemo(() => getMapRoads(map), [map]);
  const coasts = useMemo(
    () => map.land.map((coast) => getCoastPath(map, coast)),
    [map],
  );
  const bySlug = useMemo(
    () => new Map(places.map((place) => [place.slug, place])),
    [places],
  );
  const hereAt = here ? getDrawnPagePlace(map, here.slug) : null;
  const herePoint = hereAt ? getMapPlaceAnchor(hereAt.place).at : null;
  /* Lit roads wear their names while they are few enough to read apart. */
  const namesLit = (lit?.size ?? 0) <= maxNamedLit;

  /* The middle of the lit places, where the map opens with no `here`. */
  const litMiddle = useMemo(() => {
    const points = [...(lit ?? [])].flatMap((slug) => {
      const drawn = getDrawnPagePlace(map, slug);

      return drawn ? [getMapPlaceAnchor(drawn.place).at] : [];
    });

    if (!points.length) {
      return null;
    }

    const xs = points.map(([x]) => x);
    const ys = points.map(([, y]) => y);

    return [
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
    ] as const;
  }, [lit, map]);
  const [homeX, homeY] = herePoint ?? litMiddle ?? [null, null];

  const centreOn = (
    [pointX, pointY]: readonly [number, number],
    behavior: ScrollBehavior,
  ) => {
    const frame = viewport.current;

    if (!frame) {
      return;
    }

    const [x, y] = toSheet(map, [pointX, pointY]);

    frame.scrollTo({
      behavior,
      left: (x / mapSheet.width) * frame.scrollWidth - frame.clientWidth / 2,
      top: (y / mapSheet.height) * frame.scrollHeight - frame.clientHeight / 2,
    });
  };
  const centre = (behavior: ScrollBehavior) => {
    if (homeX !== null && homeY !== null) {
      centreOn([homeX, homeY], behavior);
    }
  };
  const centreRef = useRef(centre);
  const centreOnRef = useRef(centreOn);

  useEffect(() => {
    centreRef.current = centre;
    centreOnRef.current = centreOn;
  });

  /* Opens on where you are, or on the lit places. */
  useLayoutEffect(() => {
    centreRef.current("instant");
  }, [map]);

  /* A place picked in a list comes into view. */
  useEffect(() => {
    const drawn = shownSlug ? getDrawnPagePlace(map, shownSlug) : null;

    if (drawn) {
      centreOnRef.current(getMapPlaceAnchor(drawn.place).at, "smooth");
    }
  }, [map, shownSlug]);

  useEffect(() => {
    const frame = viewport.current;

    if (!frame) {
      return;
    }

    const measure = () =>
      setCanMove(
        frame.scrollWidth > frame.clientWidth + 1 ||
          frame.scrollHeight > frame.clientHeight + 1,
      );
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
    <div data-slot="region-map" className="relative min-w-0">
      <div
        ref={viewport}
        role="group"
        aria-label={pages.length > 1 ? `${label}, ${map.name}` : label}
        className="bg-band no-scrollbar overflow-auto overscroll-x-contain rounded-2xl max-md:max-h-[min(30rem,62svh)]"
      >
        <div
          className="relative"
          style={{
            aspectRatio: `${mapSheet.width} / ${mapSheet.height}`,
            width: `max(100%, ${getMapReadingWidth(map)}px)`,
          }}
        >
          <svg
            aria-hidden
            viewBox={`0 0 ${mapSheet.width} ${mapSheet.height}`}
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
              {coasts.map((coast) => (
                <path
                  key={coast}
                  d={coast}
                  className="fill-hill stroke-surface"
                  strokeWidth={3}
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
            const marks = view.marks ?? [];
            const tags = view.tags ?? [];
            const isRoad = place.kind === "route" || place.kind === "tunnel";
            /* Where its name stands from its dot or pill. */
            const nameSide =
              place.label === "above"
                ? "bottom-full left-1/2 mb-1 -translate-x-1/2"
                : place.label === "right"
                  ? "top-1/2 left-full ml-1.5 -translate-y-1/2"
                  : "top-full left-1/2 mt-1 -translate-x-1/2";
            const { box, stretches } = isRoad
              ? getRoadBoxes(map, place.roads)
              : { box: null, stretches: [] };
            const width = box ? Math.max(box.right - box.left, 1) : 1;
            const height = box ? Math.max(box.bottom - box.top, 1) : 1;
            const glow = isLit ? (
              <span
                aria-hidden
                data-lit={view.slug}
                className="animate-map-glow ring-action/55 pointer-events-none absolute -inset-1 rounded-full ring-[3px] motion-reduce:animate-none"
              />
            ) : null;
            const name = (
              <span
                className={cn(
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
            /* A town's or a cave's dot: filled once you've been there. */
            const dot = (
              <span
                className={cn(
                  "relative rounded-full transition-[scale,opacity] duration-150 group-hover/place:scale-125",
                  paleClassName,
                  place.kind === "town" ? "size-4.5" : "size-3.5",
                  view.walked
                    ? "bg-progress inset-ring-surface inset-ring-2"
                    : "bg-surface inset-ring-dash inset-ring-[3px]",
                  selected && "outline-action outline-[3px] outline-offset-2",
                )}
              >
                {glow}
              </span>
            );

            return (
              <div key={view.slug} data-map-place={view.slug}>
                {/* A road is a button along its whole length. */}
                {box && !view.plain ? (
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
                      height: share(height, mapSheet.height),
                      left: share(box.left, mapSheet.width),
                      top: share(box.top, mapSheet.height),
                      width: share(width, mapSheet.width),
                    }}
                  >
                    {stretches.map((stretch) => (
                      <span
                        key={`${stretch.left}/${stretch.top}/${stretch.right}/${stretch.bottom}`}
                        className="pointer-events-auto absolute -m-3 cursor-pointer p-3 pointer-coarse:-m-5 pointer-coarse:p-5"
                        style={{
                          height: share(stretch.bottom - stretch.top, height),
                          left: share(stretch.left - box.left, width),
                          top: share(stretch.top - box.top, height),
                          width: share(stretch.right - stretch.left, width),
                        }}
                      />
                    ))}
                  </button>
                ) : null}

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
                    style={toSheetShare(map, place.tagAt ?? anchor.at)}
                  >
                    {view.name}
                  </span>
                ) : null}

                {/* A town, a cave, or a road with something on it: a dot or a pill, and its name. */}
                {!isRoad || marks.length ? (
                  <div
                    className={cn(
                      "absolute z-10 grid -translate-x-1/2 -translate-y-1/2 place-items-center",
                    )}
                    style={toSheetShare(map, anchor.at)}
                  >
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
                            : "relative grid place-items-center after:absolute after:-inset-2 pointer-coarse:after:-inset-3.5",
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
                  </div>
                ) : null}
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

      {pages.length > 1 || notice ? (
        <div className="absolute top-3 left-3 z-10 flex max-w-[calc(100%-1.5rem)] flex-col items-start gap-2">
          {pages.length > 1 ? (
            <SegmentedControl
              ariaLabel={`${label}, its regions`}
              size="sm"
              selectedTone="strong"
              options={pages.map((page, index) => ({
                /* How many lit places it has, so none is missed on the page not shown. */
                count: lit
                  ? [...lit].filter((slug) => slug in page.places).length
                  : undefined,
                label: page.name,
                value: String(index),
              }))}
              value={String(pageIndex)}
              onValueChange={(value) =>
                setTurned({
                  chosenSlug,
                  index: Number(value),
                  shownSlug,
                  wholeMap,
                })
              }
            />
          ) : null}
          {notice}
        </div>
      ) : null}

      {canMove && here && herePoint ? (
        <Button
          type="button"
          variant="secondary"
          size="icon"
          aria-label={`Back to ${here.label}`}
          onClick={() => centre("smooth")}
          className="absolute right-3 bottom-3 z-10"
        >
          <AppIcon icon={appIcons.actions.recenter} />
        </Button>
      ) : null}
    </div>
  );
};
