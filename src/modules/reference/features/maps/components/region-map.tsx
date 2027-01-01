"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { SegmentedControl } from "@/shared/components/choices/segmented-control";
import {
  AppIcon,
  appIcons,
  type AppIconComponent,
} from "@/shared/components/labels/app-icon";
import { Button } from "@/shared/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shared/components/ui/tooltip";
import { getHoverFocusHandlers } from "@/shared/hooks/use-hover-focus";
import { useStoredChoice } from "@/shared/hooks/use-stored-choice";
import { cn } from "@/shared/utils/cn";

import {
  getCoastPath,
  getDrawnMapPlace,
  getDrawnMapSlugs,
  getMapAreaIndex,
  getMapPlaceAnchor,
  getMapReadingWidth,
  getMapGroundReach,
  getMapRoads,
  getMapSheet,
  getMapTownBlock,
  isMapCity,
  mapRoadWidth as roadWidth,
  toSheet,
  toSheetShare,
  type MapRoadDrawing,
} from "../data/region-map-drawing";
import { getRoadTapRoom } from "../data/region-map-taps";
import type {
  MapLabelSide,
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
};

export type RegionMapPlaceView = {
  /* One small picture on the corner of a charted map's town, as the next badge on its town. Its marks take its place. */
  corner?: { label: string; node: ReactNode };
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

/* A tunnel as round dots, where a map does not place each dot itself: a dash too short to see, a gap, round ends. */
const tunnelDash = `${roadWidth * 0.1} ${roadWidth * 1.9}`;

const hillPath = "M-26 12Q-12 -16 -4 -14Q4 -12 10 0Q16 -8 20 -4Q28 4 32 12Z";
/* A charted map's hill: one peak with snow on it. */
const peakPath = "M-24 18.5L-3.2 -18.5Q0 -22.5 3.2 -18.5L24 18.5Z";
const peakSnowPath =
  "M-3.2 -18.5Q0 -22.5 3.2 -18.5L7.7 -6.7L1.6 -9.6L-7.2 -5.9Z";
const wavePath = "M-14 0q7 -7 14 0q7 7 14 0";

/* Past this many lit places their names crowd, so a road shows its own under the pointer. */
const maxNamedLit = 8;

/* A small name on the map: a road's, or a place inside a town. */
const tagClassName =
  "bg-surface text-link copy-mark inset-ring-action/25 grid min-h-6 place-items-center rounded-full px-2 whitespace-nowrap inset-ring";

/* A town's or a cave's button: what it takes past its picture lies under a short road's spot. */
const placeReachClassName =
  "min-h-6 min-w-6 place-items-center outline-none after:absolute after:-inset-2 after:z-1 pointer-coarse:after:-inset-3.5";

/*
 * The focus ring of a button whose reach lies over its neighbours. Only the
 * ring goes over them: `focus-ring` lifts all of the button, and its reach
 * would take their clicks.
 */
const MapFocusRing = ({ className }: { className: string }) => (
  <span
    aria-hidden
    data-focus-ring
    className={cn(
      "pointer-events-none absolute inset-0 z-20 rounded-[inherit] outline-offset-2 outline-(--focus)",
      className,
    )}
  />
);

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
/* Where a name stands from its place, and how far: nearer to a dot, which sits in a bigger button. */
const nameSideClassNames = {
  above: "bottom-full left-1/2 -translate-x-1/2",
  below: "top-full left-1/2 -translate-x-1/2",
  "below-left": "top-full right-1/2",
  "below-right": "top-full left-1/2",
  left: "top-1/2 right-full -translate-y-1/2",
  right: "top-1/2 left-full -translate-y-1/2",
} as const satisfies Record<MapLabelSide, string>;
/* The margin that moves a name away from its place, by the side it stands on. */
const nameMargins = {
  above: "marginBottom",
  below: "marginTop",
  "below-left": "marginTop",
  "below-right": "marginTop",
  left: "marginRight",
  right: "marginLeft",
} as const satisfies Record<MapLabelSide, string>;
const nameGapClassNames = {
  /* You stand on it, a little wider than its dot. */
  here: {
    above: "mb-1.5",
    below: "mt-1.5",
    "below-left": "mt-1.5 mr-1.5",
    "below-right": "mt-1.5 ml-1.5",
    left: "mr-2",
    right: "ml-2",
  },
  dot: {
    above: "-mb-px",
    below: "-mt-px",
    "below-left": "-mt-px",
    "below-right": "-mt-px",
    left: "mr-px",
    right: "ml-px",
  },
  mark: {
    above: "mb-1",
    below: "mt-1",
    "below-left": "mt-1 mr-1",
    "below-right": "mt-1 ml-1",
    left: "mr-1.5",
    right: "ml-1.5",
  },
} as const satisfies Record<string, Record<MapLabelSide, string>>;

/* You on the map: your first Pokémon in a small round picture. Red is only for what is open. */
const MapYou = ({
  node,
  selected = false,
  slug,
}: {
  node: ReactNode;
  selected?: boolean;
  slug: string;
}) => (
  <span
    aria-hidden
    data-map-here={slug}
    className={cn(
      "border-surface bg-surface relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full border-2",
      selected && "outline-action outline-[3px] outline-offset-1",
    )}
  >
    <span className="absolute top-1/2 left-1/2 -translate-1/2 scale-80">
      {node}
    </span>
  </span>
);

const getTownIcon = (town: { league?: true; name: string }) =>
  town.league
    ? appIcons.milestones.champion
    : isMapCity(town)
      ? appIcons.places.city
      : appIcons.places.town;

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

/*
 * A town's or a cave's place on the map, with its tip when it has one.
 * It has no layer of its own (no `z-index`, no `translate`), so what is in
 * it takes its own on the sheet: the reach of a tap at the bottom (`z-1`),
 * then the spot of a short road (`z-5`), then all you can see (`z-10`). A
 * click on a picture or a name is then always its own.
 */
const PlaceBox = ({
  children,
  style,
  tip,
}: {
  children: ReactNode;
  style: { left: string; top: string };
  tip?: ReactNode;
}) => {
  const className = "relative grid w-max place-items-center";

  return (
    <div className="absolute grid size-0 place-content-center" style={style}>
      {tip ? (
        <Tooltip>
          <TooltipTrigger render={<div className={className} />}>
            {children}
          </TooltipTrigger>
          <TooltipContent variant="card">{tip}</TooltipContent>
        </Tooltip>
      ) : (
        <div className={className}>{children}</div>
      )}
    </div>
  );
};

const chartedRoadTones = {
  lit: { end: "fill-action-lit", line: "stroke-action-lit" },
  open: { end: "fill-action", line: "stroke-action" },
};

/*
 * A road of a charted map in red: the same squares, the same width and the
 * same ends as the grey road under it. An end that reaches nothing is round.
 */
const ChartedRoad = ({
  road,
  tone,
}: {
  road: MapRoadDrawing;
  tone: keyof typeof chartedRoadTones;
}) => {
  const { end, line } = chartedRoadTones[tone];

  if (road.dots) {
    return (
      <path
        d={road.dotsPath ?? road.path}
        className={cn(line, "fill-none")}
        strokeWidth={roadWidth}
        strokeLinecap="round"
        strokeDasharray={road.dotsPath ? undefined : tunnelDash}
      />
    );
  }

  return (
    <>
      <path
        d={road.path}
        className={cn(line, "fill-none")}
        strokeWidth={roadWidth}
      />
      {road.openEnds.map(([x, y]) => (
        <circle
          key={`${x}/${y}`}
          className={end}
          cx={x}
          cy={y}
          r={roadWidth / 2}
        />
      ))}
    </>
  );
};

/*
 * What the map shows or hides (its names, its milestones): a button with
 * its word where there is room, only its icon where the map is a phone's
 * width, so the two stay off the map.
 */
const MapLayerToggle = ({
  icon,
  label,
  on,
  onToggle,
}: {
  icon: AppIconComponent;
  label: string;
  on: boolean;
  onToggle: () => void;
}) => (
  <>
    <Button
      type="button"
      variant="secondary"
      size="icon"
      aria-label={label}
      aria-pressed={on}
      onClick={onToggle}
      className="@md/map:hidden"
    >
      <AppIcon icon={icon} />
    </Button>
    <Button
      type="button"
      variant="secondary"
      aria-pressed={on}
      onClick={onToggle}
      className="hidden @md/map:inline-flex"
    >
      {label}
    </Button>
  </>
);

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
 * On a page a thin line ends it, since its sea is nearly the page's blue. In
 * a sheet it has none.
 * A page that stands something under it below 1024px sets
 * `--region-map-height`, so both fit the screen.
 * `shownSlug` moves it to a place picked outside it (in a list under the
 * map). `onPlacePoint` names the place under the pointer or the keyboard,
 * so a list beside the map can light the same place. A `plain` place is
 * only drawn, for a map that shows where things are and opens nothing else.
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
 * there. A charted map (`look`, #690) draws the same with other marks: a
 * town is a block, big for a city, cream until you've been there and blue
 * after, and the roads end at it. A road is grey until you walk it, a way
 * over the water is dots, a cave is a small square, a forest or a park is
 * an area, and a red ring round a town says you are there, with your
 * picture small on its corner. With `marksName` ("Milestones") a second button stands by Names:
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
  onPlacePoint,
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
  /*
   * The place under the pointer or the keyboard, and null once it leaves:
   * for a list beside the map that lights the same place.
   */
  onPlacePoint?: (slug: string | null) => void;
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
  /*
   * The open place. Its page is brought when it changes. One inside another
   * is drawn as the place it is entered from, or as both of them.
   */
  selectedSlug: string | null;
  /* A place to bring into view when it changes: one picked in a list. */
  shownSlug?: string | null;
}) => {
  const viewport = useRef<HTMLDivElement>(null);
  /* The buttons on the map's corner: no road's name stands behind them. */
  const controls = useRef<HTMLDivElement>(null);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  /* The place under the pointer or the keyboard: here, and for whoever listens. */
  const pointAt = (slug: string | null) => {
    setHoveredSlug(slug);
    onPlacePoint?.(slug);
  };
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
  const charted = map.look === "charted";
  const sheet = getMapSheet(map);
  /* Sheet units for one square, and a length in squares as a share of the sheet's width. */
  const square = sheet.width / (map.frame[2] - map.frame[0]);
  const squares = (count: number) =>
    `${Math.round((count / (map.frame[2] - map.frame[0])) * 10000) / 100}cqw`;
  const areas = map.areas ?? [];
  const areaCount = Math.max(areas.length, 1);
  const selectedSlug =
    pointedSlug && getDrawnMapPlace(map, pointedSlug)
      ? pointedSlug
      : chosenSlug;
  /* What is drawn as open: the place itself, or each one it is entered from. */
  const picked = new Set(
    selectedSlug ? getDrawnMapSlugs(map, selectedSlug) : [],
  );
  const landId = useId();
  const roads = useMemo(() => getMapRoads(map), [map]);
  const tapRoom = useMemo(() => getRoadTapRoom(map), [map]);
  const coasts = useMemo(
    () => map.land.map((coast) => getCoastPath(map, coast)),
    [map],
  );
  const uplands = useMemo(
    () => (map.uplands ?? []).map((upland) => getCoastPath(map, upland)),
    [map],
  );
  const lakes = useMemo(
    () => (map.lakes ?? []).map((lake) => getCoastPath(map, lake)),
    [map],
  );
  const grounds = useMemo(
    () =>
      Object.entries(map.places).flatMap(([slug, place]) =>
        place.kind === "spot" && place.ground
          ? [{ ground: place.ground, slug }]
          : [],
      ),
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
  /* The dots that only lead to a cave: open, the cave is red and not its way. A cave with two mouths is its dots too. */
  const isWayTo = (slug: string) => {
    const place = map.places[slug];

    return place?.kind === "spot" && !place.doors;
  };
  /* A cave with two mouths and no road between them (Diglett's Cave) shows how they join while it is open. */
  const [pickedSlug] = picked;
  const openCave = pickedSlug ? map.places[pickedSlug] : null;
  const underground =
    openCave?.kind === "spot" && !openCave.roads && openCave.doors
      ? openCave.doors.map((door) => [openCave.at, door] as const)
      : [];
  const hereAt = here ? getDrawnMapPlace(map, here.slug) : null;
  const herePoint = hereAt ? getMapPlaceAnchor(hereAt.place).at : null;
  /* With marks on its place you are first in their pill, else you stand on it. */
  const hereInPill =
    marksOn && Boolean(hereAt && bySlug.get(hereAt.slug)?.marks?.length);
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

  /*
   * `clearTags`: a road's name stands over its road, and under it where that
   * would put it behind the map's buttons. Read after every draw from where
   * the name would stand over the road, whichever side it is on now, so the
   * answer never flips back and forth.
   */
  useLayoutEffect(() => {
    const bar = controls.current?.getBoundingClientRect();

    if (!bar) {
      return;
    }

    viewport.current
      ?.querySelectorAll<HTMLElement>("[data-map-tag-over]")
      .forEach((tag) => {
        const frame = tag.offsetParent?.getBoundingClientRect();
        const { height, left, right } = tag.getBoundingClientRect();
        /* The road's own line, then the name's top over it with its gap (20px at most). */
        const road = (frame?.top ?? 0) + tag.offsetTop;
        const top = road - height - 20;
        const behind =
          right > bar.left - 4 &&
          left < bar.right + 4 &&
          road > bar.top &&
          top < bar.bottom + 4;

        tag.toggleAttribute("data-under", behind);
      });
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
  const solidRoads = roads.filter((road) => !road.dots);
  const walkedRoads = solidRoads.filter((road) => roadState(road.slug).walked);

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
        className="bg-band no-scrollbar scroll-p-14 overflow-auto overscroll-x-contain rounded-2xl max-md:max-h-(--region-map-height,min(30rem,62svh)) md:max-lg:max-h-(--region-map-height,none)"
      >
        {/* Its layers stay its own, so nothing on the sheet lies over the buttons round it. */}
        <div
          className="@container/sheet relative isolate"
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
              {/* Shallow water round the land. A charted map has only the white line. */}
              {charted
                ? null
                : coasts.map((coast) => (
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
              {/* High ground: a calm tone of its own on the land, never past its shore. */}
              <clipPath id={landId}>
                {coasts.map((coast) => (
                  <path key={coast} d={coast} />
                ))}
              </clipPath>
              <g clipPath={`url(#${landId})`}>
                {uplands.map((upland) => (
                  <path key={upland} d={upland} className="fill-map-upland" />
                ))}
              </g>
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

                return charted ? (
                  <g
                    key={`${x}/${y}`}
                    transform={`translate(${left} ${top}) scale(${scale})`}
                  >
                    <path d={peakPath} className="fill-map-peak" />
                    <path d={peakSnowPath} className="fill-map-peak-snow" />
                  </g>
                ) : (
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
                    className={cn(charted && "opacity-60")}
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
              {/* The ground a place covers: an area under its dot, with its own trees. */}
              {grounds.map(({ ground, slug }) => {
                const [left, top] = toSheet(map, ground.at);
                const [across, down] = [
                  ground.size[0] * square,
                  ground.size[1] * square,
                ];

                return (
                  <g key={slug} data-map-ground={slug}>
                    <rect
                      x={left - across / 2}
                      y={top - down / 2}
                      width={across}
                      height={down}
                      rx={12}
                      className="fill-map-wood stroke-map-wood-edge"
                      strokeWidth={2.5}
                    />
                    {ground.trees.map((tree) => {
                      const [x, y] = toSheet(map, tree);

                      return (
                        <g
                          key={tree.join("/")}
                          transform={`translate(${x} ${y})`}
                        >
                          <circle r={8} className="fill-map-wood-edge" />
                          <circle
                            cx={10}
                            cy={4}
                            r={6}
                            className="fill-map-tree"
                          />
                        </g>
                      );
                    })}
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
              {/* A tunnel under the land, below every road. */}
              {underground.map(([from, to]) => {
                const [a, b] = [toSheet(map, from), toSheet(map, to)];

                return (
                  <path
                    key={to.join("/")}
                    data-map-underground={pickedSlug}
                    d={`M${a.join(" ")}L${b.join(" ")}`}
                    className="stroke-action/45 fill-none"
                    strokeWidth={3}
                    strokeDasharray="9 7"
                  />
                );
              })}
              {/*
               * Every road in white, then the walked ones in blue over them.
               * On a charted map a road is grey on a white bed and ends
               * square, so it stops at the edge of the road it meets. There
               * each layer is one shape: two roads drawn apart leave a
               * hairline where they touch (Route 9 into Route 10), since
               * each covers half of the pixel between them.
               */}
              {charted ? (
                <path
                  d={solidRoads.map((road) => road.bedPath).join("")}
                  className="stroke-surface fill-none"
                  strokeWidth={roadWidth + 5}
                />
              ) : null}
              {roads.flatMap((road) =>
                road.openEnds.map(([x, y]) => (
                  <circle
                    key={`${road.slug}/${x}/${y}`}
                    cx={x}
                    cy={y}
                    r={(roadWidth + 5) / 2}
                    className="fill-surface"
                  />
                )),
              )}
              {charted ? (
                <path
                  data-map-roads=""
                  d={solidRoads.map((road) => road.path).join("")}
                  className="stroke-map-road fill-none"
                  strokeWidth={roadWidth}
                />
              ) : (
                solidRoads.map((road) => (
                  <path
                    key={`${road.slug}/${road.path}`}
                    d={road.path}
                    className="stroke-surface fill-none"
                    strokeWidth={roadWidth}
                    strokeLinecap="round"
                  />
                ))
              )}
              {/* An end that reaches nothing is round, so the road reads as finished there and not cut. */}
              {roads.flatMap((road) =>
                road.openEnds.map(([x, y]) => (
                  <circle
                    key={`${road.slug}/${x}/${y}`}
                    data-map-road-end={road.slug}
                    cx={x}
                    cy={y}
                    r={roadWidth / 2}
                    className={
                      roadState(road.slug).walked
                        ? "fill-progress"
                        : "fill-map-road"
                    }
                  />
                )),
              )}
              {charted ? (
                walkedRoads.length ? (
                  <path
                    data-walked={[
                      ...new Set(walkedRoads.map((road) => road.slug)),
                    ].join(" ")}
                    d={walkedRoads.map((road) => road.path).join("")}
                    className="stroke-progress fill-none"
                    strokeWidth={roadWidth}
                  />
                ) : null
              ) : (
                walkedRoads.map((road) => (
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
                ))
              )}
              {/* Dots last, so a tunnel's show on the street above it. A tunnel is drawn once its place is known. */}
              {roads.map((road) =>
                road.dots && (!road.tunnel || roadState(road.slug).known) ? (
                  <path
                    key={`${road.slug}/${road.path}`}
                    d={road.dotsPath ?? road.path}
                    data-walked={
                      roadState(road.slug).walked ? road.slug : undefined
                    }
                    className={cn(
                      "fill-none",
                      roadState(road.slug).walked
                        ? "stroke-progress"
                        : charted
                          ? "stroke-map-road"
                          : "stroke-dash",
                    )}
                    strokeWidth={roadWidth}
                    strokeLinecap="round"
                    strokeDasharray={road.dotsPath ? undefined : tunnelDash}
                  />
                ) : null,
              )}
            </g>
            {/* Under the pointer: the road comes forward a little. */}
            {roads.map((road) =>
              road.slug === hoveredSlug && !picked.has(road.slug) ? (
                <path
                  key={`${road.slug}/${road.path}`}
                  d={road.path}
                  className="stroke-ink/15 fill-none"
                  strokeWidth={roadWidth + 12}
                  strokeLinecap={charted && !road.dots ? "butt" : "round"}
                />
              ) : null,
            )}
            {/*
             * Lit together: a soft red that fades out and back. On a charted
             * map it is the road itself, as the open one is, so it never
             * runs past its corner or over the road it meets.
             */}
            {lit ? (
              <g className="animate-map-glow motion-reduce:animate-none">
                {roads.map((road) =>
                  roadState(road.slug).lit ? (
                    <g key={`${road.slug}/${road.path}`} data-lit={road.slug}>
                      {charted ? (
                        <ChartedRoad road={road} tone="lit" />
                      ) : (
                        <>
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
                        </>
                      )}
                    </g>
                  ) : null,
                )}
              </g>
            ) : null}
            {/*
             * The one that is open, in the action red. On a charted map it
             * is the road itself, red where it was grey or blue: the same
             * squares, the same width, the same square ends, on the white
             * edge every road has, with nothing round it. An end that reaches nothing is
             * round, as in blue.
             */}
            {charted
              ? (() => {
                  const open = roads.filter(
                    (road) => picked.has(road.slug) && !isWayTo(road.slug),
                  );

                  return [...new Set(open.map((road) => road.slug))].map(
                    (slug) => (
                      <g key={slug} data-picked={slug}>
                        {open
                          .filter((road) => road.slug === slug)
                          .map((road) => (
                            <ChartedRoad
                              key={road.path}
                              road={road}
                              tone="open"
                            />
                          ))}
                      </g>
                    ),
                  );
                })()
              : roads.map((road) =>
                  picked.has(road.slug) && !isWayTo(road.slug) ? (
                    <g
                      key={`${road.slug}/${road.path}`}
                      data-picked={road.slug}
                      className="fill-none"
                      strokeLinecap="round"
                    >
                      <path
                        d={road.path}
                        className="stroke-action"
                        opacity={0.18}
                        strokeWidth={roadWidth + 16}
                      />
                      <path
                        d={road.path}
                        className="stroke-surface"
                        strokeWidth={roadWidth + 6}
                      />
                      <path
                        d={road.dots ? (road.dotsPath ?? road.path) : road.path}
                        className="stroke-action"
                        strokeWidth={roadWidth + 1}
                        strokeDasharray={
                          road.dots && !road.dotsPath ? tunnelDash : undefined
                        }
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

            const selected = picked.has(view.slug);
            const isLit = Boolean(lit?.has(view.slug));
            /* Under the pointer or the keyboard with no tip to name it: its own name shows. */
            const pointed = view.slug === hoveredSlug && !view.tip;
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
            const isHere = hereAt?.slug === view.slug;
            /* A charted map's town: a block as big as its squares, its corners as round. */
            const block =
              charted && place.kind === "town" ? getMapTownBlock(place) : null;
            const blockCorner = squares(isMapCity(place) ? 0.31 : 0.22);
            /* Where its name stands from its dot or pill. */
            const side = place.label ?? "below";
            const nameSide = cn(
              nameSideClassNames[side],
              nameGapClassNames[
                isHere && !block && !marks.length
                  ? "here"
                  : isDotButton
                    ? "dot"
                    : "mark"
              ][side],
            );
            /* A name stands past its place's ground, not on it: the ground's reach, less the half of its button. */
            const groundReach = getMapGroundReach(place, side);
            const nameStyle = groundReach
              ? {
                  [nameMargins[side]]:
                    `max(1px, calc(${squares(groundReach)} - 0.625rem))`,
                }
              : undefined;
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
              namesOn ||
              selected ||
              isLit ||
              pointed ||
              hereAt?.slug === view.slug;
            const name = (
              <span
                data-map-name={view.slug}
                className={cn(
                  !named && "sr-only",
                  "block rounded-full px-1.5 leading-tight whitespace-nowrap",
                  /* A charted map's names may lie on a road, so none shows through. */
                  charted ? "bg-surface" : "bg-surface/80",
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
                    {here && isHere ? (
                      <span className="sr-only">, {here.label}</span>
                    ) : null}
                    {view.corner && block && !marks.length ? (
                      <span className="sr-only">, {view.corner.label}</span>
                    ) : null}
                  </>
                )}
              </span>
            );
            const caveDotClassName = cn(
              "relative z-10 transition-[scale,opacity] duration-150 group-hover/place:scale-125",
              charted ? "size-4 rounded-xs" : "size-3.5 rounded-full",
              paleClassName,
              view.walked
                ? "bg-progress inset-ring-surface inset-ring-2"
                : charted
                  ? "bg-surface inset-ring-ink-3/80 inset-ring-[3px]"
                  : "bg-surface inset-ring-dash inset-ring-[3px]",
              selected && "outline-action outline-[3px] outline-offset-2",
            );
            /* A town's picture or a cave's dot: filled once you've been there. */
            const dot = block ? (
              <span
                data-map-town={view.slug}
                className={cn(
                  "relative z-10 grid min-h-6 min-w-6 place-items-center border-2 transition-[scale,opacity] duration-150 group-hover/place:scale-105",
                  /* A block stays solid while others are lit, so no road shows through it: only its picture fades. */
                  pale && "grayscale",
                  view.walked
                    ? "bg-progress border-surface text-white"
                    : "bg-surface border-map-road text-map-road",
                  selected && "outline-action outline-[3px] outline-offset-2",
                )}
                style={{
                  borderRadius: blockCorner,
                  height: squares(block[1]),
                  width: squares(block[0]),
                }}
              >
                {/* You stand where its picture is. */}
                {isHere ? null : (
                  <AppIcon
                    icon={getTownIcon(place)}
                    className={cn("transition-opacity", pale && "opacity-55")}
                    style={{
                      height: squares(block[1] * 0.5),
                      width: squares(block[1] * 0.5),
                    }}
                  />
                )}
                {view.corner ? (
                  <span
                    aria-hidden
                    data-map-corner={view.slug}
                    className={cn(
                      "bg-surface outline-line absolute -right-4 grid place-items-center rounded-full p-0.5 outline-1",
                      /* Clear of a name over the town. */
                      side === "above" ? "-bottom-4" : "-top-4",
                    )}
                  >
                    {view.corner.node}
                  </span>
                ) : null}
                {isLit ? (
                  <span
                    aria-hidden
                    data-lit={view.slug}
                    className="animate-map-glow ring-action/55 pointer-events-none absolute -inset-1.5 ring-[3px] motion-reduce:animate-none"
                    style={{ borderRadius: `calc(${blockCorner} + 4px)` }}
                  />
                ) : null}
              </span>
            ) : place.kind === "town" ? (
              <span
                data-map-town={view.slug}
                className={cn(
                  "bubble relative z-10 grid size-6.5 place-items-center rounded-full transition-[scale,opacity] duration-150 group-hover/place:scale-115",
                  paleClassName,
                  view.walked
                    ? "bg-progress text-white"
                    : "bg-surface text-ink-3",
                  selected && "outline-action outline-[3px] outline-offset-2",
                )}
              >
                <AppIcon icon={getTownIcon(place)} size="sm" />
                {glow}
              </span>
            ) : (
              <span className={caveDotClassName}>{glow}</span>
            );
            const buttonStyle = block
              ? { borderRadius: blockCorner }
              : undefined;
            /* A cave's other way in: its dot again. Its name and the glow stay on the first. */
            const doorDot = <span className={caveDotClassName} />;

            const roadButton =
              box && !view.plain ? (
                <button
                  id={view.id}
                  type="button"
                  aria-haspopup={opensSheet ? "dialog" : undefined}
                  aria-current={selected ? "true" : undefined}
                  aria-label={`${view.name}${view.walked ? ", passed" : ""}`}
                  onClick={() => onPlaceSelect(view.slug)}
                  className="group/road pointer-events-none absolute rounded-full outline-none"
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
                   * beside it: its own spot goes over them, clear of their
                   * dots and under every name.
                   */}
                  {spot ? (
                    <span
                      data-map-road-spot={view.slug}
                      className="pointer-events-auto absolute z-5 cursor-pointer"
                      style={{
                        height: share(spot.bottom - spot.top, height),
                        left: share(spot.left - box.left, width),
                        top: share(spot.top - box.top, height),
                        width: share(spot.right - spot.left, width),
                      }}
                    />
                  ) : null}
                  <MapFocusRing className="group-focus-visible/road:outline-3" />
                </button>
              ) : null;

            return (
              <div
                key={view.slug}
                data-map-place={view.slug}
                {...getHoverFocusHandlers(view.slug, pointAt)}
                onPointerLeave={() => pointAt(null)}
              >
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

                {/*
                 * A road's name shows only while it is open, lit or pointed
                 * at. Over a road that runs across, it goes under the road
                 * where it would stand behind the map's buttons
                 * (`data-under`, see `clearTags`).
                 */}
                {isRoad &&
                !marks.length &&
                (selected ||
                  pointed ||
                  (isLit && (namesLit || view.slug === hoveredSlug))) ? (
                  <span
                    aria-hidden
                    data-map-tag={view.slug}
                    data-map-tag-over={anchor.along !== "down" ? "" : undefined}
                    className={cn(
                      "copy-mark pointer-events-none absolute z-10 grid min-h-6 place-items-center rounded-full px-2 whitespace-nowrap",
                      anchor.along !== "down"
                        ? cn(
                            "-translate-x-1/2",
                            isHere
                              ? "-translate-y-[calc(100%+1.25rem)] data-under:translate-y-5"
                              : "-translate-y-[calc(100%+0.625rem)] data-under:translate-y-2.5",
                          )
                        : place.tagSide === "left"
                          ? cn(
                              "-translate-y-1/2",
                              isHere
                                ? "-translate-x-[calc(100%+1.375rem)]"
                                : "-translate-x-[calc(100%+0.75rem)]",
                            )
                          : cn(
                              "-translate-y-1/2",
                              isHere ? "translate-x-5.5" : "translate-x-3",
                            ),
                      selected
                        ? "bg-action text-white"
                        : isLit
                          ? "bg-surface text-link inset-ring-action/25 inset-ring"
                          : /* Only pointed at: a name as any other on the map. */
                            "bg-surface text-ink",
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
                        data-map-marks={view.slug}
                        className={cn(
                          "relative flex items-center transition-opacity",
                          /*
                           * On a charted map its marks are round, on the map
                           * itself. Several in one place stand in one thin
                           * capsule in the road's colour, blue once you've
                           * been there, as one stop on the line. Elsewhere
                           * they share one white pill.
                           */
                          "rounded-full",
                          !charted
                            ? "bg-surface bubble gap-0.5 p-0.75"
                            : marks.length + (here && isHere ? 1 : 0) > 1
                              ? cn(
                                  "p-px",
                                  view.walked ? "bg-progress" : "bg-map-road",
                                )
                              : null,
                          paleClassName,
                          selected &&
                            !marks.some((mark) => mark.selected) &&
                            "outline-action outline-[3px] outline-offset-1",
                        )}
                      >
                        {here && isHere ? (
                          <MapYou node={here.node} slug={view.slug} />
                        ) : null}
                        {marks.map((mark) => (
                          <button
                            key={mark.key}
                            id={mark.id}
                            type="button"
                            aria-haspopup={opensSheet ? "dialog" : undefined}
                            aria-current={mark.selected ? "true" : undefined}
                            aria-label={mark.label}
                            onClick={mark.onSelect}
                            /* Its reach lies under a short road's spot, as a town's does. */
                            className="group/mark relative grid place-items-center rounded-full outline-none max-md:after:absolute max-md:after:-inset-x-0.5 max-md:after:-inset-y-2 max-md:after:z-1"
                          >
                            <span
                              className={cn(
                                "relative z-10 grid place-items-center rounded-full transition-[scale] duration-150 group-hover/mark:scale-108",
                                /* Over its neighbours, so they never cut its ring. */
                                mark.selected &&
                                  "outline-action z-11 outline-[3px] outline-offset-1",
                              )}
                            >
                              {mark.node}
                            </span>
                            <MapFocusRing className="group-focus-visible/mark:outline-3" />
                          </button>
                        ))}
                        {glow}
                      </span>
                    ) : null}
                    {isRoad ? (
                      <span
                        className={cn(
                          "pointer-events-none absolute z-10",
                          nameSide,
                        )}
                      >
                        {name}
                      </span>
                    ) : view.plain ? (
                      <span className="relative grid place-items-center">
                        {dot}
                        <span
                          className={cn("absolute z-10", nameSide)}
                          style={nameStyle}
                        >
                          {name}
                        </span>
                      </span>
                    ) : (
                      <button
                        id={view.id}
                        type="button"
                        aria-haspopup={opensSheet ? "dialog" : undefined}
                        aria-current={selected ? "true" : undefined}
                        onClick={() => onPlaceSelect(view.slug)}
                        style={marks.length ? undefined : buttonStyle}
                        className={cn(
                          "group/place rounded-full",
                          marks.length
                            ? /* A name is short: its tap area is 24px at least. */
                              cn(
                                "focus-ring absolute z-10 grid min-h-6 min-w-6 place-items-center",
                                nameSide,
                                "mt-0 mb-0",
                              )
                            : cn("relative grid", placeReachClassName),
                        )}
                      >
                        {marks.length ? null : dot}
                        {marks.length ? (
                          name
                        ) : (
                          <span
                            className={cn("absolute z-10", nameSide)}
                            style={nameStyle}
                          >
                            {name}
                          </span>
                        )}
                        {marks.length ? null : (
                          <MapFocusRing className="group-focus-visible/place:outline-3" />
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
                        {tags.map((tag) => (
                          <span key={tag.key} className={tagClassName}>
                            {tag.label}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </PlaceBox>
                ) : null}

                {/* Its other ways in: the same dot again. */}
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
                            className={cn(
                              "group/place relative grid rounded-full",
                              placeReachClassName,
                            )}
                          >
                            {doorDot}
                            <MapFocusRing className="group-focus-visible/place:outline-3" />
                          </button>
                        )}
                      </PlaceBox>
                    ))
                  : null}
              </div>
            );
          })}

          {/* You: on the place you are at, as in the games: over a town's picture or a cave's dot, or in the middle of a road. */}
          {here && hereAt && herePoint && !hereInPill ? (
            <span
              className={cn(
                "pointer-events-none absolute z-10 -translate-1/2 transition-opacity",
                lit && "opacity-55",
              )}
              style={toSheetShare(map, herePoint)}
            >
              <MapYou
                node={here.node}
                /* A block and a road show it themselves. */
                selected={
                  picked.has(hereAt.slug) &&
                  (hereAt.place.kind === "spot" ||
                    (hereAt.place.kind === "town" && !charted))
                }
                slug={hereAt.slug}
              />
            </span>
          ) : null}
        </div>
      </div>
      <span
        aria-hidden
        className="border-lip pointer-events-none absolute inset-0 rounded-2xl border-[1.5px] in-data-[slot=sheet-content]:hidden"
      />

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

      <div
        ref={controls}
        className="absolute top-3 right-3 z-10 flex items-center gap-2"
      >
        {marksName ? (
          <MapLayerToggle
            icon={appIcons.milestones.story}
            label={marksName}
            on={marksOn}
            onToggle={() => chooseMarks(marksOn ? "off" : "on")}
          />
        ) : null}
        <MapLayerToggle
          icon={appIcons.product.tag}
          label="Names"
          on={namesOn}
          onToggle={() => chooseNames(namesOn ? "off" : "on")}
        />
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
