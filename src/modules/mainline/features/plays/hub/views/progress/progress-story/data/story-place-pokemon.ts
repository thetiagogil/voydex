import type { Json } from "@/shared/types/database.types";

/* Who hands a Pokémon over and on what terms (#322). */
export type StoryHandover = {
  /* When or how it is offered ("After you get the Thunder Badge"). */
  condition: string | null;
  /* A named character, or who and where ("A boy in the trade house"). */
  giver: string | null;
  heldItem: string | null;
  /* As the game writes it ("MARCEL"). */
  nickname: string | null;
  /* A prize's or a bought Pokémon's cost ("180 coins"). */
  price: string | null;
  /* A trade's ask: the Pokémon you hand over for it, with its types. */
  tradeFor: { name: string; slug: string; typeSlugs: readonly string[] } | null;
};

/* One encounter row at a place, as the reader hands it over. */
export type StoryPlaceEncounterRow = {
  formId: number;
  formName: string;
  formSlug: string;
  /* Who hands it over, on a hand-over way; null on the others. */
  handover?: StoryHandover | null;
  /* Null where the level isn't known (a gift's, say). */
  levelMax: number | null;
  levelMin: number | null;
  /* Every type it has, as the Play's game has them. */
  typeSlugs: readonly string[];
  wayName: string;
  /* The way's slug ("gift", "tall-grass"). */
  waySlug: string;
  /* The way's place in Voydex's order (tall grass first). */
  waySortOrder: number;
};

/* A Pokémon found at a place one way, its rows folded into one. */
export type StoryPlacePokemon = {
  formId: number;
  /* Who hands it over and on what terms; null for one met in the wild. */
  handover: StoryHandover | null;
  /* "Lv. 2–5"; null where no level is known. */
  levels: string | null;
  name: string;
  slug: string;
  /* Every type it has, as the Play's game has them. */
  typeSlugs: readonly string[];
};

/* The Pokémon met one way at a place (in the tall grass, by fishing). */
export type StoryPlacePokemonGroup = {
  pokemon: StoryPlacePokemon[];
  way: string;
  /* The way's slug ("gift", "tall-grass"). */
  waySlug: string;
};

/*
 * The ways someone hands a Pokémon over: a gift (a first partner, a fossil
 * revived, an Egg), a trade, a Game Corner prize or one you buy.
 */
const giftWaySlugs = new Set(["egg", "fossil", "gift", "starter"]);
const handoverWaySlugs = new Set([...giftWaySlugs, "bought", "prize", "trade"]);

export const isStoryHandoverGroup = (group: StoryPlacePokemonGroup) =>
  handoverWaySlugs.has(group.waySlug);

/*
 * The Pokémon a milestone's own beat hands over (#548), out of its place's
 * groups: a place's other gifts come at another time (Birch's later starters
 * on Route 101 are not Choose Starter's), so they stay on the place.
 */
export const getStoryMilestoneHandovers = (
  groups: readonly StoryPlacePokemonGroup[],
  formIds: readonly number[],
): StoryPlacePokemonGroup[] => {
  const own = new Set(formIds);

  return groups.flatMap((group) => {
    const pokemon = isStoryHandoverGroup(group)
      ? group.pokemon.filter((entry) => own.has(entry.formId))
      : [];

    return pokemon.length ? [{ ...group, pokemon }] : [];
  });
};

/*
 * How many Pokémon a place hands over as gifts and as trades, for its line
 * on the route. Prizes and bought ones aren't counted: you pay for those.
 */
export const countStoryPlaceHandovers = (
  groups: readonly StoryPlacePokemonGroup[],
) => {
  let gifts = 0;
  let trades = 0;

  for (const group of groups) {
    if (giftWaySlugs.has(group.waySlug)) gifts += group.pokemon.length;
    if (group.waySlug === "trade") trades += group.pokemon.length;
  }

  return { gifts, trades };
};

/* A Pokémon found at a place, once, with every way you meet it there. */
export type StoryPlacePokemonWays = Pick<
  StoryPlacePokemon,
  "formId" | "name" | "slug" | "typeSlugs"
> & {
  /* In the ways' order, each with its levels that way ("Lv. 5–35"). */
  ways: { levels: string | null; way: string }[];
};

/*
 * The Pokémon of a place's groups, each once, in the order they first come,
 * with each way it is met and its levels that way: one picture or line per
 * Pokémon where the place is read at a glance.
 */
