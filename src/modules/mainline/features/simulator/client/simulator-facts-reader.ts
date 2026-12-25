import type {
  SimulatorFacts,
  SimulatorForm,
  SimulatorPokemon,
} from "@/modules/mainline/features/simulator/types";
import {
  readAbilityNames,
  resolveLatestAttributesByForm,
  resolveLatestAttributesByMove,
} from "@/modules/mainline/public-simulator-sources";
import { readMoveStyles } from "@/modules/reference/features/battle-estimate/server/move-style-reader";
import {
  readBossMoves,
  readMoveTimings,
} from "@/modules/reference/features/battle-estimate/server/move-timing-reader";
import { applyBaseStatOverrides } from "@/modules/reference/features/pokemon/data/base-stat-overrides";
import { applyMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/data/move-attribute-overrides";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { toBaseStats } from "@/modules/reference/features/pokemon/domain/battle-math";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import { readBaseStatOverrides } from "@/modules/reference/features/pokemon/server/base-stat-override-reader";
import { readZMoveSources } from "@/modules/reference/features/pokemon/server/battle-form-reader";
import { readMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/server/move-override-reader";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

const readFailure = "Unable to read those Pokémon.";

/* No rows, for a list of ids with nothing in it. */
const noRows = { data: [], error: null };

/* The game a setup is locked to: its version group and generation. */
export type SimulatorGame = { generationId: number; versionGroupId: number };

/*
 * Everything the battle needs to know about some Pokémon in one game, each
 * as that game has it: base stats, types and abilities of its generation,
 * and its moves with the version group's own numbers. The same read serves
 * every source, so a Pokémon from a Play and one from an opponent's team
 * are worked out alike.
 */
export const readSimulatorFacts = async (
  supabase: ServerSupabaseClient,
  { generationId, versionGroupId }: SimulatorGame,
  pokemon: readonly SimulatorPokemon[],
): Promise<SimulatorFacts> => {
  const formIds = uniqueNumberIds(pokemon.map((one) => one.formId));
  const moveIds = uniqueNumberIds(pokemon.flatMap((one) => one.moveIds));
  const itemIds = uniqueNumberIds(pokemon.map((one) => one.heldItemId));
  const natureIds = uniqueNumberIds(pokemon.map((one) => one.natureId));
  const memberIds = uniqueNumberIds(
    pokemon.map((one) => one.opponent?.memberId ?? null),
  );
  const reference = supabase.schema("reference");
  const [
    forms,
    formAttributes,
    statOverrides,
    moves,
    moveAttributes,
    moveOverrides,
    items,
    crystalCategory,
    natures,
    types,
    teraTypes,
    bosses,
    moveStylesBySlug,
    moveTimingsBySlug,
    bossMovesBySlug,
  ] = await Promise.all([
    formIds.length
      ? reference
          .from("pokemon_forms")
          .select("id, is_default, name, slug, species_id")
          .in("id", formIds)
      : noRows,
    formIds.length
      ? reference
          .from("pokemon_attributes")
          .select("*")
          .in("form_id", formIds)
          .lte("generation_start_id", generationId)
      : noRows,
    readBaseStatOverrides(supabase, { versionGroupId }),
    moveIds.length
      ? reference.from("moves").select("id, name, slug").in("id", moveIds)
      : noRows,
    moveIds.length
      ? reference
          .from("move_attributes")
          .select("*")
          .in("move_id", moveIds)
          .lte("generation_start_id", generationId)
      : noRows,
    moveIds.length
      ? readMoveVersionGroupOverrides(supabase, { moveIds, versionGroupId })
      : [],
    itemIds.length
      ? reference
          .from("items")
          .select("id, name, primary_category_id")
          .in("id", itemIds)
      : noRows,
    reference
      .from("item_categories")
      .select("id")
      .eq("slug", "z_crystal")
      .maybeSingle(),
    natureIds.length
      ? reference.from("natures").select("id, name").in("id", natureIds)
      : noRows,
    reference.from("types").select("id, name, slug"),
    reference.from("tera_types").select("id, type_id"),
    memberIds.length
      ? supabase
          .schema("tracking")
          .from("mainline_opponent_boss_strengths")
          .select("*")
          .in("team_member_id", memberIds)
      : noRows,
    readMoveStyles(supabase, versionGroupId),
    readMoveTimings(supabase, versionGroupId),
    readBossMoves(supabase, versionGroupId),
  ]);

  if (
    [
      forms,
      formAttributes,
      moves,
      moveAttributes,
      items,
      crystalCategory,
      natures,
      types,
      teraTypes,
      bosses,
    ].some((result) => result.error)
  ) {
    throw new Error(readFailure);
  }

  const formRows = forms.data ?? [];
  const species = formRows.length
    ? await reference
        .from("pokemon_species")
        .select("id, name")
        .in("id", uniqueNumberIds(formRows.map((form) => form.species_id)))
    : noRows;

  if (species.error) {
    throw new Error(readFailure);
  }

  const attributesByForm = resolveLatestAttributesByForm(
    applyBaseStatOverrides(
      formAttributes.data ?? [],
      statOverrides,
      versionGroupId,
    ),
  );
  const attributesByMove = resolveLatestAttributesByMove(
    applyMoveVersionGroupOverrides(
      moveAttributes.data ?? [],
      moveOverrides,
      versionGroupId,
    ),
  );
  const speciesNameById = new Map(
    (species.data ?? []).map((one) => [one.id, one.name]),
  );
  const typeById = new Map(
    (types.data ?? []).flatMap(
      (type): [number, { name: string; slug: PokemonTypeSlug }][] =>
        isPokemonTypeSlug(type.slug)
          ? [[type.id, { name: type.name, slug: type.slug }]]
          : [],
    ),
  );
  const formById = new Map(
    formRows.map((form): [number, SimulatorForm] => {
      const attributes = attributesByForm.get(form.id);
      const speciesName = speciesNameById.get(form.species_id) ?? form.name;

      return [
        form.id,
        {
          abilityIds: uniqueNumberIds([
            attributes?.primary_ability_id ?? null,
            attributes?.secondary_ability_id ?? null,
          ]),
          baseStats: attributes ? toBaseStats(attributes) : null,
          imageUrl: getPokemonFormImageUrl({
            name: form.name,
            slug: form.slug,
          }),
          name: form.is_default ? speciesName : form.name,
          slug: form.slug,
          speciesName,
          types: [
            attributes?.primary_type_id ?? null,
            attributes?.secondary_type_id ?? null,
          ].flatMap((id) => (id === null ? [] : (typeById.get(id) ?? []))),
        },
      ];
    }),
  );
  const zCrystalIds = new Set(
    (items.data ?? [])
      .filter(
        (item) =>
          crystalCategory.data !== null &&
          item.primary_category_id === crystalCategory.data.id,
      )
      .map((item) => item.id),
  );
  const [abilityNameById, zSources] = await Promise.all([
    readAbilityNames(
      supabase,
      uniqueNumberIds([
        ...[...formById.values()].flatMap((form) => form.abilityIds),
        ...pokemon.map((one) => one.abilityId),
      ]),
    ),
    zCrystalIds.size
      ? readZMoveSources(supabase, {
          generationId,
          itemIds: [...zCrystalIds],
        })
      : [],
  ]);

  return {
    abilityNameById,
    bossByMemberId: new Map(
      (bosses.data ?? []).map((boss) => [
        boss.team_member_id,
        {
          cutsNonPlusDamage: boss.cuts_non_plus_damage,
          cutsSuperEffectiveDamage: boss.cuts_super_effective_damage,
          multipliers: {
            atk: boss.attack_multiplier,
            def: boss.defense_multiplier,
            hp: boss.hp_multiplier,
            spa: boss.special_attack_multiplier,
            spd: boss.special_defense_multiplier,
            spe: boss.speed_multiplier,
          },
        },
      ]),
    ),
    bossMovesBySlug,
    formById,
    itemNameById: new Map(
      (items.data ?? []).map((item) => [item.id, item.name]),
    ),
    moveById: new Map(
      (moves.data ?? []).map((move) => {
        const attributes = attributesByMove.get(move.id);

        return [
          move.id,
          {
            accuracy: attributes?.accuracy ?? null,
            damageClass: attributes?.damage_class ?? null,
            id: move.id,
            name: move.name,
            power: attributes?.power ?? null,
            priority: attributes?.priority ?? 0,
            slug: move.slug,
            typeId: attributes?.type_id ?? null,
          },
        ];
      }),
    ),
    moveStylesBySlug,
    moveTimingsBySlug,
    natureNameById: new Map(
      (natures.data ?? []).map((nature) => [nature.id, nature.name]),
    ),
    teraTypeSlugById: new Map(
      (teraTypes.data ?? []).map((teraType) => [
        teraType.id,
        (teraType.type_id === null
          ? null
          : typeById.get(teraType.type_id)?.slug) ?? "stellar",
      ]),
    ),
    typeSlugById: new Map([...typeById].map(([id, type]) => [id, type.slug])),
    zCrystalIds,
    zSources,
  };
};
