export type OverviewOpenSlot = "add" | "partner" | "plain";

/*
 * What each open slot of Overview's team is, by position: the first slot
 * waits for the partner while it is still to choose, the first of the
 * others adds a Pokémon, and the rest are plain outlines, so a new team
 * shows one way in, not five.
 */
export const getOverviewOpenSlots = (
  slots: readonly { member: unknown; position: number }[],
  partnerPending: boolean,
) => {
  const waitsForPartner = (position: number) =>
    partnerPending && position === 1;
  const addPosition = slots.find(
    ({ member, position }) => !member && !waitsForPartner(position),
  )?.position;

  return new Map<number, OverviewOpenSlot>(
    slots.flatMap(({ member, position }): [number, OverviewOpenSlot][] =>
      member
        ? []
        : [
            [
              position,
              waitsForPartner(position)
                ? "partner"
                : position === addPosition
                  ? "add"
                  : "plain",
            ],
          ],
    ),
  );
};
