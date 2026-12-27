import { appRoutes } from "@/config/routes";
import type { PokemonDetailVersionGroupScope } from "@/modules/mainline/features/codex/pokemon/detail/types";
import {
  doesPokemonAvailabilityMatchGame,
  getPokemonAvailabilityVersionGroups,
} from "@/modules/mainline/features/codex/pokemon/detail/utils/pokemon-detail-availability";
import { getGameCoverImageUrl } from "@/modules/reference/features/games/data/game-images";
import { getGameShortName } from "@/modules/reference/features/games/utils/game-display";
import { findVersionGroupRegionMap } from "@/modules/reference/features/maps/data/region-maps";
import type { RegionMap } from "@/modules/reference/features/maps/types";
import type {
  Game,
  PokemonAvailabilitySummary,
  PokemonEncounterSummary,
} from "@/modules/reference/types";

export type PokemonDetailWhereToFindWay = {
  /* This game's own note on the way, or its general description. */
  detail: string | null;
  key: string;
  label: string;
  /* This game's own note alone, such as "Gift north of Route 24.". */
  note: string | null;
  /*
   * A way met in the wild, in dens or roaming: once its places are listed
   * they say it, how and at what level, so the way's name is left out.
   */
  saidByPlaces: boolean;
};

/* One way a Pokémon is met at a place, as its parts. */
export type PokemonDetailWhereToFindPlaceWay = {
  /*
   * What goes with the way, each on its own: its price ("230 coins"), which
   * belongs to the way, then its levels ("Lv 3–5"), its condition ("Night")
   * and, on an expansion's row, "Sword only".
   */
  facts: string[];
  key: string;
  /* Where the way stands among the ways: walking, water, special, given. */
  order: number;
  /* "Tall grass", "Game Corner prize". */
  name: string;
  /* The way's slug, which names its icon. */
  slug: string;
};

/* One place the Pokémon is met in a game, in story order, with how and at what level. */
export type PokemonDetailWhereToFindPlace = {
  /* Each way met there as its parts, in the order of `ways`. */
  finds: PokemonDetailWhereToFindPlaceWay[];
  /*
   * Each way met there in a line: "Tall grass, Lv 3–5", a condition in
   * brackets ("Tall grass, Lv 3–5 (night)"), a price with the way it pays
   * for ("Game Corner prize for 230 coins, Lv 15"); an expansion's version
   * exclusive adds "Sword only". Its slug names its icon.
   */
  ways: { label: string; slug: string }[];
  key: string;
  label: string;
  /* Its location's slug, which is its key on a region's map. */
  slug: string;
};

/* One game of the group, or one of its expansions, and the ways to find the Pokémon there. */
export type PokemonDetailWhereToFindRow = {
  /* The game's box; an expansion has none of its own. */
  cover: {
    coverImageUrl: string | null;
    gameName: string;
    gameSlug: string;
  } | null;
  href: string | null;
  key: string;
  label: string;
  /*
   * The map the game is walked on, when there is one and a place of the
   * row's is on it. Null for an expansion and for a game with no map yet.
   */
  map: RegionMap | null;
  /*
   * Said when `ways` is empty: "Not in this version" when the other game has
   * it (a version exclusive), "Not in the base game" when only an expansion does.
   */
  missingLabel: string;
  /* Where it is met, in story order; empty when no place is recorded. */
  places: PokemonDetailWhereToFindPlace[];
  ways: PokemonDetailWhereToFindWay[];
};

/* Ways whose places are the whole story: where it is met, how and at what level. */
const METHODS_PLACES_COVER = new Set(["native_encounter", "raid_or_special"]);

/* The way of a roaming Pokémon's own place: the region it roams. */
const ROAMING_WAY_SLUG = "roaming";

const hasRoamingPlace = (rows: PokemonEncounterSummary[]) =>
  rows.some((row) => row.way.slug === ROAMING_WAY_SLUG);

const getWay = (
  availability: PokemonAvailabilitySummary,
  /*
   * The game lists the region it roams, which says its level and what sets
   * it free. One that roams and is only caught where it settles keeps its note.
   */
  roamsAPlace: boolean,
): PokemonDetailWhereToFindWay => {
  const label = availability.method?.name ?? "Available";
  const method = availability.method?.slug;
  const isRoamingSaid = method === "roaming_encounter" && roamsAPlace;
  const saidByPlaces =
    method !== undefined && (METHODS_PLACES_COVER.has(method) || isRoamingSaid);
  const note = isRoamingSaid ? null : availability.availability.notes;
  const detail = isRoamingSaid
    ? null
    : (note ?? availability.method?.description ?? null);

  return {
    detail,
    key: `${label}:${detail ?? ""}`,
    label,
    note,
    saidByPlaces,
  };
};

const formatLevels = (min: number | null, max: number | null) => {
  if (min === null || max === null) {
    return null;
  }

  return min === max ? `Lv ${min}` : `Lv ${min}–${max}`;
};

