import { readItemVersionGroupEffects } from "@/modules/reference/features/items/server/item-effect-reader";
import {
  formatLearnMethodDetail,
  getLearnMethodLabel,
} from "@/modules/reference/features/pokemon/domain/learn-methods";
import { readLearnsetFormId } from "@/modules/reference/features/pokemon/server/learnset-form-reader";
import { readMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/server/move-override-reader";
import {
  loadChunkedReferenceRows,
  loadPagedReferenceRows,
} from "@/modules/reference/reference-rows";
import type {
  BuildItemOption,
  BuildMoveOption,
  MoveLearnMethod,
} from "@/modules/mainline/shared/types";
import { getShownMoveFigures } from "@/modules/reference/features/moves/domain/move-facts";
import type { MoveVersionGroupEffect } from "@/modules/reference/types";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

/*
 * The build choices Mainline's editors share: a Play's roster editor and the
 * Team Planner's slot sheet. Each takes ids its caller already resolved
 * through the exact game (or version group) and its capability profile.
 */

export type {
  BuildItemOption,
  BuildMoveOption,
  MoveLearnMethod,
} from "@/modules/mainline/shared/types";

type LearnsetRow = {
  game_id: number | null;
  move_id: number;
};

/*
 * A form's learnset rows in one version group, every game's: its own, or
 * its default's when it has none (see `readLearnsetFormId`).
 */
export const readFormLearnsetRows = async (
  supabase: ServerSupabaseClient,
  { formId, versionGroupId }: { formId: number; versionGroupId: number },
) => {
  const learnsetFormId = await readLearnsetFormId(supabase, {
    formId,
    versionGroupId,
  });

  return loadPagedReferenceRows<LearnsetRow>(
    (from, to) =>
      supabase
        .schema("reference")
        .from("pokemon_learnsets")
        .select("move_id, game_id")
        .eq("form_id", learnsetFormId)
        .eq("version_group_id", versionGroupId)
        .order("id", { ascending: true })
        .range(from, to),
    "Unable to load its moves.",
  );
};

/*
 * The moves a learnset lets it know in every one of the given games: a
 * group-wide row counts for all of them, a game's own row only for that
 * game.
 */
export const getLearnableMoveIds = (
  rows: readonly LearnsetRow[],
  gameIds: readonly number[],
): number[] => {
  const gamesByMoveId = new Map<number, Set<number | null>>();

  for (const row of rows) {
    const games = gamesByMoveId.get(row.move_id) ?? new Set();
    games.add(row.game_id);
    gamesByMoveId.set(row.move_id, games);
  }

  return [...gamesByMoveId].flatMap(([moveId, games]) =>
    games.has(null) || gameIds.every((gameId) => games.has(gameId))
      ? [moveId]
      : [],
  );
};

type ItemAvailabilityRow = { game_id: number | null; item_id: number | null };

/*
 * The items the game has: a row with no game is for every game of its version
 * group, one with a game only for that game. With several games (a version
 * group's), an item any of them has counts.
 */
export const getAvailableItemIds = (
  rows: readonly ItemAvailabilityRow[],
  gameIds: readonly number[],
): number[] => [
  ...new Set(
    rows.flatMap((row) =>
      row.item_id !== null &&
      (row.game_id === null || gameIds.includes(row.game_id))
        ? [row.item_id]
        : [],
    ),
  ),
];

/*
 * The items of one kind (`category`: holdable items, Poké Balls) in this
 * exact game, or a version group's games, with the add-ons it includes: only what that game's own item
 * availability lists, never everything since the item's generation (Sword has
 * no Gen II Berry and no Mega Stones). Each comes with its primary category,
 * ordered by category then name.
 */
const readGameItemOptions = async (
  supabase: ServerSupabaseClient,
  {
    category: categorySlug,
    gameIds,
    versionGroupIds,
  }: {
    category: "held_item" | "poke_ball";
    gameIds: number[];
    /* The game's version group and every add-on the Play or Plan includes. */
    versionGroupIds: number[];
  },
): Promise<BuildItemOption[]> => {
  const [availabilityRows, categoriesResult, gameEffects] = await Promise.all([
    loadPagedReferenceRows<ItemAvailabilityRow>(
      (from, to) =>
        supabase
          .schema("views")
          .from("reference_resolved_item_availability")
          .select("item_id, game_id")
          .in("target_version_group_id", versionGroupIds)
          .order("id", { ascending: true })
          .range(from, to),
      "Unable to load items.",
    ),
    supabase
      .schema("reference")
      .from("item_categories")
      .select("id, slug, name, sort_order"),
    readItemVersionGroupEffects(supabase, versionGroupIds),
  ]);

  if (categoriesResult.error) {
    throw new Error("Unable to load items.");
  }

  const categories = categoriesResult.data ?? [];
  const kind = categories.find((category) => category.slug === categorySlug);
  const availableIds = getAvailableItemIds(availabilityRows, gameIds);

  if (!kind || !availableIds.length) {
    return [];
  }

  const memberRows = await loadChunkedReferenceRows<{ item_id: number }>(
    availableIds,
    (ids, from, to) =>
      supabase
        .schema("reference")
        .from("item_category_memberships")
        .select("item_id")
        .eq("category_id", kind.id)
        .in("item_id", ids)
        .order("item_id", { ascending: true })
        .range(from, to),
    "Unable to load items.",
  );
  const items = await loadChunkedReferenceRows<{
    effect_summary: string | null;
    id: number;
    name: string;
    primary_category_id: number;
    slug: string;
  }>(
    memberRows.map((row) => row.item_id),
    (ids, from, to) =>
      supabase
        .schema("reference")
        .from("items")
        .select("id, name, primary_category_id, effect_summary, slug")
        .in("id", ids)
        .order("id", { ascending: true })
        .range(from, to),
    "Unable to load items.",
  );
  const categoryById = new Map(
    categories.map((category) => [category.id, category]),
  );

  return items
    .map((item) => {
      const category = categoryById.get(item.primary_category_id);

      return {
        category: category?.name ?? "Other",
        categoryOrder: category?.sort_order ?? Number.MAX_SAFE_INTEGER,
        effect: gameEffects.get(item.id) ?? item.effect_summary,
        id: item.id,
        name: item.name,
        slug: item.slug,
      };
    })
    .toSorted(
      (left, right) =>
        left.categoryOrder - right.categoryOrder ||
        left.name.localeCompare(right.name),
    );
};

/* What a Pokémon can hold in the game(s). */
export const readHeldItemOptions = (
  supabase: ServerSupabaseClient,
  games: { gameIds: number[]; versionGroupIds: number[] },
) => readGameItemOptions(supabase, { ...games, category: "held_item" });

/* The Poké Balls the game(s) have, for what a Pokémon was caught in. */
export const readPokeBallOptions = (
  supabase: ServerSupabaseClient,
  games: { gameIds: number[]; versionGroupIds: number[] },
) => readGameItemOptions(supabase, { ...games, category: "poke_ball" });

type ResolvedLearnsetRow = {
  game_id: number | null;
  learn_method_id: number | null;
  level_learned_at: number | null;
  machine_label: string | null;
  move_id: number | null;
  sort_order: number | null;
};

/*
 * Each move's first way to learn it in the game(s): by method order (level
 * up before TMs before eggs…), then the earliest row (lowest level, lowest
 * machine number). A row for another game doesn't count.
 */
export const pickMoveLearnMethods = (
  rows: readonly ResolvedLearnsetRow[],
  methods: readonly {
    id: number;
    name: string;
    slug: string;
    sort_order: number;
  }[],
  gameIds: readonly number[],
): Map<number, MoveLearnMethod> => {
  const methodById = new Map(methods.map((method) => [method.id, method]));
  const picked = new Map<number, MoveLearnMethod>();

  for (const row of rows) {
    const method = row.learn_method_id
      ? methodById.get(row.learn_method_id)
      : undefined;

    if (
      row.move_id === null ||
      !method ||
      (row.game_id !== null && !gameIds.includes(row.game_id))
    ) {
      continue;
    }

    const candidate: MoveLearnMethod = {
      detail: formatLearnMethodDetail({
        level: row.level_learned_at,
        machineLabel: row.machine_label,
        name: method.name,
        slug: method.slug,
      }),
      label: getLearnMethodLabel(method.slug, method.name),
      methodOrder: method.sort_order,
      order:
        method.slug === "level_up"
          ? (row.level_learned_at ?? 0)
          : (row.sort_order ?? Number.MAX_SAFE_INTEGER),
    };
    const current = picked.get(row.move_id);

    if (
      !current ||
      candidate.methodOrder < current.methodOrder ||
      (candidate.methodOrder === current.methodOrder &&
        candidate.order < current.order)
    ) {
      picked.set(row.move_id, candidate);
    }
  }

  return picked;
};

/* How a form learns each of its moves in the version group's game(s). */
export const readMoveLearnMethods = async (
  supabase: ServerSupabaseClient,
  {
    formId,
    gameIds,
    versionGroupId,
  }: { formId: number; gameIds: number[]; versionGroupId: number },
) => {
  const learnsetFormId = await readLearnsetFormId(supabase, {
    formId,
    versionGroupId,
  });
  const [rows, methodsResult] = await Promise.all([
    loadPagedReferenceRows<ResolvedLearnsetRow>(
      (from, to) =>
        supabase
          .schema("views")
          .from("reference_resolved_pokemon_learnsets")
          .select(
            "move_id, game_id, learn_method_id, level_learned_at, machine_label, sort_order",
          )
          .eq("form_id", learnsetFormId)
          .eq("target_version_group_id", versionGroupId)
          .order("sort_order", { ascending: true })
          .range(from, to),
      "Unable to load its moves.",
    ),
    supabase
      .schema("reference")
      .from("learn_methods")
      .select("id, name, slug, sort_order"),
  ]);

  if (methodsResult.error) {
    throw new Error("Unable to load its moves.");
  }

  return pickMoveLearnMethods(rows, methodsResult.data ?? [], gameIds);
};

const newestFirst = <T extends { generation_start_id: number }>(rows: T[]) =>
  rows.toSorted(
    (left, right) => right.generation_start_id - left.generation_start_id,
  );

type MoveFactsRow = {
  accuracy: number | null;
  damage_class: string;
  effect_summary: string | null;
  generation_start_id: number;
  move_id: number;
  power: number | null;
  pp: number | null;
  type_id: number;
};

/*
 * Each move's facts as one game plays them: its newest row up to the
 * generation, with that version group's override laid over it (Absorb is 40
 * power in Let's Go) and its own words for what the move does.
 */
export const pickMoveFacts = (
  rows: readonly MoveFactsRow[],
  overrides: {
    attributes: readonly (Pick<
      MoveFactsRow,
      "accuracy" | "damage_class" | "move_id" | "power" | "pp" | "type_id"
    > & { version_group_id: number })[];
    effects: readonly MoveVersionGroupEffect[];
  },
  /* The game's version group; null reads the generation's figures alone. */
  versionGroupId: number | null,
) => {
  const factsByMoveId = new Map<number, MoveFactsRow>();

  for (const row of newestFirst([...rows])) {
    if (!factsByMoveId.has(row.move_id)) {
      factsByMoveId.set(row.move_id, row);
    }
  }

  for (const override of overrides.attributes) {
    const facts = factsByMoveId.get(override.move_id);

    /* Another version group's override says nothing about this game. */
    if (facts && override.version_group_id === versionGroupId) {
      factsByMoveId.set(override.move_id, {
        ...facts,
        accuracy: override.accuracy,
        damage_class: override.damage_class,
        power: override.power,
        pp: override.pp,
        type_id: override.type_id,
      });
    }
  }

  for (const effect of overrides.effects) {
    const facts = factsByMoveId.get(effect.move_id);

    if (facts && effect.version_group_id === versionGroupId) {
      factsByMoveId.set(effect.move_id, {
        ...facts,
        effect_summary: effect.effect_summary,
      });
    }
  }

  return factsByMoveId;
};

/*
 * The given moves with their type, category, figures and effect as this
 * game plays them, by name.
 */
export const readMoveOptions = async (
  supabase: ServerSupabaseClient,
  {
    generationId,
    learnedBy,
    moveIds,
    versionGroupId,
  }: {
    generationId: number;
    /* The form and game(s) whose learnset says how each move is learned. */
    learnedBy?: { formId: number; gameIds: number[]; versionGroupId: number };
    moveIds: number[];
    /* The game's version group, whose own move figures win; null for none. */
    versionGroupId: number | null;
  },
): Promise<BuildMoveOption[]> => {
  if (!moveIds.length) {
    return [];
  }

  const [movesResult, attributesResult, learnMethods, overrides] =
    await Promise.all([
      supabase
        .schema("reference")
        .from("moves")
        .select("id, name, slug")
        .in("id", moveIds),
      supabase
        .schema("reference")
        .from("move_attributes")
        .select(
          "move_id, generation_start_id, type_id, damage_class, effect_summary, accuracy, power, pp",
        )
        .in("move_id", moveIds)
        .lte("generation_start_id", generationId),
      learnedBy ? readMoveLearnMethods(supabase, learnedBy) : null,
      readMoveVersionGroupOverrides(supabase, { moveIds, versionGroupId }),
    ]);

  if (movesResult.error || attributesResult.error) {
    throw new Error("Unable to load its moves.");
  }

  const attributeByMoveId = pickMoveFacts(
    attributesResult.data ?? [],
    overrides,
    versionGroupId,
  );

  const typeIds = [
    ...new Set([...attributeByMoveId.values()].map((row) => row.type_id)),
  ];
  const typesResult = typeIds.length
    ? await supabase
        .schema("reference")
        .from("types")
        .select("id, name, slug")
        .in("id", typeIds)
    : null;

  if (typesResult?.error) {
    throw new Error("Unable to load move types.");
  }

  const typeById = new Map(
    (typesResult?.data ?? []).map((type) => [type.id, type]),
  );

  return (movesResult.data ?? [])
    .map((move) => {
      const attributes = attributeByMoveId.get(move.id);
      const type = attributes ? typeById.get(attributes.type_id) : undefined;

      return {
        ...getShownMoveFigures(versionGroupId, attributes),
        damageClass: attributes?.damage_class ?? null,
        effect: attributes?.effect_summary ?? null,
        id: move.id,
        learn: learnMethods?.get(move.id) ?? null,
        name: move.name,
        slug: move.slug,
        typeId: type?.id ?? null,
        typeName: type?.name ?? null,
        typeSlug: type?.slug ?? null,
      };
    })
    .toSorted((left, right) => left.name.localeCompare(right.name));
};
