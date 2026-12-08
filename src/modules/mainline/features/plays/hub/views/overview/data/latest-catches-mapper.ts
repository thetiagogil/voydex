import type { OverviewPartnerFormRows } from "@/modules/mainline/features/plays/hub/views/overview/data/partner-choice-mapper";
import {
  getFormTypeSlugs,
  toTypeSlugById,
} from "@/modules/reference/features/pokemon/data/form-type-slugs";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";

/* A caught Pokédex entry, as the Play's Pokédex view lists it. */
export type OverviewCatchRow = {
  caught_at: string | null;
  display_form_id: number | null;
  species_id: number | null;
  species_name: string | null;
};

/* One of the Play's latest catches, as Overview's Pokédex card draws it. */
export type OverviewCatch = {
  imageUrl: string | null;
  name: string;
  speciesId: number;
  /* Every type it has, the first tinting it; empty when they aren't known. */
  typeSlugs: PokemonTypeSlug[];
};

/* How many the Pokédex card shows: two rows of six. */
export const LATEST_CATCH_COUNT = 12;

/*
 * The newest catches, each species once: a species that sits in several of
 * the game's Pokédexes comes back once per Pokédex.
 */
export const pickLatestCatchRows = (rows: OverviewCatchRow[]) => {
  const seen = new Set<number>();

  return rows
    .filter((row) => row.species_id !== null && row.caught_at !== null)
    .toSorted(
      (left, right) =>
        new Date(right.caught_at ?? 0).getTime() -
        new Date(left.caught_at ?? 0).getTime(),
    )
    .filter((row) => {
      if (seen.has(row.species_id as number)) {
        return false;
      }

      seen.add(row.species_id as number);
      return true;
    })
    .slice(0, LATEST_CATCH_COUNT);
};

/* A form of a caught species, as the reference lists it. */
export type OverviewCatchForm = {
  form_order: number;
  id: number;
  is_default: boolean;
  name: string;
  slug: string;
  species_id: number;
};

/*
 * The form each catch is drawn as: the one its Pokédex shows where it names
 * one (a regional form), else the species' default form.
 */
export const getLatestCatchForms = (
  rows: OverviewCatchRow[],
  forms: OverviewCatchForm[],
) => {
  const formById = new Map(forms.map((form) => [form.id, form]));
  const defaultBySpeciesId = new Map<number, OverviewCatchForm>();

  for (const form of forms.toSorted(
    (left, right) =>
      Number(right.is_default) - Number(left.is_default) ||
      left.form_order - right.form_order,
  )) {
    if (!defaultBySpeciesId.has(form.species_id)) {
      defaultBySpeciesId.set(form.species_id, form);
    }
  }

  return new Map(
    rows.flatMap((row): [number, OverviewCatchForm][] => {
      if (row.species_id === null) {
        return [];
      }

      const form =
        (row.display_form_id === null
          ? undefined
          : formById.get(row.display_form_id)) ??
        defaultBySpeciesId.get(row.species_id);

      return form ? [[row.species_id, form]] : [];
    }),
  );
};

/* The picked rows with their art and, where they were read, their types. */
export const buildOverviewLatestCatches = (
  rows: OverviewCatchRow[],
  formBySpeciesId: Map<number, OverviewCatchForm>,
  formRows: OverviewPartnerFormRows | null,
): OverviewCatch[] => {
  /* Read at the Play's generation already: its latest is the game's. */
  const types = {
    attributes: formRows?.attributes ?? [],
    typeSlugById: toTypeSlugById(formRows?.types ?? []),
  };

  return rows.flatMap((row): OverviewCatch[] => {
    if (row.species_id === null) {
      return [];
    }

    const form = formBySpeciesId.get(row.species_id) ?? null;

    return [
      {
        imageUrl: form
          ? getPokemonFormImageUrl({ name: form.name, slug: form.slug })
          : null,
        name: row.species_name ?? form?.name ?? "Pokémon",
        speciesId: row.species_id,
        typeSlugs: getFormTypeSlugs(types, form?.id, null),
      },
    ];
  });
};
