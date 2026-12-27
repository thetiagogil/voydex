import type {
  MoveAttribute,
  MoveVersionGroupOverrides,
} from "@/modules/reference/shared/database-types";

/*
 * Move attributes as one version group plays them: each generation row, with
 * that version group's override laid over it (Absorb is 40 power in Let's Go,
 * Hypnosis 70% in Diamond and Pearl) and its own words for what the move does
 * (every move in the Legends games). Overrides for other version groups are
 * ignored.
 */
export const applyMoveVersionGroupOverrides = <T extends MoveAttribute>(
  attributes: T[],
  overrides: MoveVersionGroupOverrides,
  versionGroupId: number | null,
): T[] => {
  if (versionGroupId === null) {
    return attributes;
  }

  const overrideByMoveId = new Map(
    overrides.attributes
      .filter((override) => override.version_group_id === versionGroupId)
      .map((override) => [override.move_id, override]),
  );
  const effectByMoveId = new Map(
    overrides.effects
      .filter((effect) => effect.version_group_id === versionGroupId)
      .map((effect) => [effect.move_id, effect.effect_summary]),
  );

  return attributes.map((attribute) => {
    const override = overrideByMoveId.get(attribute.move_id);
    const effect_summary =
      effectByMoveId.get(attribute.move_id) ?? attribute.effect_summary;

    return override
      ? {
          ...attribute,
          accuracy: override.accuracy,
          damage_class: override.damage_class,
          effect_summary,
          power: override.power,
          pp: override.pp,
          priority: override.priority,
          type_id: override.type_id,
        }
      : { ...attribute, effect_summary };
  });
};
