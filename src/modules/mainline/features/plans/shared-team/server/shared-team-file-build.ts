import {
  sharedTeamFile,
  sharedTeamTables,
  type SharedTeamData,
  type SharedTeamFormTypes,
  type SharedTeamMoveFigures,
  type SharedTeamMoveOverride,
} from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import { loadPagedReferenceRows } from "@/modules/reference/reference-rows";
import { isAdded, type IdChange } from "@/platform/local-db/id-changes";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import type { ReferenceRow } from "@/shared/types/database-helpers";

/* Writes one pre-built file; the build script owns where and how. */
type WriteSharedTeamFile = (path: string, data: unknown) => Promise<void>;

const readFailure = "Unable to read what a shared team is shown with.";

const readRows = async (supabase: ServerSupabaseClient) => {
  const reference = supabase.schema("reference");
  const [
    games,
    versionGroups,
    forms,
    formRules,
    formTypes,
    moves,
    moveFigures,
    moveOverrides,
    types,
  ] = await Promise.all([
    loadPagedReferenceRows<
      Pick<ReferenceRow<"games">, "id" | "name" | "slug" | "version_group_id">
    >(
      (from, to) =>
        reference
          .from("games")
          .select("id, name, slug, version_group_id")
          .order("id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<
      Pick<
        ReferenceRow<"version_groups">,
        "generation_id" | "id" | "parent_version_group_id" | "slug"
      >
    >(
      (from, to) =>
        reference
          .from("version_groups")
          .select("generation_id, id, parent_version_group_id, slug")
          .order("sort_order")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<
      Pick<
        ReferenceRow<"pokemon_forms">,
        "id" | "is_default" | "name" | "slug" | "species_id"
      >
    >(
      (from, to) =>
        reference
          .from("pokemon_forms")
          .select("id, is_default, name, slug, species_id")
          .order("id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<
      Pick<
        ReferenceRow<"pokemon_form_rules">,
        "form_class" | "form_id" | "is_cosmetic"
      >
    >(
      (from, to) =>
        reference
          .from("pokemon_form_rules")
          .select("form_class, form_id, is_cosmetic")
          .order("form_id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<SharedTeamFormTypes>(
      (from, to) =>
        reference
          .from("pokemon_attributes")
          .select(
            "form_id, generation_start_id, primary_type_id, secondary_type_id",
          )
          .order("form_id")
          .order("generation_start_id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<Pick<ReferenceRow<"moves">, "id" | "name">>(
      (from, to) =>
        reference.from("moves").select("id, name").order("id").range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<SharedTeamMoveFigures>(
      (from, to) =>
        reference
          .from("move_attributes")
          .select(
            "accuracy, damage_class, effect_summary, generation_start_id, move_id, power, pp, type_id",
          )
          .order("move_id")
          .order("generation_start_id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<SharedTeamMoveOverride>(
      (from, to) =>
        reference
          .from("move_version_group_attributes")
          .select(
            "accuracy, damage_class, move_id, power, pp, type_id, version_group_id",
          )
          .order("move_id")
          .order("version_group_id")
          .range(from, to),
      readFailure,
    ),
    loadPagedReferenceRows<Pick<ReferenceRow<"types">, "id" | "name" | "slug">>(
      (from, to) =>
        reference
          .from("types")
          .select("id, name, slug")
          .order("id")
          .range(from, to),
      readFailure,
    ),
  ]);

  return {
    formRules,
    forms,
    formTypes,
    games,
    moveFigures,
    moveOverrides,
    moves,
    types,
    versionGroups,
  };
};

type SharedTeamRows = Awaited<ReturnType<typeof readRows>>;

/* The rows as the file keeps them. */
export const toSharedTeamData = (
  rows: SharedTeamRows,
  idChanges: readonly IdChange[],
): SharedTeamData => {
  const versionGroupById = new Map(
    rows.versionGroups.map((group) => [group.id, group]),
  );
  const ruleByFormId = new Map(
    rows.formRules.map((rule) => [rule.form_id, rule]),
  );
  const defaultFormIdBySpecies = new Map(
    rows.forms.flatMap((form) =>
      form.is_default ? [[form.species_id, form.id]] : [],
    ),
  );
  const linkTables: readonly string[] = Object.values(sharedTeamTables);

  return {
    formTypes: rows.formTypes,
    forms: rows.forms.map((form) => {
      const rule = ruleByFormId.get(form.id);
      const isItsOwn =
        !rule || (rule.form_class === "variant" && !rule.is_cosmetic);

      return {
        id: form.id,
        name: form.name,
        planFormId: isItsOwn
          ? form.id
          : (defaultFormIdBySpecies.get(form.species_id) ?? form.id),
        slug: form.slug,
        speciesId: form.species_id,
      };
    }),
    /* A Play and a Plan are for a game of a base version group. */
    games: rows.games.flatMap((game) => {
      const group = versionGroupById.get(game.version_group_id);

      return group && group.parent_version_group_id === null
        ? [
            {
              expansionVersionGroupIds: rows.versionGroups
                .filter((child) => child.parent_version_group_id === group.id)
                .map((child) => child.id),
              generationId: group.generation_id,
              id: game.id,
              name: game.name,
              slug: game.slug,
              versionGroupId: group.id,
              versionGroupSlug: group.slug,
            },
          ]
        : [];
    }),
    idMoves: idChanges.flatMap((change) =>
      !isAdded(change) && linkTables.includes(change.table)
        ? [{ becomes: change.becomes, id: change.id, table: change.table }]
        : [],
    ),
    moveFigures: rows.moveFigures,
    moveOverrides: rows.moveOverrides,
    moves: rows.moves,
    types: rows.types,
  };
};

/*
 * The file a shared team is read with, from a database holding every game
 * data file. Build only (`npm run codex:build`).
 */
export const buildSharedTeamFile = async (
  supabase: ServerSupabaseClient,
  write: WriteSharedTeamFile,
  idChanges: readonly IdChange[],
) => {
  if (sharedTeamFile === null) {
    throw new Error("The shared team file has no name.");
  }

  await write(
    sharedTeamFile,
    toSharedTeamData(await readRows(supabase), idChanges),
  );
};
