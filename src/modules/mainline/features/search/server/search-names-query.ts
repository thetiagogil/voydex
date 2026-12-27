import type {
  SearchNamesFile,
  SearchNamesForm,
} from "@/modules/mainline/features/search/search-files";
import { loadPagedReferenceRows } from "@/modules/reference/reference-rows";
import type {
  Game,
  Generation,
  Pokedex,
  PokedexEntry,
  PokemonAttributes,
  PokemonForm,
  PokemonSpecies,
  Region,
  Type,
  VersionGroup,
} from "@/modules/reference/types";
import type { ServerSupabaseClient } from "@/platform/supabase/server-client";

type FormTypes = Pick<
  PokemonAttributes,
  "form_id" | "primary_type_id" | "secondary_type_id"
>;

const bySortOrder = (
  left: { sort_order: number },
  right: { sort_order: number },
) => left.sort_order - right.sort_order;

/*
 * Every name search finds in the game data: each species with its forms,
 * each base version group with its games and expansions, and each Pokédex
 * with the game whose page holds it. Build only (`npm run codex:build`).
 */
export const readSearchNames = async (
  supabase: ServerSupabaseClient,
): Promise<SearchNamesFile> => {
  const reference = supabase.schema("reference");
  const [types, generations, versionGroups, games, regions, pokedexes] =
    await Promise.all([
      reference.from("types").select("*").order("sort_order"),
      reference.from("generations").select("*").order("sort_order"),
      reference.from("version_groups").select("*").order("sort_order"),
      reference.from("games").select("*").order("sort_order"),
      reference.from("regions").select("*").order("sort_order"),
      reference.from("pokedex").select("*").order("sort_order"),
    ]);

  if (
    types.error ||
    generations.error ||
    versionGroups.error ||
    games.error ||
    regions.error ||
    pokedexes.error
  ) {
    throw new Error("Unable to load the games for search.");
  }

  const [species, forms, attributes, entries] = await Promise.all([
    loadPagedReferenceRows<PokemonSpecies>(
      (from, to) =>
        reference
          .from("pokemon_species")
          .select("*")
          .order("national_number")
          .range(from, to),
      "Unable to load the species for search.",
    ),
    loadPagedReferenceRows<PokemonForm>(
      (from, to) =>
        reference
          .from("pokemon_forms")
          .select("*")
          .order("species_id")
          .order("form_order")
          .range(from, to),
      "Unable to load the forms for search.",
    ),
    /* Newest first, so a form's first row is how it is typed today. */
    loadPagedReferenceRows<FormTypes>(
      (from, to) =>
        reference
          .from("pokemon_attributes")
          .select("form_id, primary_type_id, secondary_type_id")
          .order("form_id")
          .order("generation_start_id", { ascending: false })
          .range(from, to),
      "Unable to load the types for search.",
    ),
    loadPagedReferenceRows<Pick<PokedexEntry, "pokedex_id">>(
      (from, to) =>
        reference
          .from("pokedex_entries")
          .select("pokedex_id")
          .order("pokedex_id")
          .order("species_id")
          .range(from, to),
      "Unable to load the Pokédexes for search.",
    ),
  ]);

  const typeRows: Type[] = types.data ?? [];
  const typePlaceById = new Map(
    typeRows.map((type, place) => [type.id, place]),
  );
  const typesByFormId = new Map<number, number[]>();

  for (const row of attributes) {
    if (typesByFormId.has(row.form_id)) continue;

    typesByFormId.set(
      row.form_id,
      [row.primary_type_id, row.secondary_type_id].flatMap((typeId) => {
        const place = typeId === null ? undefined : typePlaceById.get(typeId);

        return place === undefined ? [] : [place];
      }),
    );
  }

  const formsBySpeciesId = new Map<number, PokemonForm[]>();

  for (const form of forms) {
    const speciesForms = formsBySpeciesId.get(form.species_id);

    if (speciesForms) {
      speciesForms.push(form);
    } else {
      formsBySpeciesId.set(form.species_id, [form]);
    }
  }

  const toForm = (form: PokemonForm): SearchNamesForm => ({
    name: form.name,
    slug: form.slug,
    types: typesByFormId.get(form.id) ?? [],
  });

  const generationRows: Generation[] = generations.data ?? [];
  const generationOrder = new Map(
    generationRows.map((generation) => [generation.id, generation.sort_order]),
  );
  const groupRows: VersionGroup[] = versionGroups.data ?? [];
  const gameRows: Game[] = games.data ?? [];
  const regionRows: Region[] = regions.data ?? [];
  const regionNameById = new Map(
    regionRows.map((region) => [region.id, region.name]),
  );
  const baseGroups = groupRows
    .filter((group) => group.parent_version_group_id === null)
    .toSorted(
      (left, right) =>
        (generationOrder.get(left.generation_id) ?? 0) -
          (generationOrder.get(right.generation_id) ?? 0) ||
        bySortOrder(left, right),
    );
  const baseSlugByGroupId = new Map(
    groupRows.map((group) => [
      group.id,
      baseGroups.find(
        (base) => base.id === (group.parent_version_group_id ?? group.id),
      )?.slug,
    ]),
  );
  const countByPokedexId = new Map<number, number>();

  for (const entry of entries) {
    countByPokedexId.set(
      entry.pokedex_id,
      (countByPokedexId.get(entry.pokedex_id) ?? 0) + 1,
    );
  }

  const pokedexRows: Pokedex[] = pokedexes.data ?? [];

  return {
    games: baseGroups.map((group) => {
      const groupGames = gameRows.filter(
        (game) => game.version_group_id === group.id,
      );
      const years = groupGames.map((game) => game.release_year);
      const regionId = groupGames[0]?.region_id ?? null;

      return {
        expansions: groupRows
          .filter((child) => child.parent_version_group_id === group.id)
          .toSorted(bySortOrder)
          .map((child) => child.name),
        games: groupGames.map((game) => ({ name: game.name, slug: game.slug })),
        name: group.name,
        region:
          regionId === null ? null : (regionNameById.get(regionId) ?? null),
        slug: group.slug,
        year: years.length ? Math.min(...years) : null,
      };
    }),
    pokedexes: baseGroups.flatMap((base) =>
      pokedexRows
        .filter(
          (pokedex) =>
            baseSlugByGroupId.get(pokedex.version_group_id) === base.slug,
        )
        .map((pokedex) => ({
          count: countByPokedexId.get(pokedex.id) ?? 0,
          game: base.slug,
          name: pokedex.name,
          slug: pokedex.slug,
        })),
    ),
    pokemon: species.map((row) => {
      const speciesForms = formsBySpeciesId.get(row.id) ?? [];
      const drawn =
        speciesForms.find((form) => form.is_default) ?? speciesForms[0];

      return {
        forms: speciesForms.filter((form) => form !== drawn).map(toForm),
        name: row.name,
        number: row.national_number,
        picture: drawn?.slug ?? row.slug,
        slug: row.slug,
        types: drawn ? (typesByFormId.get(drawn.id) ?? []) : [],
      };
    }),
    types: typeRows.map((type) => ({ name: type.name, slug: type.slug })),
  };
};
