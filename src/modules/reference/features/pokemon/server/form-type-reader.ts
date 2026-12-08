import {
  emptyFormTypeSource,
  getFormTypeSlugsByFormId,
  toTypeSlugById,
  type FormTypeAttributeRow,
  type FormTypeSource,
} from "@/modules/reference/features/pokemon/data/form-type-slugs";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import { loadChunkedReferenceRows } from "@/modules/reference/shared/server/reference-row-loaders";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";
import { uniqueNumberIds } from "@/shared/utils/collections";

/*
 * Every generation's types of some forms, for `getFormTypeSlugs` to pick a
 * game's from (a list of Plays spans several games). A type only tints and
 * names, so a failed read gives nothing rather than failing the page.
 */
export const readFormTypeSource = async (
  supabase: ServerSupabaseClient,
  formIds: readonly (number | null)[],
): Promise<FormTypeSource> => {
  const ids = uniqueNumberIds([...formIds]);

  if (!ids.length) {
    return emptyFormTypeSource;
  }

  try {
    const [attributes, typesResult] = await Promise.all([
      loadChunkedReferenceRows<FormTypeAttributeRow>(
        ids,
        (chunk, from, to) =>
          supabase
            .schema("reference")
            .from("pokemon_attributes")
            .select(
              "form_id, generation_start_id, primary_type_id, secondary_type_id",
            )
            .in("form_id", chunk)
            .order("form_id")
            .order("generation_start_id")
            .range(from, to),
        "Unable to load the Pokémon's types.",
      ),
      supabase.schema("reference").from("types").select("id, slug"),
    ]);

    return typesResult.error
      ? emptyFormTypeSource
      : { attributes, typeSlugById: toTypeSlugById(typesResult.data ?? []) };
  } catch {
    return emptyFormTypeSource;
  }
};

/*
 * Some forms' types in one game's generation, by form id (Clefairy in Red
 * is Normal). A form whose types can't be read has none.
 */
export const readFormTypeSlugs = async (
  supabase: ServerSupabaseClient,
  formIds: readonly (number | null)[],
  generationId: number | null | undefined,
): Promise<Record<number, PokemonTypeSlug[]>> => {
  const source = await readFormTypeSource(supabase, formIds);

  return getFormTypeSlugsByFormId(
    source,
    uniqueNumberIds([...formIds]),
    generationId,
  );
};
