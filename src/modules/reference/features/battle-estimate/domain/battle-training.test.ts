import { describe, expect, it } from "vitest";

import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";

import { toBattleGame } from "./battle-game";
import { getBattleTraining } from "./battle-training";

const trainingOf = (generationId: number, versionGroupId: number) => {
  const mechanics = resolveGameMechanics({
    gameId: 1,
    generationId,
    versionGroupId,
  });

  return getBattleTraining(mechanics, toBattleGame(mechanics, generationId));
};

describe("getBattleTraining", () => {
  it("offers IVs and EVs from Generation III, 255 in one stat until V", () => {
    expect(trainingOf(3, 6)).toEqual({
      evs: { max: 255, total: 510 },
      ivMax: 31,
    });
    expect(trainingOf(9, 23)).toEqual({
      evs: { max: 252, total: 510 },
      ivMax: 31,
    });
  });

  it("offers none in Generations I and II, whose stats grow another way", () => {
    expect(trainingOf(1, 1)).toEqual({ evs: null, ivMax: null });
    expect(trainingOf(2, 3)).toEqual({ evs: null, ivMax: null });
  });

  it("leaves out what Let's Go and Legends: Arceus count their own way", () => {
    expect(trainingOf(7, 17)).toEqual({ evs: null, ivMax: 31 });
    expect(trainingOf(8, 22)).toEqual({ evs: null, ivMax: null });
  });
});
