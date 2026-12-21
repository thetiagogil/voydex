import type {
  PokemonEvolutionAvailability,
  PokemonEvolutionEdge,
  PokemonEvolutionEdgeSummary,
  PokemonEvolutionFamilySummary,
  PokemonEvolutionSpeciesSummary,
  PokemonForm,
  PokemonSpecies,
} from "@/modules/reference/types";

/*
 * A family member for the evolution tests: its id is its National Dex
 * number, and its default form is `id * 100` unless other form ids are
 * given (the first is the default).
 */
export const species = (
  id: number,
  name: string,
  formIds: number[] = [id * 100],
): PokemonEvolutionSpeciesSummary => {
  const forms = formIds.map(
    (formId, index) =>
      ({
        id: formId,
        is_default: index === 0,
        name,
        species_id: id,
      }) as PokemonForm,
  );

  return {
    defaultForm: forms[0],
    forms: forms.map((form) => ({
      form,
      latestAttributes: null,
      typePair: { primaryType: null, secondaryType: null },
    })),
    introducedGeneration: null,
    latestAttributes: null,
    species: { id, name, national_number: id } as PokemonSpecies,
    typePair: { primaryType: null, secondaryType: null },
  };
};

/*
 * One evolution rule, between default forms unless the forms are given:
 * from Generation 1, in every game, unless the overrides say otherwise.
 * `named` gives what it names besides the row: its method, item or move.
 */
export const edge = (
  from: PokemonEvolutionSpeciesSummary,
  to: PokemonEvolutionSpeciesSummary,
  overrides: Partial<PokemonEvolutionEdge> = {},
  named: Partial<
    Pick<
      PokemonEvolutionEdgeSummary,
      "heldItem" | "item" | "knownMove" | "knownType" | "method"
    >
  > = {},
): PokemonEvolutionEdgeSummary => ({
  edge: {
    from_form_id: from.defaultForm!.id,
    from_species_id: from.species.id,
    introduced_generation_id: 1,
    sort_order: 1,
    to_form_id: to.defaultForm!.id,
    to_species_id: to.species.id,
    version_group_id: null,
    ...overrides,
  } as PokemonEvolutionEdge,
  fromForm: null,
  fromSpecies: from.species,
  heldItem: null,
  introducedGeneration: null,
  item: null,
  knownMove: null,
  knownType: null,
  method: null,
  toForm: null,
  toSpecies: to.species,
  ...named,
});

export const family = (
  members: PokemonEvolutionSpeciesSummary[],
  edges: PokemonEvolutionEdgeSummary[],
  availability: PokemonEvolutionAvailability[] = [],
): PokemonEvolutionFamilySummary => ({
  availability,
  edges,
  species: members,
});
