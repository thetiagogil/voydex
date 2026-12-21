import type {
  PokemonDetailEvolutionItemRow,
  PokemonDetailEvolutionMoveRows,
} from "@/modules/mainline/features/codex/pokemon/detail/server/pokemon-detail-related-loaders";
import {
  byId,
  resolveTypePair,
  selectLatestAttributes,
} from "@/modules/reference/reference-data";
import type {
  EvolutionMethod,
  Generation,
  PokemonAttributes,
  PokemonEvolutionEdge,
  PokemonEvolutionFormSummary,
  PokemonEvolutionFamilySummary,
  PokemonEvolutionNamedThing,
  PokemonForm,
  PokemonSpecies,
  Type,
} from "@/modules/reference/types";

type PokemonEvolutionFamilyParams = {
  attributes: PokemonAttributes[];
  /* The items the edges use or hold. */
  items?: PokemonDetailEvolutionItemRow[];
  /* The moves the edges need known, and their types over the generations. */
  moves?: PokemonDetailEvolutionMoveRows;
  availability: {
    form_id: number | null;
    species_id: number | null;
    target_version_group_id: number | null;
  }[];
  edges: PokemonEvolutionEdge[];
  forms: PokemonForm[];
  generationById: Map<number, Generation>;
  methods: EvolutionMethod[];
  species: PokemonSpecies[];
  typeById: Map<number, Type>;
};

const groupFormsBySpeciesId = (forms: PokemonForm[]) => {
  const formsBySpeciesId = new Map<number, PokemonForm[]>();

  for (const form of forms) {
    const currentForms = formsBySpeciesId.get(form.species_id) ?? [];

    currentForms.push(form);
    formsBySpeciesId.set(form.species_id, currentForms);
  }

  return formsBySpeciesId;
};

const buildEvolutionFormSummaries = ({
  forms,
  latestAttributesByFormId,
  typeById,
}: {
  forms: PokemonForm[];
  latestAttributesByFormId: Map<number, PokemonAttributes>;
  typeById: Map<number, Type>;
}): PokemonEvolutionFormSummary[] => {
  return forms.map((form) => {
    const latestAttributes = latestAttributesByFormId.get(form.id) ?? null;

    return {
      form,
      latestAttributes,
      typePair: resolveTypePair(latestAttributes, typeById),
    };
  });
};

const toNamedThing = (
  thing: { name: string; slug: string } | undefined,
): PokemonEvolutionNamedThing | null =>
  thing ? { name: thing.name, slug: thing.slug } : null;

/* Each move's latest type: the type it is listed under now. */
const getLatestMoveTypeIds = (
  moveAttributes: PokemonDetailEvolutionMoveRows["moveAttributes"],
) => {
  const latest = new Map<number, { generation: number; typeId: number }>();

  for (const row of moveAttributes) {
    const current = latest.get(row.move_id);

    if (
      row.type_id !== null &&
      (!current || row.generation_start_id > current.generation)
    ) {
      latest.set(row.move_id, {
        generation: row.generation_start_id,
        typeId: row.type_id,
      });
    }
  }

  return latest;
};

export const buildPokemonEvolutionFamily = ({
  attributes,
  availability,
  edges,
  forms,
  generationById,
  items = [],
  methods,
  moves = { moveAttributes: [], moves: [] },
  species,
  typeById,
}: PokemonEvolutionFamilyParams): PokemonEvolutionFamilySummary => {
  const itemById = byId(items);
  const moveById = byId(moves.moves);
  const moveTypeIdById = getLatestMoveTypeIds(moves.moveAttributes);
  const defaultFormBySpeciesId = new Map<number, PokemonForm>();
  const latestAttributesByFormId = selectLatestAttributes(attributes);
  const formById = byId(forms);
  const formsBySpeciesId = groupFormsBySpeciesId(forms);
  const methodById = byId(methods);
  const speciesById = byId(species);

  for (const form of forms) {
    if (form.is_default || !defaultFormBySpeciesId.has(form.species_id)) {
      defaultFormBySpeciesId.set(form.species_id, form);
    }
  }

  return {
    availability: availability.flatMap((row) =>
      row.species_id !== null && row.target_version_group_id !== null
        ? [
            {
              formId: row.form_id,
              speciesId: row.species_id,
              versionGroupId: row.target_version_group_id,
            },
          ]
        : [],
    ),
    edges: edges.map((edge) => {
      const knownMove = edge.known_move_id
        ? moveById.get(edge.known_move_id)
        : undefined;
      const knownMoveTypeId = edge.known_move_id
        ? moveTypeIdById.get(edge.known_move_id)?.typeId
        : undefined;

      return {
        edge,
        fromForm: formById.get(edge.from_form_id) ?? null,
        fromSpecies: speciesById.get(edge.from_species_id) ?? null,
        heldItem: toNamedThing(
          edge.held_item_id ? itemById.get(edge.held_item_id) : undefined,
        ),
        introducedGeneration:
          generationById.get(edge.introduced_generation_id) ?? null,
        item: toNamedThing(
          edge.item_id ? itemById.get(edge.item_id) : undefined,
        ),
        knownMove: knownMove
          ? {
              name: knownMove.name,
              type: toNamedThing(
                knownMoveTypeId ? typeById.get(knownMoveTypeId) : undefined,
              ),
            }
          : null,
        knownType: toNamedThing(
          edge.known_type_id ? typeById.get(edge.known_type_id) : undefined,
        ),
        method: methodById.get(edge.evolution_method_id) ?? null,
        toForm: formById.get(edge.to_form_id) ?? null,
        toSpecies: speciesById.get(edge.to_species_id) ?? null,
      };
    }),
    species: species.map((pokemonSpecies) => {
      const defaultForm = defaultFormBySpeciesId.get(pokemonSpecies.id) ?? null;
      const pokemonForms = formsBySpeciesId.get(pokemonSpecies.id) ?? [];
      const latestAttributes = defaultForm
        ? (latestAttributesByFormId.get(defaultForm.id) ?? null)
        : null;

      return {
        defaultForm,
        forms: buildEvolutionFormSummaries({
          forms: pokemonForms,
          latestAttributesByFormId,
          typeById,
        }),
        introducedGeneration:
          generationById.get(pokemonSpecies.introduced_generation_id) ?? null,
        latestAttributes,
        species: pokemonSpecies,
        typePair: resolveTypePair(latestAttributes, typeById),
      };
    }),
  };
};
