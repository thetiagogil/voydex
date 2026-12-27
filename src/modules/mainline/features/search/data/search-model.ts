import { appRoutes } from "@/config/routes";
import type { SearchNamesFile } from "@/modules/mainline/features/search/search-files";
import { getVersionGroupShortName } from "@/modules/reference/features/games/utils/game-display";
import {
  formatPokedexName,
  formatPokedexNumber,
} from "@/modules/reference/features/pokemon/utils/pokemon-formatters";
import {
  findSearchWord,
  getSearchSlips,
  joinSearchRanges,
  matchSearchText,
  prepareSearchQuery,
  prepareSearchText,
  type SearchQuery,
  type SearchRange,
  type SearchText,
} from "@/shared/utils/search-match";

/*
 * What search finds and how it lists it: your Plays and Plans first, then
 * Pokémon, games and Pokédexes, a few of each kind. A row is found by its
 * name, by its grey line, or by something it doesn't show (a Play's rule, a
 * Pokémon's form), and then its grey line says why.
 */

export const searchKinds = [
  "play",
  "plan",
  "pokemon",
  "game",
  "pokedex",
] as const;

export type SearchKind = (typeof searchKinds)[number];

/* A kind's heading in the results. */
export const searchKindTitles: Record<SearchKind, string> = {
  game: "Games",
  plan: "Your Plans",
  play: "Your Plays",
  pokedex: "Pokédexes",
  pokemon: "Pokémon",
};

/* Where a row leads. */
export type SearchTarget =
  | { kind: "game"; gameSlug?: string; versionGroupSlug: string }
  | { kind: "plan"; planId: string }
  | { kind: "play"; playId: string }
  | { kind: "pokedex"; pokedexSlug: string; versionGroupSlug: string }
  | { formSlug?: string; kind: "pokemon"; speciesSlug: string };

type SearchType = SearchNamesFile["types"][number];

/* What a row is drawn with. */
export type SearchPicture =
  | { gameName: string; gameSlug: string; kind: "cover" }
  | { kind: "plan" }
  | { kind: "pokedex" }
  | { kind: "pokemon"; name: string; slug: string; types: SearchType[] };

/* A row as the panel shows it. */
export type SearchRow = {
  /* Names the thing itself, whichever way it was found: for Recent. */
  key: string;
  kind: SearchKind;
  line: string;
  /* The typed letters in the grey line, when the match is there. */
  lineMarks: readonly SearchRange[];
  picture: SearchPicture;
  target: SearchTarget;
  title: string;
  /* The typed letters in the name. */
  titleMarks: readonly SearchRange[];
};

/* Another way a thing is found, which the row doesn't show. */
type SearchAlso = {
  /* What the row is drawn with and opens when found this way (a form). */
  as?: Pick<SearchRow, "picture" | "target">;
  /*
   * What the grey line says before it ("Rule"). Null for another spelling
   * of what the row already shows (a game's full name), which needs no why.
   */
  label: string | null;
  text: SearchText;
};

/* One thing search can find, made ready to be matched. */
export type SearchEntry = {
  also: readonly SearchAlso[];
  key: string;
  kind: SearchKind;
  line: SearchText;
  picture: SearchPicture;
  /* What its grey line says in Recent, where the kinds are mixed. */
  recentLine: string;
  target: SearchTarget;
  title: SearchText;
};

/* Your Plays and Plans, as the device reader hands them over. */
export type SearchLibrary = {
  plans: {
    id: string;
    memberCount: number;
    name: string;
    versionGroupName: string;
  }[];
  plays: {
    gameName: string;
    gameSlug: string;
    id: string;
    name: string;
    rules: string[];
    statusName: string | null;
    tags: string[];
    trainerName: string | null;
    versionGroupSlug: string;
  }[];
};

const pokemonCount = new Intl.NumberFormat("en");

const also = (label: string | null, text: string): SearchAlso => ({
  label,
  text: prepareSearchText(text),
});

