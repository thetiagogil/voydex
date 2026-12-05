import type {
  MainlinePlaySummary,
  PlayBrowseItem,
} from "@/modules/mainline/features/plays/shared/types";

export const playBrowseSortValues = [
  "recent",
  "created",
  "name",
  "game",
  "started",
] as const;

export type PlayBrowseSort = (typeof playBrowseSortValues)[number];

/*
 * How the Plays are drawn: one card per row with the team, or a compact grid.
 * `?view=` already picks the library or the archive, so this one is `display`.
 */
export const playBrowseDisplayValues = ["list", "grid"] as const;

export type PlayBrowseDisplay = (typeof playBrowseDisplayValues)[number];

export type PlayBrowseFilters = {
  display: PlayBrowseDisplay;
  game: string;
  generation: string;
  query: string;
  sort: PlayBrowseSort;
  status: string;
  /* A tag's slug. */
  tag: string;
};

export type PlayBrowseParams = Partial<{
  display: string | null;
  game: string | null;
  generation: string | null;
  q: string | null;
  sort: string | null;
  status: string | null;
  tag: string | null;
}>;

export type PlayBrowseOption = {
  /* The quieter line under it in the list, such as "Generation III · Hoenn". */
  description?: string;
  label: string;
  value: string;
};

/* A Play as the filters read it; a Play from the list also knows its region. */
type PlayBrowseOptionSource = MainlinePlaySummary & {
  regionName?: string | null;
  tags?: PlayBrowseItem["tags"];
};

export const defaultPlayBrowseFilters: PlayBrowseFilters = {
  display: "list",
  game: "",
  generation: "",
  query: "",
  sort: "recent",
  status: "",
  tag: "",
};

const isPlayBrowseDisplay = (
  value?: string | null,
): value is PlayBrowseDisplay => {
  return playBrowseDisplayValues.some((displayValue) => displayValue === value);
};

const isPlayBrowseSort = (value?: string | null): value is PlayBrowseSort => {
  return playBrowseSortValues.some((sortValue) => sortValue === value);
};

/*
 * Statuses in the order a library reads: what you're playing first, what is
 * finished or dropped last. Statuses the list doesn't know follow by name.
 */
const statusOrder = [
  "playing",
  "not_started",
  "paused",
  "completed",
  "abandoned",
];

const getStatusRank = (play: PlayBrowseOptionSource) => {
  const rank = statusOrder.indexOf(play.status_slug ?? "");

  return rank === -1 ? statusOrder.length : rank;
};

/*
 * One option per value, ordered by `getOrder` and then by label, with the
 * quieter line `getDescription` gives the first Play of each.
 */
const getUniqueOptions = (
  plays: PlayBrowseOptionSource[],
  getValue: (play: PlayBrowseOptionSource) => string | null,
  getLabel: (play: PlayBrowseOptionSource) => string | null,
  getOrder: (play: PlayBrowseOptionSource) => number = () => 0,
  getDescription: (play: PlayBrowseOptionSource) => string | null = () => null,
) => {
  const options = new Map<
    string,
    { description: string | null; label: string; order: number }
  >();

  for (const play of plays) {
    const value = getValue(play);
    const label = getLabel(play);

    if (value && label && !options.has(value)) {
      options.set(value, {
        description: getDescription(play),
        label,
        order: getOrder(play),
      });
    }
  }

  return Array.from(options, ([value, { description, label, order }]) => ({
    description,
    label,
    order,
    value,
  }))
    .sort(
      (firstOption, secondOption) =>
        firstOption.order - secondOption.order ||
        firstOption.label.localeCompare(secondOption.label, undefined, {
          sensitivity: "base",
        }),
    )
    .map(({ description, label, value }): PlayBrowseOption =>
      description ? { description, label, value } : { label, value },
    );
};

/* The tags your Plays carry, by name; none when no Play has one. */
const getTagOptions = (plays: PlayBrowseOptionSource[]): PlayBrowseOption[] => {
  const labelBySlug = new Map<string, string>();

  for (const tag of plays.flatMap((play) => play.tags ?? [])) {
    if (!labelBySlug.has(tag.slug)) {
      labelBySlug.set(tag.slug, tag.name);
    }
  }

  return Array.from(labelBySlug, ([value, label]) => ({ label, value })).sort(
    (firstOption, secondOption) =>
      firstOption.label.localeCompare(secondOption.label, undefined, {
        sensitivity: "base",
      }),
  );
};

export const getPlayBrowseOptions = (plays: PlayBrowseOptionSource[]) => {
  return {
    /* Each game with its generation and region under it. */
    games: getUniqueOptions(
      plays,
      (play) => play.game_slug,
      (play) => play.game_name,
      undefined,
      (play) =>
        [play.generation_name, play.regionName].filter(Boolean).join(" · ") ||
        null,
    ),
    /* In generation order, not by name: II before IV; its region under it. */
    generations: getUniqueOptions(
      plays,
      (play) => play.generation_slug,
      (play) => play.generation_name,
      (play) => play.generation_id ?? Number.MAX_SAFE_INTEGER,
      (play) => play.regionName ?? null,
    ),
    statuses: getUniqueOptions(
      plays,
      (play) => play.status_slug,
      (play) => play.status_name,
      getStatusRank,
    ),
    tags: getTagOptions(plays),
  };
};

