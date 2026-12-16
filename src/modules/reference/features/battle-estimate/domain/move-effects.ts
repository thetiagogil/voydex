import moveEffectsByGeneration from "../data/move-effects.json";

/*
 * What a move does beyond its damage, by generation, from the games' own
 * move data kept in `data/move-effects.json`: its added effects and
 * their chances, draining, recoil, healing, critical-hit rate, charging and
 * recharging. Only what the battle estimate plays is kept.
 */

export type BattleStat =
  "accuracy" | "atk" | "def" | "evasion" | "spa" | "spd" | "spe";

export type StatBoosts = Partial<Record<BattleStat, number>>;

export type StatusSlug = "brn" | "frz" | "par" | "psn" | "slp" | "tox";

/* An added effect: a chance to burn, flinch, lower a stat, or raise the user's own. */
export type MoveSecondary = {
  boosts?: StatBoosts;
  /* Out of 100. */
  chance: number;
  /* Its boosts are the user's own (Flame Charge, Ancient Power). */
  self?: boolean;
  status?: StatusSlug;
  volatile?: "confusion" | "flinch";
};

export type MoveEffect = {
  alwaysCrit?: boolean;
  /* A status move's stat changes: its target's, or the user's own with `boostsSelf`. */
  boosts?: StatBoosts;
  boostsSelf?: boolean;
  /* It charges on the first turn and strikes on the second (Solar Beam). */
  charge?: boolean;
  /* A status move that confuses (Confuse Ray). */
  confuse?: boolean;
  /* Extra critical-hit stages (Slash: 1). */
  crit?: number;
  /* Share of the damage dealt the user gets back (Giga Drain: 0.5). */
  drain?: number;
  /* Share of its full HP the user gets back (Recover: 0.5). */
  heal?: number;
  /* Share of its full HP the user pays to use it (Legends: Arceus's Self-Destruct: 0.8). */
  hpCost?: number;
  /* How many times it hits: [2, 5] for Fury Attack, [2, 2] for Double Kick. */
  multihit?: [number, number];
  /* It knocks out in one hit if it lands (Fissure). */
  ohko?: boolean;
  /* It shields the user this turn (Protect). */
  protect?: boolean;
  /* The user must rest on the next turn (Hyper Beam). */
  recharge?: boolean;
  /* Share of the damage dealt the user takes back (Double-Edge: 1/3). */
  recoil?: number;
  /* Rest: full HP and two turns asleep. */
  rest?: boolean;
  secondaries?: MoveSecondary[];
  /* The user's own stat changes after it hits (Close Combat, Overheat). */
  selfBoosts?: StatBoosts;
  /* The user faints (Explosion). */
  selfDestruct?: boolean;
  /* It flies, digs or vanishes on the first turn, out of reach (Fly, Dig). */
  semiInvulnerable?: boolean;
  /* A status move's condition (Thunder Wave: "par"). */
  status?: StatusSlug;
  /*
   * How many turns its status condition and stat changes last, in a game
   * where they wear off (Legends: Arceus); for good without it.
   */
  turns?: number;
  /* It makes the target drowsy, to fall asleep at the end of the next turn. */
  yawn?: boolean;
};

/* Each move, by its id ("gigadrain"), as [first generation, its effect] in order. */
const effects = moveEffectsByGeneration as unknown as Record<
  string,
  [number, MoveEffect][]
>;

const noEffect: MoveEffect = {};

/* "giga-drain" or "Giga Drain" to "gigadrain", as the move data keys it. */
export const toMoveId = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, "");

const effectByKey = new Map<string, MoveEffect>();

/* What a move does in a generation beyond its damage; nothing for a move it doesn't know. */
export const getMoveEffect = (
  slug: string | null,
  generation: number,
): MoveEffect => {
  if (!slug) {
    return noEffect;
  }

  const key = `${slug}@${generation}`;
  const kept = effectByKey.get(key);

  if (kept) {
    return kept;
  }

  let found = noEffect;

  for (const [from, effect] of effects[toMoveId(slug)] ?? []) {
    if (from <= generation) {
      found = effect;
    }
  }

  effectByKey.set(key, found);

  return found;
};