/*
 * The places of one game (or expansion), each once, its ways in the ways'
 * order: "Viridian Forest — Walking, Lv 3–5".
 */
const getPlaces = (
  rows: PokemonEncounterSummary[],
  /* Set for a game's own row, where "Sword only" would say nothing. */
  options: { game?: Game } = {},
): PokemonDetailWhereToFindPlace[] => {
  const places = new Map<
    number,
    {
      finds: Map<
        string,
        { find: PokemonDetailWhereToFindPlaceWay; line: string }
      >;
      label: string;
      slug: string;
      storyOrder: number;
    }
  >();

  for (const row of rows) {
    const place = places.get(row.location.id) ?? {
      finds: new Map(),
      label: row.location.name,
      slug: row.location.slug,
      storyOrder: row.storyOrder,
    };
    const wayKey = `${row.way.slug}:${row.game?.id ?? "all"}`;

    if (!place.finds.has(wayKey)) {
      const { condition, price } = row.encounter;
      const levels = formatLevels(
        row.encounter.level_min,
        row.encounter.level_max,
      );
      /* An expansion's row serves both versions: a version exclusive says so. */
      const onlyGame =
        row.game && !options.game
          ? `${getGameShortName(row.game.name)} only`
          : null;
      const isSaid = (fact: string | null): fact is string => Boolean(fact);

      place.finds.set(wayKey, {
        find: {
          facts: [price, levels, condition, onlyGame].filter(isSaid),
          key: wayKey,
          name: row.way.name,
          order: row.way.sort_order,
          slug: row.way.slug,
        },
        line: [
          `${[price ? `${row.way.name} for ${price}` : row.way.name, levels]
            .filter(isSaid)
            .join(", ")}${
            condition
              ? ` (${condition.charAt(0).toLowerCase()}${condition.slice(1)})`
              : ""
          }`,
          onlyGame,
        ]
          .filter(isSaid)
          .join(", "),
      });
    }

    places.set(row.location.id, place);
  }

  return [...places.entries()]
    .sort(([, first], [, second]) => first.storyOrder - second.storyOrder)
    .map(([id, place]) => {
      const finds = [...place.finds.values()];

      return {
        finds: finds.map((entry) => entry.find),
        key: `place-${id}`,
        label: place.label,
        slug: place.slug,
        ways: finds.map((entry) => ({
          label: entry.line,
          slug: entry.find.slug,
        })),
      };
    });
};

/* The same way twice (one row per game, say) reads once. */
const getDistinctWays = (
  rows: PokemonAvailabilitySummary[],
  roamsAPlace: boolean,
) => {
  const ways = new Map<string, PokemonDetailWhereToFindWay>();

  for (const row of rows) {
    const way = getWay(row, roamsAPlace);

    if (!ways.has(way.key)) {
      ways.set(way.key, way);
    }
  }

  return [...ways.values()];
};

/*
 * v3's Where to find: one row per game in the group (Sword, then Shield),
 * then one per expansion that adds the Pokémon. A game with no way to find it
 * stays, saying so, since that is what makes a version exclusive.
 */
export const getPokemonDetailWhereToFindRows = ({
  availability,
  encounters = [],
  listWhenAbsent = false,
  versionGroup,
}: {
  availability: PokemonAvailabilitySummary[];
  /* Where it is met in the group and its expansions, in story order. */
  encounters?: PokemonEncounterSummary[];
  /*
   * List the group's games even with no way to find the Pokémon there,
   * each saying "Not in this game": the generation-wide card does, once
   * another group of the generation records it (so a gap in the data never
   * reads as the game lacking it).
   */
  listWhenAbsent?: boolean;
  versionGroup: PokemonDetailVersionGroupScope;
}): PokemonDetailWhereToFindRow[] => {
  if (!availability.length && !listWhenAbsent) {
    return [];
  }

  const expansionIds = new Set(
    versionGroup.expansions.map((expansion) => expansion.id),
  );
  const getExpansionId = (row: PokemonAvailabilitySummary) => {
    return (
      getPokemonAvailabilityVersionGroups(row).find((scope) => {
        return expansionIds.has(scope.id);
      })?.id ?? null
    );
  };
  const baseRows = availability.filter((row) => getExpansionId(row) === null);
  const missingLabel = !availability.length
    ? "Not in this game"
    : baseRows.length
      ? "Not in this version"
      : "Not in the base game";
  const regionMap = findVersionGroupRegionMap(versionGroup.versionGroup.slug);
  const gameRows = versionGroup.games.map((game) => {
    const met = encounters.filter((row) => {
      return (
        row.versionGroup.id === versionGroup.versionGroup.id &&
        (!row.game || row.game.id === game.id)
      );
    });
    const places = getPlaces(met, { game });

    return {
      cover: {
        coverImageUrl: getGameCoverImageUrl(game),
        gameName: game.name,
        gameSlug: game.slug,
      },
      href: appRoutes.codexVersionGroup(
        versionGroup.versionGroup.slug,
        game.slug,
      ),
      key: `game-${game.id}`,
      /* "Sword", not "Pokémon Sword": the card names games, never anything else. */
      label: getGameShortName(game.name),
      map:
        regionMap && places.some((place) => place.slug in regionMap.places)
          ? regionMap
          : null,
      missingLabel,
      places,
      ways: getDistinctWays(
        baseRows.filter((row) => doesPokemonAvailabilityMatchGame(row, game)),
        hasRoamingPlace(met),
      ),
    };
  });
  const expansionRows = versionGroup.expansions.flatMap((expansion) => {
    const met = encounters.filter(
      (row) => row.versionGroup.id === expansion.id,
    );
    const places = getPlaces(met);
    const ways = getDistinctWays(
      availability.filter((row) => getExpansionId(row) === expansion.id),
      hasRoamingPlace(met),
    );

    return ways.length || places.length
      ? [
          {
            cover: null,
            href: null,
            key: `expansion-${expansion.id}`,
            label: expansion.name,
            map: null,
            missingLabel,
            places,
            ways,
          },
        ]
      : [];
  });

  return [...gameRows, ...expansionRows];
};

