/*
 * A point on a region's map, in the squares of the game's own region map:
 * one step right or down is one square, and a place sits where the game
 * puts it.
 */
export type MapPoint = readonly [x: number, y: number];

/* A road as its corners, in order. */
export type MapRoad = readonly MapPoint[];

/* Which side of its dot a place's name stands on. */
export type MapLabelSide = "above" | "below" | "right";

/*
 * How a place is drawn. A `town` is a white pill that holds what happens
 * there, and may own the streets through it (Saffron City's two gates
 * roads). A `spot` is a small dot (a cave, a building out of town), with a
 * road of its own when one leads only to it. A `route` is a road you walk,
 * and `at` is where its mark stands when something happens on it (Bill's
 * cottage on Route 25). A `tunnel` runs under the ground and is drawn as
 * dots. A place `inside` another (a gym, a tower) shares its pill.
 */
export type RegionMapPlace =
  | { at: MapPoint; kind: "town"; label?: MapLabelSide; roads?: MapRoad[] }
  | { at: MapPoint; kind: "spot"; label?: MapLabelSide; roads?: MapRoad[] }
  | { at?: MapPoint; kind: "route"; label?: MapLabelSide; roads: MapRoad[] }
  | { at?: never; kind: "tunnel"; label?: never; roads: MapRoad[] }
  | { inside: string; kind: "inside" };

/* A place that takes room on the drawing: every kind but `inside`. */
export type RegionMapDrawnPlace = Exclude<RegionMapPlace, { kind: "inside" }>;

/*
 * One region's map: our own drawing of the land, with each place where the
 * game's region map has it. Places are keyed by their location's slug.
 */
export type RegionMap = {
  /* The squares at the drawing's left, top, right and bottom edges. */
  frame: readonly [left: number, top: number, right: number, bottom: number];
  /* Hills on the land: where, and how big beside the others. */
  hills: readonly (readonly [x: number, y: number, scale: number])[];
  /* The coast of each piece of land, clockwise or not, closed by itself. */
  land: readonly MapRoad[];
  name: string;
  places: Readonly<Record<string, RegionMapPlace>>;
  slug: string;
  trees: readonly MapPoint[];
  waves: readonly MapPoint[];
};