export const buildLibraryEntries = ({
  plans,
  plays,
}: SearchLibrary): SearchEntry[] => [
  ...plays.map((play): SearchEntry => ({
    also: [
      ...play.rules.map((rule) => also("Rule", rule)),
      ...play.tags.map((tag) => also("Tag", tag)),
      ...(play.trainerName ? [also("Trainer", play.trainerName)] : []),
    ],
    key: `play:${play.id}`,
    kind: "play",
    line: prepareSearchText(
      play.statusName
        ? `${play.gameName}, ${play.statusName.toLowerCase()}`
        : play.gameName,
    ),
    picture: {
      gameName: play.gameName,
      gameSlug: play.gameSlug,
      kind: "cover",
    },
    recentLine: "Your Play",
    target: { kind: "play", playId: play.id },
    title: prepareSearchText(play.name),
  })),
  ...plans.map((plan): SearchEntry => {
    const game = getVersionGroupShortName(plan.versionGroupName);

    return {
      also: [also(null, plan.versionGroupName)],
      key: `plan:${plan.id}`,
      kind: "plan",
      line: prepareSearchText(
        `${game}, ${pokemonCount.format(plan.memberCount)} Pokémon`,
      ),
      picture: { kind: "plan" },
      recentLine: "Your Plan",
      target: { kind: "plan", planId: plan.id },
      title: prepareSearchText(plan.name),
    };
  }),
];

export const buildNameEntries = (names: SearchNamesFile): SearchEntry[] => {
  const typesAt = (places: readonly number[]) =>
    places.flatMap((place) => names.types[place] ?? []);
  const groupNameBySlug = new Map(
    names.games.map((game) => [game.slug, getVersionGroupShortName(game.name)]),
  );
  const coverBySlug = new Map(
    names.games.map((game) => [game.slug, game.games[0]]),
  );

  return [
    ...names.pokemon.map((pokemon): SearchEntry => {
      const key = `pokemon:${pokemon.slug}`;

      return {
        also: pokemon.forms.map((form) => ({
          as: {
            picture: {
              kind: "pokemon",
              name: form.name,
              slug: form.slug,
              types: typesAt(form.types),
            },
            target: {
              formSlug: form.slug,
              kind: "pokemon",
              speciesSlug: pokemon.slug,
            },
          },
          label: "Form",
          text: prepareSearchText(form.name),
        })),
        key,
        kind: "pokemon",
        line: prepareSearchText(formatPokedexNumber(pokemon.number)),
        picture: {
          kind: "pokemon",
          name: pokemon.name,
          slug: pokemon.picture,
          types: typesAt(pokemon.types),
        },
        recentLine: "Pokémon",
        target: { kind: "pokemon", speciesSlug: pokemon.slug },
        title: prepareSearchText(pokemon.name),
      };
    }),
    ...names.games.flatMap((game): SearchEntry[] => {
      const [first] = game.games;

      if (!first) return [];

      const title = getVersionGroupShortName(game.name);
      const target = { kind: "game", versionGroupSlug: game.slug } as const;

      return [
        {
          also: [
            /* "Pokémon Sword" finds Sword and Shield, on Sword's own box. */
            ...game.games.map((version): SearchAlso => ({
              as:
                version === first
                  ? undefined
                  : {
                      picture: {
                        gameName: version.name,
                        gameSlug: version.slug,
                        kind: "cover",
                      },
                      target: { ...target, gameSlug: version.slug },
                    },
              label: null,
              text: prepareSearchText(version.name),
            })),
            ...game.expansions.map((expansion) => also("Expansion", expansion)),
          ],
          key: `game:${game.slug}`,
          kind: "game",
          line: prepareSearchText(
            [game.year, game.region].filter((part) => part !== null).join(", "),
          ),
          picture: {
            gameName: first.name,
            gameSlug: first.slug,
            kind: "cover",
          },
          recentLine: "Game",
          target,
          title: prepareSearchText(title),
        },
      ];
    }),
    ...names.pokedexes.map((pokedex): SearchEntry => {
      const game = groupNameBySlug.get(pokedex.game) ?? "";
      const cover = coverBySlug.get(pokedex.game);

      return {
        also: cover ? [also(null, cover.name)] : [],
        key: `pokedex:${pokedex.game}:${pokedex.slug}`,
        kind: "pokedex",
        line: prepareSearchText(
          `${game}, ${pokemonCount.format(pokedex.count)} Pokémon`,
        ),
        picture: { kind: "pokedex" },
        recentLine: `Pokédex in ${game}`,
        target: {
          kind: "pokedex",
          pokedexSlug: pokedex.slug,
          versionGroupSlug: pokedex.game,
        },
        title: prepareSearchText(formatPokedexName(pokedex.name)),
      };
    }),
  ];
};

