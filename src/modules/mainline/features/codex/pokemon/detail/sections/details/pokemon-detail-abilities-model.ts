import { resolveAbilityEffects } from "@/modules/reference/features/pokemon/data/ability-effects";
import { byId } from "@/modules/reference/reference-data";
import type {
  Ability,
  AbilityAttribute,
  PokemonAttributes,
  VersionGroup,
} from "@/modules/reference/types";

type PokemonDetailAbilitySlotDefinition = {
  abilityKey: keyof Pick<
    PokemonAttributes,
    "hidden_ability_id" | "primary_ability_id" | "secondary_ability_id"
  >;
  label: string;
  token: string;
};

export type PokemonDetailAbilitySlot = {
  ability: Ability;
  effectSummary: string | null;
  label: string;
  token: string;
};

const pokemonDetailAbilitySlotDefinitions = [
  {
    abilityKey: "primary_ability_id",
    label: "Primary",
    token: "1",
  },
  {
    abilityKey: "secondary_ability_id",
    label: "Secondary",
    token: "2",
  },
  {
    abilityKey: "hidden_ability_id",
    label: "Hidden",
    token: "H",
  },
] satisfies PokemonDetailAbilitySlotDefinition[];

export const getPokemonDetailAbilitySlots = ({
  abilities,
  abilityAttributes,
  attributes,
  currentVersionGroup,
  versionGroups,
}: {
  abilities: Ability[];
  abilityAttributes: AbilityAttribute[];
  attributes: PokemonAttributes | null;
  currentVersionGroup: VersionGroup | null;
  versionGroups: VersionGroup[];
}) => {
  if (!attributes) {
    return [];
  }

  const abilityById = byId(abilities);
  const effectByAbilityId = resolveAbilityEffects(
    abilityAttributes,
    currentVersionGroup?.id ?? null,
    versionGroups,
  );

  return pokemonDetailAbilitySlotDefinitions.flatMap((slot) => {
    const abilityId = attributes[slot.abilityKey];
    const ability = abilityId ? abilityById.get(abilityId) : null;

    if (!ability) {
      return [];
    }

    return {
      ability,
      effectSummary: effectByAbilityId.get(ability.id) ?? null,
      label: slot.label,
      token: slot.token,
    };
  });
};