export const getStoryPlacePokemonByForm = (
  groups: readonly StoryPlacePokemonGroup[],
): StoryPlacePokemonWays[] => {
  const byForm = new Map<number, StoryPlacePokemonWays>();

  for (const group of groups) {
    for (const pokemon of group.pokemon) {
      const entry =
        byForm.get(pokemon.formId) ??
        byForm
          .set(pokemon.formId, {
            formId: pokemon.formId,
            name: pokemon.name,
            slug: pokemon.slug,
            typeSlugs: pokemon.typeSlugs,
            ways: [],
          })
          .get(pokemon.formId)!;

      entry.ways.push({ levels: pokemon.levels, way: group.way });
    }
  }

  return [...byForm.values()];
};

const formatLevels = (min: number | null, max: number | null) =>
  min === null || max === null
    ? null
    : min === max
      ? `Lv. ${min}`
      : `Lv. ${min}–${max}`;

/*
 * The ways a Pokémon is handed over or met once. Only these can be one side
 * of a choice (a starter, a fossil, a steed): the same Pokémon in the tall
 * grass is there whatever you choose.
 */
const oneOffWaySlugs = new Set(["fossil", "gift", "special", "starter"]);

/* A milestone's choice, as far as a place's Pokémon need it. */
export type StoryPlaceDecision = {
  decision_options: Json | null;
  version_group_id: number | null;
};

/*
 * Every Pokémon a Story's choices offer, by version group, picked or not
 * (#538): the starters, the fossils, the Dojo's pair, the steeds. Each
 * belongs to its choice's milestone, which shows them, never to a place's
 * gifts, so a place never lists the starter you picked as one handed over.
 */
export const getStoryDecisionFormIds = (
  milestones: readonly StoryPlaceDecision[],
): Map<number, Set<number>> => {
  const offered = new Map<number, Set<number>>();

  for (const milestone of milestones) {
    if (
      milestone.version_group_id === null ||
      !Array.isArray(milestone.decision_options)
    ) {
      continue;
    }

    for (const option of milestone.decision_options) {
      if (
        !option ||
        typeof option !== "object" ||
        Array.isArray(option) ||
        typeof option.pokemon_form_id !== "number"
      ) {
        continue;
      }

      const formIds =
        offered.get(milestone.version_group_id) ??
        offered
          .set(milestone.version_group_id, new Set())
          .get(milestone.version_group_id)!;

      formIds.add(option.pokemon_form_id);
    }
  }

  return offered;
};

/*
 * The Pokémon found at a place (#199), grouped by how you meet them in the
 * ways' order: one line each in a group, however many rows it has there,
 * with its whole level range for that way. A one-off Pokémon a Story
 * choice offers is left off: it is its choice's (#538).
 */
export const groupStoryPlacePokemon = (
  allRows: StoryPlaceEncounterRow[],
  decisionFormIds: ReadonlySet<number> = new Set(),
): StoryPlacePokemonGroup[] => {
  const rows = allRows.filter(
    (row) =>
      !(oneOffWaySlugs.has(row.waySlug) && decisionFormIds.has(row.formId)),
  );
  const groups = new Map<
    string,
    {
      sortOrder: number;
      slug: string;
      forms: Map<
        number,
        {
          handover: StoryHandover | null;
          max: number | null;
          min: number | null;
          name: string;
          slug: string;
          typeSlugs: readonly string[];
        }
      >;
    }
  >();

  for (const row of rows) {
    const group = groups.get(row.wayName) ?? {
      forms: new Map(),
      slug: row.waySlug,
      sortOrder: row.waySortOrder,
    };
    const form = group.forms.get(row.formId);

    groups.set(row.wayName, group);

    if (!form) {
      group.forms.set(row.formId, {
        handover: handoverWaySlugs.has(row.waySlug)
          ? (row.handover ?? null)
          : null,
        max: row.levelMax,
        min: row.levelMin,
        name: row.formName,
        slug: row.formSlug,
        typeSlugs: row.typeSlugs,
      });
      continue;
    }

    form.max =
      form.max === null || row.levelMax === null
        ? (form.max ?? row.levelMax)
        : Math.max(form.max, row.levelMax);
    form.min =
      form.min === null || row.levelMin === null
        ? (form.min ?? row.levelMin)
        : Math.min(form.min, row.levelMin);
  }

  return [...groups.entries()]
    .sort(([, a], [, b]) => a.sortOrder - b.sortOrder)
    .map(([way, group]) => ({
      pokemon: [...group.forms.entries()].map(([formId, form]) => ({
        formId,
        handover: form.handover,
        levels: formatLevels(form.min, form.max),
        name: form.name,
        slug: form.slug,
        typeSlugs: form.typeSlugs,
      })),
      way,
      waySlug: group.slug,
    }));
};
