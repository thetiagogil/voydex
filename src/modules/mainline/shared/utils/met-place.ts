import type { SelectControlOption } from "@/shared/components/fields/select-control";

/*
 * Where a Pokémon was met, as its sheet holds it: the id of a place picked
 * from the game's list, or a place typed by hand. Only one is ever filled,
 * and both are "" when it isn't recorded.
 */
export type MetLocationValue = [placeId: string, typedName: string];

/* A place of the Play's game, and how the Pokémon is met there, if it is. */
export type MetPlace = {
  /* "Tall grass, Lv. 3–5"; null where the game doesn't have it there. */
  found: string | null;
  id: number;
  name: string;
};

/* A place of the game's route, as the reader hands it over. */
export type MetPlaceRow = {
  locationId: number;
  name: string;
  sortOrder: number;
  versionGroupId: number;
};

/* One way the Pokémon, or an earlier stage of it, is met at a place. */
export type MetEncounterRow = {
  /* Null when both games of a pair have it. */
  gameId: number | null;
  levelMax: number | null;
  levelMin: number | null;
  locationId: number;
  /* The stage met there when it isn't the Pokémon itself ("Pichu"). */
  stageName: string | null;
  wayName: string;
  /* The way's place in Voydex's order (tall grass first). */
  waySortOrder: number;
};

/* The select's value for a place typed by hand. */
export const typedMetPlaceValue = "other";

/*
 * The Pokémon and every stage before it, out of its line's evolutions: what
 * it can have been when it was met (a Raichu as a Pichu, never the other
 * way round).
 */
export const getMetStageIds = (
  speciesId: number,
  evolutions: readonly { fromSpeciesId: number; toSpeciesId: number }[],
): number[] => {
  const stages = new Set([speciesId]);
  let grew = true;

  while (grew) {
    grew = false;

    for (const evolution of evolutions) {
      if (
        stages.has(evolution.toSpeciesId) &&
        !stages.has(evolution.fromSpeciesId)
      ) {
        stages.add(evolution.fromSpeciesId);
        grew = true;
      }
    }
  }

  return [...stages];
};

const formatLevels = (rows: readonly MetEncounterRow[]) => {
  const levels = rows.flatMap((row) =>
    row.levelMin === null ? [] : [row.levelMin, row.levelMax ?? row.levelMin],
  );

  if (!levels.length) {
    return null;
  }

  const min = Math.min(...levels);
  const max = Math.max(...levels);

  return min === max ? `Lv. ${min}` : `Lv. ${min}–${max}`;
};

const formatWays = (rows: readonly MetEncounterRow[]) => {
  const ways = [...new Set(rows.map((row) => row.wayName))];

  if (ways.length > 2) {
    return `${ways[0]}, ${ways[1]} and more`;
  }

  return ways.join(" and ");
};

/*
 * How it is met at one place: the ways and the levels across them, such as
 * "Tall grass and Surfing, Lv. 3–30". Where only an earlier stage is found
 * there it says which ("As Pichu: Tall grass, Lv. 3–5").
 */
const formatFound = (rows: readonly MetEncounterRow[]) => {
  const own = rows.filter((row) => row.stageName === null);
  const said = own.length
    ? own
    : rows.filter((row) => row.stageName === rows[0]?.stageName);
  const stage = said[0]?.stageName;
  const text = [formatWays(said), formatLevels(said)]
    .filter(Boolean)
    .join(", ");

  return stage ? `As ${stage}: ${text}` : text;
};

/*
 * The places of a Play's game in story order (the game first, then each
 * add-on the Play includes), each once, with how this Pokémon is met there
 * in this game.
 */
export const toMetPlaces = ({
  encounters,
  gameId,
  places,
  versionGroupIds,
}: {
  encounters: readonly MetEncounterRow[];
  gameId: number;
  places: readonly MetPlaceRow[];
  /* The Play's game first, then its add-ons. */
  versionGroupIds: readonly number[];
}): MetPlace[] => {
  const byPlace = new Map<number, MetEncounterRow[]>();

  for (const row of encounters.toSorted(
    (left, right) => left.waySortOrder - right.waySortOrder,
  )) {
    if (row.gameId === null || row.gameId === gameId) {
      byPlace.set(row.locationId, [
        ...(byPlace.get(row.locationId) ?? []),
        row,
      ]);
    }
  }

  const seen = new Set<number>();

  return places
    .toSorted(
      (left, right) =>
        versionGroupIds.indexOf(left.versionGroupId) -
          versionGroupIds.indexOf(right.versionGroupId) ||
        left.sortOrder - right.sortOrder,
    )
    .flatMap((place) => {
      if (seen.has(place.locationId)) {
        return [];
      }

      seen.add(place.locationId);

      const found = byPlace.get(place.locationId);

      return [
        {
          found: found ? formatFound(found) : null,
          id: place.locationId,
          name: place.name,
        },
      ];
    });
};

/*
 * The places as the "Met location" list: where the game has the Pokémon
 * first, each with how it is met there, then every other place in story
 * order. A place recorded before that the list lacks (an add-on the Play no
 * longer includes) stays pickable.
 */
export const toMetPlaceOptions = (
  places: readonly MetPlace[],
  recorded?: { id: number | null; name: string | null },
): SelectControlOption[] => {
  const found = places.filter((place) => place.found !== null);
  const others = places.filter((place) => place.found === null);

  return [
    ...found.map((place) => ({
      description: place.found ?? undefined,
      group: "Found here in this game",
      label: place.name,
      value: String(place.id),
    })),
    ...others.map((place) => ({
      group: found.length ? "Every other place" : "Places",
      label: place.name,
      value: String(place.id),
    })),
    ...(recorded &&
    recorded.id !== null &&
    recorded.name &&
    !places.some((place) => place.id === recorded.id)
      ? [
          {
            group: "Recorded before",
            label: recorded.name,
            value: String(recorded.id),
          },
        ]
      : []),
  ];
};
