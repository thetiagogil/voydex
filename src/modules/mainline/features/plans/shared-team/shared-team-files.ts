import type { VersionGroupOrderRow } from "@/modules/reference/features/games/domain/version-groups";
import { getPrebuiltDataPath } from "@/platform/prebuilt-data/prebuilt-data";
import type { IdMove } from "@/platform/local-db/id-changes";
import type { ReferenceRow } from "@/shared/types/database-helpers";

/*
 * What a shared team is read with, under /codex-data/ (`npm run
 * codex:build` writes it from the game data files): every game a team can
 * be in, every form and move, and what a build names (abilities, items,
 * natures, Tera Types). A team link holds only ids, and the
 * page that opens it has no device database to look them up in.
 */
export const sharedTeamFile = getPrebuiltDataPath("shared-team");

export type SharedTeamGame = {
  /* The expansions of its version group, by id. */
  expansionVersionGroupIds: number[];
  generationId: number;
  id: number;
  name: string;
  slug: string;
  versionGroupId: number;
  versionGroupSlug: string;
};

export type SharedTeamForm = {
  id: number;
  /* The species' name on its default form, else its own ("Alolan Raichu"). */
  name: string;
  /*
   * The form a Plan has it as: its own, or its species' own form for one
   * that is only a look (an Unown letter) or that it changes to and back
   * (Heat Rotom).
   */
  planFormId: number;
  slug: string;
  speciesId: number;
};

export type SharedTeamFormTypes = Pick<
  ReferenceRow<"pokemon_attributes">,
  "form_id" | "generation_start_id" | "primary_type_id" | "secondary_type_id"
>;

/* A move's figures from one generation on. */
export type SharedTeamMoveFigures = Pick<
  ReferenceRow<"move_attributes">,
  | "accuracy"
  | "damage_class"
  | "effect_summary"
  | "generation_start_id"
  | "move_id"
  | "power"
  | "pp"
  | "type_id"
>;

/* The figures one version group plays a move with instead. */
export type SharedTeamMoveOverride = Pick<
  ReferenceRow<"move_version_group_attributes">,
  | "accuracy"
  | "damage_class"
  | "move_id"
  | "power"
  | "pp"
  | "type_id"
  | "version_group_id"
>;

/* What a move does in one version group, in place of its generation's words. */
export type SharedTeamMoveEffect = Pick<
  ReferenceRow<"move_version_group_effects">,
  "effect_summary" | "move_id" | "version_group_id"
>;

export type SharedTeamAbilityEffect = Pick<
  ReferenceRow<"ability_attributes">,
  "ability_id" | "effect_summary" | "version_group_start_id"
>;

export type SharedTeamItem = Pick<
  ReferenceRow<"items">,
  "effect_summary" | "id" | "name" | "slug"
>;

/* What an item does in one version group, in place of its own row's words. */
export type SharedTeamItemEffect = Pick<
  ReferenceRow<"item_version_group_effects">,
  "effect_summary" | "item_id" | "version_group_id"
>;

export type SharedTeamNature = Pick<
  ReferenceRow<"natures">,
  "decreased_stat" | "id" | "increased_stat" | "name"
>;

export type SharedTeamData = {
  abilities: { id: number; name: string }[];
  abilityEffects: SharedTeamAbilityEffect[];
  formTypes: SharedTeamFormTypes[];
  forms: SharedTeamForm[];
  games: SharedTeamGame[];
  /* What became of ids a release removed, in order, so older links open. */
  idMoves: IdMove[];
  itemEffects: SharedTeamItemEffect[];
  items: SharedTeamItem[];
  moveEffects: SharedTeamMoveEffect[];
  moveFigures: SharedTeamMoveFigures[];
  moveOverrides: SharedTeamMoveOverride[];
  moves: { id: number; name: string }[];
  natures: SharedTeamNature[];
  teraTypes: { id: number; name: string }[];
  types: { id: number; name: string; slug: string }[];
  /* What orders them by release: an ability's effect is read as of the team's game. */
  versionGroups: VersionGroupOrderRow[];
};

/* The tables a team link's ids come from. */
export const sharedTeamTables = {
  abilities: "reference.abilities",
  forms: "reference.pokemon_forms",
  games: "reference.games",
  items: "reference.items",
  moves: "reference.moves",
  natures: "reference.natures",
  teraTypes: "reference.tera_types",
} as const;