export const getInitialPlayBrowseFilters = (
  params: PlayBrowseParams | undefined,
  options: {
    games: PlayBrowseOption[];
    generations: PlayBrowseOption[];
    statuses: PlayBrowseOption[];
    tags: PlayBrowseOption[];
  },
): PlayBrowseFilters => {
  const game = options.games.some((option) => option.value === params?.game)
    ? (params?.game ?? "")
    : "";
  const generation = options.generations.some(
    (option) => option.value === params?.generation,
  )
    ? (params?.generation ?? "")
    : "";

  const status = options.statuses.some(
    (option) => option.value === params?.status,
  )
    ? (params?.status ?? "")
    : "";

  const tag = options.tags.some((option) => option.value === params?.tag)
    ? (params?.tag ?? "")
    : "";

  return {
    display: isPlayBrowseDisplay(params?.display) ? params.display : "list",
    game,
    generation,
    query: params?.q?.trim() ?? "",
    sort: isPlayBrowseSort(params?.sort) ? params.sort : "recent",
    status,
    tag,
  };
};

export const hasActivePlayBrowseFilters = (filters: PlayBrowseFilters) => {
  return Boolean(
    filters.query.trim() ||
    filters.game ||
    filters.generation ||
    filters.status ||
    filters.tag,
  );
};

const getSearchText = (play: MainlinePlaySummary) => {
  return [play.play_name, play.game_name, play.trainer_name]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase();
};

const compareText = (firstValue: string | null, secondValue: string | null) => {
  if (!firstValue && !secondValue) {
    return 0;
  }

  if (!firstValue) {
    return 1;
  }

  if (!secondValue) {
    return -1;
  }

  return firstValue.localeCompare(secondValue, undefined, {
    sensitivity: "base",
  });
};

const getTime = (value: string | null) => {
  if (!value) {
    return null;
  }

  const time = Date.parse(value);

  return Number.isNaN(time) ? null : time;
};

const compareNewestFirst = (
  firstValue: string | null,
  secondValue: string | null,
) => {
  const firstTime = getTime(firstValue);
  const secondTime = getTime(secondValue);

  if (firstTime === null && secondTime === null) {
    return 0;
  }

  if (firstTime === null) {
    return 1;
  }

  if (secondTime === null) {
    return -1;
  }

  return secondTime - firstTime;
};

const comparePlays = (
  firstPlay: MainlinePlaySummary,
  secondPlay: MainlinePlaySummary,
  sort: PlayBrowseSort,
) => {
  switch (sort) {
    case "created":
      return compareNewestFirst(firstPlay.created_at, secondPlay.created_at);
    case "name":
      return compareText(firstPlay.play_name, secondPlay.play_name);
    case "game":
      return (
        compareText(firstPlay.game_name, secondPlay.game_name) ||
        compareText(firstPlay.play_name, secondPlay.play_name)
      );
    case "started":
      return compareNewestFirst(firstPlay.started_on, secondPlay.started_on);
    case "recent":
      return compareNewestFirst(firstPlay.updated_at, secondPlay.updated_at);
  }
};

export const filterAndSortPlays = <
  Play extends MainlinePlaySummary & { tags?: PlayBrowseItem["tags"] },
>(
  plays: Play[],
  filters: PlayBrowseFilters,
) => {
  const normalizedQuery = filters.query.trim().toLocaleLowerCase();

  return plays
    .filter((play) => {
      if (filters.generation && play.generation_slug !== filters.generation) {
        return false;
      }

      if (filters.game && play.game_slug !== filters.game) {
        return false;
      }

      if (filters.status && play.status_slug !== filters.status) {
        return false;
      }

      if (filters.tag && !play.tags?.some((tag) => tag.slug === filters.tag)) {
        return false;
      }

      return !normalizedQuery || getSearchText(play).includes(normalizedQuery);
    })
    .map((play, index) => ({ index, play }))
    .sort(
      (firstEntry, secondEntry) =>
        comparePlays(firstEntry.play, secondEntry.play, filters.sort) ||
        firstEntry.index - secondEntry.index,
    )
    .map(({ play }) => play);
};

export const getPlayBrowseUrlSearchParams = (filters: PlayBrowseFilters) => {
  const searchParams = new URLSearchParams();

  if (filters.query.trim()) {
    searchParams.set("q", filters.query.trim());
  }

  if (filters.game) {
    searchParams.set("game", filters.game);
  }

  if (filters.generation) {
    searchParams.set("generation", filters.generation);
  }

  if (filters.status) {
    searchParams.set("status", filters.status);
  }

  if (filters.tag) {
    searchParams.set("tag", filters.tag);
  }

  if (filters.sort !== defaultPlayBrowseFilters.sort) {
    searchParams.set("sort", filters.sort);
  }

  if (filters.display !== defaultPlayBrowseFilters.display) {
    searchParams.set("display", filters.display);
  }

  return searchParams;
};

/* The parts of the address the list's own choices are written in. */
const playBrowseParamKeys = [
  "q",
  "game",
  "generation",
  "status",
  "tag",
  "sort",
  "display",
] as const;

/*
 * The address's query with the list's choices written into it, keeping
 * what else it carries (`?play=`, the Play a phone's Continue shows). Null
 * when the address already says so: a page that only just opened writes
 * nothing, so its write can't land on top of a page change on its way (a
 * first Play that has just started and is opening).
 */
export const getPlayBrowseSearch = (
  currentSearch: string,
  filters: PlayBrowseFilters,
): string | null => {
  const current = new URLSearchParams(currentSearch);
  const next = new URLSearchParams(currentSearch);

  for (const key of playBrowseParamKeys) {
    next.delete(key);
  }

  for (const [key, value] of getPlayBrowseUrlSearchParams(filters)) {
    next.set(key, value);
  }

  const search = next.toString();

  current.sort();
  next.sort();

  return current.toString() === next.toString() ? null : search;
};
