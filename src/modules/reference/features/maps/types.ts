/*
 * A point on a region's map, in the squares of the game's own region map:
 * one step right or down is one square, and a place sits where the game
 * puts it.
 */
export type MapPoint = readonly [x: number, y: number];

/* A road as its corners, in order. */
export type MapRoad = readonly MapPoint[];

/*
 * Which side of its dot a place's name stands on. `below-left` and
 * `below-right` stand under it and to one side, clear of a road that runs
 * down from it.
 */
export type MapLabelSide =
  "above" | "below" | "below-left" | "below-right" | "left" | "right";

/*
 * The ground a place covers, drawn as an area under its dot: a forest
 * beside its road, a park. `size` is how many squares it is across and
 * down, round `at`.
 */
export type MapGround = {
  at: MapPoint;
  size: readonly [across: number, down: number];
  trees: readonly MapPoint[];
};

/*
 * How a place is drawn. A `town` is a white pill that holds what happens
 * there, with no streets of its own: a route runs to its dot, so no route
 * looks cut short. A `spot` is a small dot (a cave, a building out of town), with a
 * road of its own when one leads only to it. A `route` is a road you walk,
 * and `at` is where its mark stands when something happens on it (Bill's
 * cottage on Route 25). A `tunnel` runs under the ground and is drawn as
 * dots. A place `inside` another (a gym, a tower) shares its pill, and one
 * with a way in from a second place (the Underground Path between two
 * routes) names that one in `alsoInside`. Each
 * drawn place carries its `name`, the same as its location's, so the map
 * can be shown where no game's places are loaded (the Codex). A route or a
 * spot with `dots` has its roads drawn as dots too: a way over the water,
 * or a cave you walk through from its mouth.
 */
export type RegionMapPlace =
  | {
      at: MapPoint;
      doors?: never;
      dots?: never;
      ground?: never;
      kind: "town";
      label?: MapLabelSide;
      /* The Pokémon League, where the journey ends: a town's block with a crown. */
      league?: true;
      name: string;
      roads?: never;
      corners?: never;
      tagSide?: never;
      tapAt?: never;
    }
  | {
      at: MapPoint;
      /* Its other ways in, each a dot of its own with no name (a cave with two mouths). */
      doors?: readonly MapPoint[];
      dots?: true;
      ground?: MapGround;
      kind: "spot";
      league?: never;
      label?: MapLabelSide;
      name: string;
      roads?: MapRoad[];
      corners?: never;
      tagSide?: never;
      tapAt?: never;
    }
  | {
      at?: MapPoint;
      doors?: never;
      dots?: true;
      ground?: never;
      kind: "route";
      league?: never;
      label?: MapLabelSide;
      name: string;
      roads: MapRoad[];
      /*
       * On a charted map, the corners it shares with the next road that are
       * its own ground, as in the games: that road starts at its edge.
       */
      corners?: readonly MapPoint[];
      /*
       * The side of a road running down that its name tag stands on, when
       * the right would cover a town's name.
       */
      tagSide?: "left";
      /*
       * The middle of a tap square of its own, for a road too short to leave
       * its own line room for one between its neighbours.
       */
      tapAt?: MapPoint;
    }
  | {
      at?: never;
      doors?: never;
      dots?: never;
      ground?: never;
      kind: "tunnel";
      league?: never;
      label?: never;
      name: string;
      roads: MapRoad[];
      corners?: never;
      tagSide?: never;
      tapAt?: never;
    }
  | { alsoInside?: string; inside: string; kind: "inside" };

/* A place that takes room on the drawing: every kind but `inside`. */
export type RegionMapDrawnPlace = Exclude<RegionMapPlace, { kind: "inside" }>;

/*
 * One drawing: land, with each place where the game's region map has it.
 * Places are keyed by their location's slug. `areas` names the regions
 * drawn side by side on it, left to right, each one sheet wide (Johto, then
 * Kanto, for the Johto games), so the map slides from one to the next.
 */
export type RegionMapDrawing = {
  areas?: readonly string[];
  /* The squares at the drawing's left, top, right and bottom edges. */
  frame: readonly [left: number, top: number, right: number, bottom: number];
  /* Hills on the land: where, and how big beside the others. */
  hills: readonly (readonly [x: number, y: number, scale: number])[];
  /* Its high ground, each piece closed by itself: mountains as pale earth under the peaks. */
  uplands?: readonly MapRoad[];
  /* The shore of each lake on the land, closed by itself. */
  lakes?: readonly MapRoad[];
  /* The coast of each piece of land, clockwise or not, closed by itself. */
  land: readonly MapRoad[];
  /*
   * How it is drawn. `charted` is the look every map moves to (#690): the
   * coast runs straight from corner to corner with a white line round it,
   * a hill is a peak, a road is grey until you walk it and a town is a
   * block, big for a city. A map without it keeps the first look until it
   * is drawn again.
   */
  look?: "charted";
  name: string;
  places: Readonly<Record<string, RegionMapPlace>>;
  trees: readonly MapPoint[];
  waves: readonly MapPoint[];
};

/* The map some games are walked on: a drawing with every place they have. */
export type RegionMap = RegionMapDrawing & {
  slug: string;
  /*
   * The games walked on it, by their version group's slug: the ones whose
   * every place it has.
   */
  versionGroupSlugs: readonly string[];
};
