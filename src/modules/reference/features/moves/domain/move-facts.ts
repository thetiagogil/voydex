import { getGameBattleStyle } from "@/modules/reference/features/games/domain/game-mechanics";

export type MoveFactSupport = {
  accuracy: boolean;
  pp: boolean;
};

/*
 * Which facts of a move a game has. Legends: Z-A battles in real time, with
 * cooldowns in place of PP and no accuracy.
 */
export const getMoveFactSupport = (
  versionGroupId: number | null,
): MoveFactSupport => {
  const hasTurnFigures = getGameBattleStyle(versionGroupId) !== "legends-za";

  return {
    accuracy: hasTurnFigures,
    pp: hasTurnFigures,
  };
};
