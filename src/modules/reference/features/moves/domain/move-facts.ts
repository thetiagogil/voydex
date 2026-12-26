import { getGameBattleStyle } from "@/modules/reference/features/games/domain/game-mechanics";

export type MoveFactSupport = {
  accuracy: boolean;
  /* What the move does, in the words written for the main series. */
  effect: boolean;
  pp: boolean;
};

/*
 * Which facts of a move a game has. Legends: Z-A battles in real time, with
 * cooldowns in place of PP and no accuracy. What a move does is written for
 * the main series' battles, so neither Legends game shows it: their moves
 * work their own way and have no words of their own yet.
 */
export const getMoveFactSupport = (
  versionGroupId: number | null,
): MoveFactSupport => {
  const battleStyle = getGameBattleStyle(versionGroupId);
  const hasTurnFigures = battleStyle !== "legends-za";

  return {
    accuracy: hasTurnFigures,
    effect: battleStyle === "mainline",
    pp: hasTurnFigures,
  };
};