/*
 * A row as the page draws it: one game or expansion, or the group's versions as one when
 * they read the same ("Sword and Shield"), which most Pokémon's do.
 */
export type PokemonDetailWhereToFindSharedRow = Pick<
  PokemonDetailWhereToFindRow,
  "key" | "map" | "missingLabel" | "places" | "ways"
> & {
  /* Who the row speaks for, in order: each game with its box and its page. */
  names: Pick<PokemonDetailWhereToFindRow, "cover" | "href" | "label">[];
};

const isSameList = <Item>(
  first: Item[],
  second: Item[],
  isSame: (first: Item, second: Item) => boolean,
) =>
  first.length === second.length &&
  first.every((item, index) => {
    const other = second[index];

    return other !== undefined && isSame(item, other);
  });

/* Two games' rows that say the same: the same ways and the same places. */
const isSameWhereToFind = (
  first: Pick<PokemonDetailWhereToFindRow, "missingLabel" | "places" | "ways">,
  second: Pick<PokemonDetailWhereToFindRow, "missingLabel" | "places" | "ways">,
) =>
  first.missingLabel === second.missingLabel &&
  isSameList(first.ways, second.ways, (way, other) => way.key === other.key) &&
  isSameList(
    first.places,
    second.places,
    (place, other) =>
      place.key === other.key &&
      isSameList(
        place.ways,
        other.ways,
        (way, otherWay) => way.label === otherWay.label,
      ),
  );

/*
 * One group's rows as the page draws them: games that read the same become one row
 * named for both, so the card is as short as what it has to say. Expansions
 * keep their own rows.
 */
export const getPokemonDetailSharedWhereToFindRows = (
  rows: PokemonDetailWhereToFindRow[],
): PokemonDetailWhereToFindSharedRow[] => {
  const sharedRows: PokemonDetailWhereToFindSharedRow[] = [];

  for (const { cover, href, label, ...row } of rows) {
    const last = sharedRows.at(-1);

    if (
      cover &&
      last?.names.every((name) => name.cover) &&
      isSameWhereToFind(last, row)
    ) {
      last.names.push({ cover, href, label });
      continue;
    }

    sharedRows.push({ ...row, names: [{ cover, href, label }] });
  }

  return sharedRows;
};

/*
 * A closed row's answer on a phone, for the game the entry is read in:
 * who it speaks for and how much there is to read ("Sword and Shield", "10
 * places"), the one place by name, the ways when no place is recorded
 * ("Brilliant Diamond", "Gift"), or that the game doesn't have it. It names
 * only the games that have it (a Shield exclusive reads "Shield"), and an
 * expansion only when no game of the base does ("The Crown Tundra").
 */
export const getPokemonDetailWhereToFindSummary = (
  rows: PokemonDetailWhereToFindSharedRow[],
): [string, string] | null => {
  const [first] = rows;

  if (!first) {
    return null;
  }

  const hasIt = (row: PokemonDetailWhereToFindSharedRow) =>
    row.places.length > 0 || row.ways.length > 0;
  const found = rows.filter(hasIt);
  const games = found.filter((row) =>
    row.names.some((name) => name.cover !== null),
  );
  const named = games.length ? games : found.slice(0, 1);

  if (!named.length) {
    return [
      first.names.map((name) => name.label).join(" and "),
      first.missingLabel,
    ];
  }

  const names = named
    .flatMap((row) => row.names.map((name) => name.label))
    .join(" and ");
  const places = new Map(
    rows.flatMap((row) => row.places.map((place) => [place.key, place.label])),
  );
  const ways = [
    ...new Set(rows.flatMap((row) => row.ways.map((way) => way.label))),
  ];
  const answer =
    places.size > 1
      ? `${places.size} places`
      : places.size === 1
        ? [...places.values()][0]
        : ways.join(", ");

  return [names, answer];
};
