import type { MoveRowMove } from "@/modules/reference/features/moves/components/move-rows";
import type {
  BattleStatKey,
  MemberBattleForm,
  MemberBattleMove,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";

const battleStatLabels: Record<BattleStatKey, string> = {
  attack: "Atk",
  defense: "Def",
  hp: "HP",
  specialAttack: "Sp. Atk",
  specialDefense: "Sp. Def",
  speed: "Speed",
};

/* "Atk +46, Def +33, Sp. Atk +21": what a battle form changes. */
export const formatBattleStatChanges = (
  changes: MemberBattleForm["statChanges"],
): string | null =>
  changes.length
    ? changes
        .map(
          ({ change, key }) =>
            `${battleStatLabels[key]} ${change > 0 ? "+" : "−"}${Math.abs(change)}`,
        )
        .join(", ")
    : null;

/* Moves a battle mechanic turns into others, each saying where it came from. */
export const getBattleMoves = (moves: MemberBattleMove[]): MoveRowMove[] =>
  moves.map((move, index) => ({
    category: null,
    detail: `From ${move.fromMoveName}`,
    effect: null,
    name: move.move.name,
    position: index + 1,
    type: move.move.type,
  }));