/*
 * Where a row leads. A Pokémon opens in the game of the Play you are in
 * (`playVersionGroupSlug`), as that Play's own links do, else where the
 * species opens by itself. A game from before the Pokémon existed moves on
 * to its first game, as any such address does.
 */
export const getSearchHref = (
  target: SearchTarget,
  playVersionGroupSlug: string | null = null,
) => {
  switch (target.kind) {
    case "game":
      return appRoutes.codexVersionGroup(
        target.versionGroupSlug,
        target.gameSlug,
      );
    case "plan":
      return appRoutes.mainlinePlan(target.planId);
    case "play":
      return appRoutes.mainlinePlay(target.playId);
    case "pokedex":
      return appRoutes.codexVersionGroupPokedex(
        target.versionGroupSlug,
        target.pokedexSlug,
      );
    case "pokemon":
      return playVersionGroupSlug
        ? appRoutes.codexPokemonEntry(
            playVersionGroupSlug,
            target.speciesSlug,
            target.formSlug,
          )
        : appRoutes.codexPokemonSpecies(target.speciesSlug, target.formSlug);
  }
};

/* How a match ranks in its kind: where it was found, then how well. */
type Found = { grade: number; row: SearchRow; tier: number };

const toRow = (entry: SearchEntry): SearchRow => ({
  key: entry.key,
  kind: entry.kind,
  line: entry.line.text,
  lineMarks: [],
  picture: entry.picture,
  target: entry.target,
  title: entry.title.text,
  titleMarks: [],
});

/* The row found another way: its form's picture, and why on its grey line. */
const toAlsoRow = (
  row: SearchRow,
  found: SearchAlso,
  marks: readonly SearchRange[],
): SearchRow => {
  const shown = { ...row, ...found.as };

  if (found.label === null) return shown;

  const offset = found.label.length + 2;

  return {
    ...shown,
    line: `${found.label}: ${found.text.text}`,
    lineMarks: marks.map(([start, end]) => [start + offset, end + offset]),
  };
};

/* Where each of `words` sits in a text, for those that are in it. */
const findWords = (text: SearchText, words: readonly string[]) =>
  words.flatMap((word) => {
    const found = findSearchWord(text, word);

    return found ? [{ ...found, word }] : [];
  });

/*
 * How an entry answers what was typed. Its name alone is best. Else every
 * word has to be in its name or its grey line, or, for the words in
 * neither, in one other way it is found (a rule, a form): the way that
 * holds everything typed when there is one, so "mega y" reads Mega
 * Charizard Y and "pokemon shield" Shield's own box. The typed letters are
 * marked wherever the row shows them.
 */
const findEntry = (entry: SearchEntry, query: SearchQuery): Found | null => {
  const row = toRow(entry);
  const inLine = findWords(entry.line, query.words);
  const lineMarks = joinSearchRanges(inLine.map((found) => found.range));
  const whole = matchSearchText(entry.title, query);

  if (whole) {
    return {
      grade: whole.grade,
      row: { ...row, lineMarks, titleMarks: whole.ranges },
      tier: 0,
    };
  }

  const inTitle = findWords(entry.title, query.words);
  const shown = new Set([...inTitle, ...inLine].map((found) => found.word));
  const missing = query.words.filter((word) => !shown.has(word));
  const marked = {
    ...row,
    lineMarks,
    titleMarks: joinSearchRanges(inTitle.map((found) => found.range)),
  };
  const atWordStarts = [...inTitle, ...inLine].every(
    (found) => found.atWordStart,
  );

  if (!missing.length) {
    return { grade: atWordStarts ? 2 : 3, row: marked, tier: 1 };
  }

  const ways = entry.also.map((way) => ({
    found: findWords(way.text, query.words),
    way,
  }));
  const holds = (found: { word: string }[], words: readonly string[]) =>
    words.every((word) => found.some((item) => item.word === word));
  const used =
    ways.find(({ found }) => holds(found, query.words)) ??
    ways.find(({ found }) => holds(found, missing));

  if (!used) return null;

  return {
    grade:
      atWordStarts && used.found.every((found) => found.atWordStart) ? 2 : 3,
    row: toAlsoRow(
      marked,
      used.way,
      joinSearchRanges(used.found.map((found) => found.range)),
    ),
    tier: 2,
  };
};

