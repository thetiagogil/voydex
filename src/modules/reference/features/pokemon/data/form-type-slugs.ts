import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { PokemonAttributes } from "@/modules/reference/shared/database-types";

/* The part of a form's attributes that says its types. */
export type FormTypeAttributeRow = Pick<
  PokemonAttributes,
  "form_id" | "generation_start_id" | "primary_type_id" | "secondary_type_id"
>;

/* What the reader hands over: every attribute row and the types' slugs. */
export type FormTypeSource = {
  attributes: readonly FormTypeAttributeRow[];
  typeSlugById: ReadonlyMap<number, PokemonTypeSlug>;
};

export const emptyFormTypeSource: FormTypeSource = {
  attributes: [],
  typeSlugById: new Map(),
};

/*
 * A form's types in one game's generation, in order: the latest attributes
 * that had started by then (Clefairy is Normal in Red, Fairy from X), else
 * its oldest. Without a generation, its latest. Empty when none are known.
 */
export const getFormTypeSlugs = (
  { attributes, typeSlugById }: FormTypeSource,
  formId: number | null | undefined,
  generationId: number | null | undefined,
): PokemonTypeSlug[] => {
  const rows = attributes
    .filter((attribute) => attribute.form_id === formId)
    .toSorted(
      (left, right) => left.generation_start_id - right.generation_start_id,
    );
  const row =
    rows.findLast(
      (attribute) =>
        generationId === null ||
        generationId === undefined ||
        attribute.generation_start_id <= generationId,
    ) ?? rows[0];

  if (!row) {
    return [];
  }

  return [row.primary_type_id, row.secondary_type_id].flatMap((typeId) => {
    const slug = typeId === null ? undefined : typeSlugById.get(typeId);

    return slug ? [slug] : [];
  });
};

/* Every form's types in one generation, by form id. */
export const getFormTypeSlugsByFormId = (
  source: FormTypeSource,
  formIds: readonly number[],
  generationId: number | null | undefined,
): Record<number, PokemonTypeSlug[]> =>
  Object.fromEntries(
    formIds.map((formId) => [
      formId,
      getFormTypeSlugs(source, formId, generationId),
    ]),
  );

/* The types' slugs by id, the ones a Pokémon can have. */
export const toTypeSlugById = (
  types: readonly { id: number; slug: string }[],
): Map<number, PokemonTypeSlug> =>
  new Map(
    types.flatMap((type): [number, PokemonTypeSlug][] =>
      isPokemonTypeSlug(type.slug) ? [[type.id, type.slug]] : [],
    ),
  );
