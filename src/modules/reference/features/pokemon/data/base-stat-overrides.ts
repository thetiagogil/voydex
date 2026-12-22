import type {
  PokemonAttributes,
  PokemonVersionGroupAttributes,
} from "@/modules/reference/shared/database-types";

type BaseStats = Pick<
  PokemonAttributes,
  | "base_attack"
  | "base_defense"
  | "base_hp"
  | "base_special_attack"
  | "base_special_defense"
  | "base_speed"
  | "form_id"
>;

/*
 * Forms' attributes as one game has them: each generation row, with that
 * game's own base stats laid over it (Medicham's Attack is 84 in Legends:
 * Z-A, 60 in Scarlet and Violet). Types and abilities always come from the
 * generation row, and other games' stats are ignored. An expansion plays
 * with its base game's stats, so pass the base version group.
 */
export const applyBaseStatOverrides = <T extends BaseStats>(
  attributes: T[],
  overrides: PokemonVersionGroupAttributes[],
  versionGroupId: number | null,
): T[] => {
  if (versionGroupId === null) {
    return attributes;
  }

  const overrideByFormId = new Map(
    overrides
      .filter((override) => override.version_group_id === versionGroupId)
      .map((override) => [override.form_id, override]),
  );

  return attributes.map((attribute) => {
    const override = overrideByFormId.get(attribute.form_id);

    return override
      ? {
          ...attribute,
          base_attack: override.base_attack,
          base_defense: override.base_defense,
          base_hp: override.base_hp,
          base_special_attack: override.base_special_attack,
          base_special_defense: override.base_special_defense,
          base_speed: override.base_speed,
        }
      : attribute;
  });
};
