import {
  gameMechanics,
  getGameBattleStyle,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";

import type { BattleGame } from "../types";

/* The game a battle is in, from the Play's game and its generation (1 to 9). */
export const toBattleGame = (
  mechanics: GameMechanicsProfile,
  generation: number,
): BattleGame => ({
  generation,
  hasAbilities: supportsGameMechanic(mechanics, gameMechanics.abilities),
  hasHeldItems: supportsGameMechanic(mechanics, gameMechanics.heldItems),
  hasNatures: supportsGameMechanic(mechanics, gameMechanics.natures),
  ruleSet: getGameBattleStyle(mechanics.context.versionGroupId),
});
