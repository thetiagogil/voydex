import { appRoutes } from "@/config/routes";
import type { FavouritePokemonRows } from "@/modules/mainline/shared/client/favourite-pokemon-reader";
import {
  createTrainerFormTypeResolver,
  type TrainerPokemonEntry,
  type TrainerPokemonType,
} from "@/modules/mainline/shared/data/trainer-pokemon-model";
import type { TrainerPokemonRows } from "@/modules/mainline/shared/client/trainer-pokemon-reader";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

/* One hearted form, as the Collection's Favourites draws it. */
export type FavouritePokemon = {
  /*
   * Its Codex entry on the hearted form, opening where that form is found:
   * where its sheet's "Open in Codex" leads.
   */
  codexHref: string;
  /* Its species' evolution family, for the sheet's family with you. */
  evolutionFamilyId: number | null;
  /* When it was hearted, for Newest heart. */
  favouritedAt: string;
  formId: number;
  imageUrl: string | null;
  /* The form's own name, such as "Pikachu (Partner)". */
  name: string;
  nationalNumber: number | null;
  /*
   * The species in your Collection once it has joined one of your teams, in
   * any form: then it is yours and wears its type's colour. Null until then.
   */
  owned: TrainerPokemonEntry | null;
  speciesId: number;
  speciesSlug: string;
  types: TrainerPokemonType[];
};

/*
 * What a favourite's sheet shows: its Collection entry once it has joined
 * one of your teams, and until then the same Pokémon with no Plays, so
 * every favourite opens the same sheet ("No Plays yet").
 */
export const getFavouriteSheetEntry = (
  favourite: FavouritePokemon,
): TrainerPokemonEntry =>
  favourite.owned ?? {
    evolutionFamilyId: favourite.evolutionFamilyId,
    firstUsedAt: null,
    gameNames: [],
    imageUrl: favourite.imageUrl,
    lastUsedAt: null,
    members: [],
    momentIdByPlayId: {},
    name: favourite.name,
    nationalNumber: favourite.nationalNumber,
    onTeamNow: false,
    playIds: [],
    plays: [],
    shiny: false,
    speciesId: favourite.speciesId,
    speciesSlug: favourite.speciesSlug,
    types: favourite.types,
  };

/*
 * The favourite whose sheet is open: the hearted form that opened it, or,
 * for a species opened from its family, that species' newest heart. Two
 * forms of one species are two favourites, so the form decides first.
 */
export const findOpenFavourite = (
  favourites: readonly FavouritePokemon[],
  open: { formId: number | null; speciesId: number } | null,
) =>
  open
    ? (favourites.find((favourite) => favourite.formId === open.formId) ??
      favourites.find((favourite) => favourite.speciesId === open.speciesId) ??
      null)
    : null;

/*
 * Every favourite, newest heart first, each with its Collection entry when
 * the species has joined your teams. A form the reference no longer has is
 * left out.
 */
export const buildFavouritePokemon = (
  rows: FavouritePokemonRows,
  types: TrainerPokemonRows["types"],
  entries: TrainerPokemonEntry[],
): FavouritePokemon[] => {
  const formById = new Map(rows.forms.map((form) => [form.id, form]));
  const speciesById = new Map(
    rows.species.map((species) => [species.id, species]),
  );
  const entryBySpeciesId = new Map(
    entries.map((entry) => [entry.speciesId, entry]),
  );
  const getTypes = createTrainerFormTypeResolver({
    attributes: rows.attributes,
    types,
  });

  return rows.favourites.flatMap((favourite) => {
    const form = formById.get(favourite.form_id);
    const species = speciesById.get(favourite.species_id);

    if (!form || !species) {
      return [];
    }

    const speciesHref = appRoutes.codexPokemonSpecies(species.slug);

    return [
      {
        codexHref: form.is_default
          ? speciesHref
          : `${speciesHref}?${new URLSearchParams({ form: form.slug })}`,
        evolutionFamilyId: species.evolution_family_id,
        favouritedAt: favourite.created_at,
        formId: form.id,
        imageUrl: getPokemonFormImageUrl(form),
        name: form.name,
        nationalNumber: species.national_number,
        owned: entryBySpeciesId.get(species.id) ?? null,
        speciesId: species.id,
        speciesSlug: species.slug,
        types: getTypes(form.id),
      },
    ];
  });
};
