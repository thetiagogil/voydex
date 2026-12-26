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

type MoveFigures = {
  accuracy: number | null;
  power: number | null;
  pp: number | null;
};

/*
 * A move's figures as its tip shows them: null for one the move doesn't have
 * (a status move's power), which reads as a dash, and nothing at all for one
 * the game doesn't have.
 */
export const getShownMoveFigures = (
  versionGroupId: number | null,
  figures: MoveFigures | null | undefined,
): Partial<MoveFigures> => {
  const support = getMoveFactSupport(versionGroupId);

  return {
    power: figures?.power ?? null,
    ...(support.accuracy ? { accuracy: figures?.accuracy ?? null } : {}),
    ...(support.pp ? { pp: figures?.pp ?? null } : {}),
  };
};
