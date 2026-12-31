import {
  getVersionGroupReleaseOrder,
  type VersionGroupOrderRow,
} from "@/modules/reference/features/games/domain/version-groups";

type AbilityAttributeRow = {
  ability_id: number;
  effect_summary: string;
  version_group_start_id: number;
};

/*
 * Each ability's attributes as of one version group: the newest row that
 * has started by it in release order, so an ability whose effect changed
 * reads the way that game has it. Without a version group, the newest row
 * of all.
 */
export const resolveAbilityAttributes = <TRow extends AbilityAttributeRow>(
  attributes: readonly TRow[],
  versionGroupId: number | null,
  versionGroups: readonly VersionGroupOrderRow[],
): Map<number, TRow> => {
  const releaseOrder = getVersionGroupReleaseOrder(versionGroups);
  const latest = new Map<number, TRow>();

  for (const attribute of attributes) {
    const startId = attribute.version_group_start_id;
    const stored = latest.get(attribute.ability_id);

    if (
      (versionGroupId === null ||
        releaseOrder.hasStartedBy(startId, versionGroupId)) &&
      (!stored ||
        releaseOrder.compare(startId, stored.version_group_start_id) > 0)
    ) {
      latest.set(attribute.ability_id, attribute);
    }
  }

  return latest;
};

/* What each ability does in that version group, by its id. */
export const resolveAbilityEffects = (
  attributes: readonly AbilityAttributeRow[],
  versionGroupId: number | null,
  versionGroups: readonly VersionGroupOrderRow[],
): Map<number, string> =>
  new Map(
    [
      ...resolveAbilityAttributes(attributes, versionGroupId, versionGroups),
    ].map(([abilityId, attribute]) => [abilityId, attribute.effect_summary]),
  );
