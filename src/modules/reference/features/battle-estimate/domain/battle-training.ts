import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";

import type { BattleGame, BattleStatSpread } from "../types";

/* The six stats in the games' own order, by the calculator's short names. */
export const battleStats = [
  "hp",
  "atk",
  "def",
  "spa",
  "spd",
  "spe",
] as const satisfies readonly (keyof BattleStatSpread)[];

/*
 * What a Pokémon's training can be in a game, for whoever sets it by hand:
 * the highest IV, and the most EVs in one stat and in all. Null where the
 * game has none or counts them its own way (DVs and stat experience before
 * Gen 3, Let's Go's awakening values, Legends: Arceus's effort levels).
 */
export type BattleTraining = {
  evs: { max: number; total: number } | null;
  ivMax: number | null;
};

export const getBattleTraining = (
  mechanics: GameMechanicsProfile,
  game: Pick<BattleGame, "generation" | "ruleSet">,
): BattleTraining => ({
  evs: supportsGameMechanic(mechanics, gameMechanics.effortValues)
    ? { max: game.generation <= 5 ? 255 : 252, total: 510 }
    : null,
  ivMax: game.generation >= 3 && game.ruleSet !== "legends-arceus" ? 31 : null,
});