/* A misspelt search's closest entry reading: its name, or another way. */
const findCloseEntry = (
  entry: SearchEntry,
  query: SearchQuery,
): Found | null => {
  const row = toRow(entry);
  const slips = getSearchSlips(entry.title, query);
  let best: Found | null =
    slips === null ? null : { grade: slips, row, tier: 0 };

  for (const way of entry.also) {
    const waySlips = getSearchSlips(way.text, query);

    if (waySlips !== null && (!best || waySlips < best.grade)) {
      best = { grade: waySlips, row: toAlsoRow(row, way, []), tier: 2 };
    }
  }

  return best;
};

/* Rows of one kind shown before "All": a few, so every kind stays in view. */
export const SEARCH_ROWS_PER_KIND = 4;
/* Rows of a kind opened with "All": more than a search should need. */
export const SEARCH_ROWS_OPENED = 60;

export type SearchGroup = {
  kind: SearchKind;
  rows: SearchRow[];
  title: string;
  /* Every match of the kind, shown or not. */
  total: number;
};

export type SearchResults =
  /* Nothing typed: what you last opened from search. */
  | { rows: SearchRow[]; status: "recent" }
  | { groups: SearchGroup[]; status: "found" }
  /* Nothing by that spelling: the closest names instead. */
  | { groups: SearchGroup[]; status: "close"; typed: string }
  | { status: "none"; typed: string };

const groupFound = (
  entries: readonly SearchEntry[],
  find: (entry: SearchEntry) => Found | null,
  opened: ReadonlySet<SearchKind>,
): SearchGroup[] => {
  const foundByKind = new Map<SearchKind, Found[]>();

  for (const entry of entries) {
    const found = find(entry);

    if (!found) continue;

    const ofKind = foundByKind.get(entry.kind);

    if (ofKind) {
      ofKind.push(found);
    } else {
      foundByKind.set(entry.kind, [found]);
    }
  }

  return searchKinds.flatMap((kind) => {
    const found = foundByKind.get(kind);

    if (!found) return [];

    return [
      {
        kind,
        /*
         * Letters found inside a word come last, so "mega y" reads Mega
         * Charizard Y before Yanmega. A stable sort: equal matches stay in
         * the entries' own order.
         */
        rows: found
          .toSorted(
            (left, right) =>
              Number(left.grade === 3) - Number(right.grade === 3) ||
              left.tier - right.tier ||
              left.grade - right.grade,
          )
          .slice(
            0,
            opened.has(kind) ? SEARCH_ROWS_OPENED : SEARCH_ROWS_PER_KIND,
          )
          .map(({ row }) => row),
        title: searchKindTitles[kind],
        total: found.length,
      },
    ];
  });
};

/*
 * The results for what was typed. `entries` come in the order equal matches
 * keep (your latest Plays first, Pokémon by number); `recent` holds the keys
 * last opened from search, newest first; `opened` the kinds whose "All" was
 * pressed.
 */
export const searchEntries = ({
  entries,
  opened = new Set(),
  recent = [],
  typed,
}: {
  entries: readonly SearchEntry[];
  opened?: ReadonlySet<SearchKind>;
  recent?: readonly string[];
  typed: string;
}): SearchResults => {
  const query = prepareSearchQuery(typed);

  if (!query.words.length) {
    const entryByKey = new Map(entries.map((entry) => [entry.key, entry]));

    return {
      rows: recent.flatMap((key) => {
        const entry = entryByKey.get(key);

        return entry ? [{ ...toRow(entry), line: entry.recentLine }] : [];
      }),
      status: "recent",
    };
  }

  const groups = groupFound(
    entries,
    (entry) => findEntry(entry, query),
    opened,
  );

  if (groups.length) return { groups, status: "found" };

  const close = groupFound(
    entries,
    (entry) => findCloseEntry(entry, query),
    opened,
  );
  const shown = typed.trim();

  return close.length
    ? { groups: close, status: "close", typed: shown }
    : { status: "none", typed: shown };
};
