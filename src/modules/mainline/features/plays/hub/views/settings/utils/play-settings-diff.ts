/* What changed between two id sets, for chip sections (expansions, rules). */
export const diffIdSets = <TId>(
  before: readonly TId[],
  after: readonly TId[],
) => ({
  added: after.filter((id) => !before.includes(id)),
  removed: before.filter((id) => !after.includes(id)),
});
