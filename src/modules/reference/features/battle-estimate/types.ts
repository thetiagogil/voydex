import type { GameBattleStyle } from "@/modules/reference/features/games/domain/game-mechanics";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { BaseStats } from "@/modules/reference/features/pokemon/domain/battle-math";

/*
 * The battle estimate: two Pokémon fight one on one, as the game they're in
 * plays it, many times over, and the share of fights each side wins is its
 * win chance. Everything here is locked to one game: its rules, its move
 * numbers and what it has (abilities, held items, natures).
 */

/* Which rule set a game battles by. */
export type BattleRuleSet = GameBattleStyle;

/* The game a battle is in, and what it has. */
export type BattleGame = {
  /* 1 to 9. */
  generation: number;
  hasAbilities: boolean;
  hasHeldItems: boolean;
  hasNatures: boolean;
  ruleSet: BattleRuleSet;
};

export type BattleCategory = "physical" | "special" | "status";

/* A move's styles, in a game that has them (Legends: Arceus). */
export type MoveStyleSlug = "agile" | "standard" | "strong";

/* One move's numbers in one style. */
export type BattleMoveStyle = {
  /* Out of 100; null for a move that never misses. */
  accuracy: number | null;
  /* Extra critical-hit stages. */
  critStage: number;
  /* HP the user gets from the damage it deals, as a share: drain above 0, recoil below. */
  damageHpShare: number | null;
  /* The added effect's chance out of 100; null when there's none or it always happens. */
  effectChance: number | null;
  /* How many turns its status condition or stat change lasts; null for none. */
  effectTurns: number | null;
  /* HP the user gets as a share of its full HP: healing above 0, a cost below. */
  maxHpShare: number | null;
  power: number | null;
  /* What it adds to the target's wait for its next turn. */
  targetWait: number;
  /* What it adds to the user's wait for its next turn; below 0 brings it sooner. */
  userWait: number;
};

export type BattleMoveStyles = Partial<Record<MoveStyleSlug, BattleMoveStyle>>;

/* A move's timing, in a game whose battles play out in real time (Legends: Z-A). */
export type BattleMoveTiming = {
  /* Its base cooldown in seconds, before the user's Speed shortens it. */
  cooldown: number;
  /* Seconds its timed effect (a stat change) lasts; null for none. */
  effectSeconds: number | null;
  /* Seconds it takes to play out once it takes effect. */
  execution: number;
  hits: number;
  /* Seconds the user winds up before it takes effect. */
  windUp: number;
};

/* One move as this game has it. */
export type BattleMove = {
  /* Out of 100; null for a move that never misses. */
  accuracy: number | null;
  category: BattleCategory;
  name: string;
  /* Null when it varies (Low Kick) or isn't known. */
  power: number | null;
  priority: number;
  /* Null for a move read from a type alone, when the real moves aren't known. */
  slug: string | null;
  /* Its numbers in each style, in a game with move styles; absent elsewhere. */
  styles?: BattleMoveStyles;
  /* Its timing, in a game whose battles play out in real time; absent elsewhere. */
  timing?: BattleMoveTiming;
  /* The type it hits with (Tera Blast's Tera Type, Judgment's plate already applied). */
  typeSlug: PokemonTypeSlug;
  /* The Z-Move its held Z-Crystal turns it into, by name; null for none. */
  zMoveName: string | null;
};

/* A number for each stat, by the damage calculator's short names. */
export type BattleStatSpread = Record<
  "atk" | "def" | "hp" | "spa" | "spd" | "spe",
  number
>;

/*
 * A boss in a game with boss battles (Legends: Z-A's rogue Megas): how many
 * times its plain stats it has, and the damage cuts it takes.
 */
export type BattleBoss = {
  /* It takes 0.3× from moves that aren't Plus Moves (the rogue Mega arena). */
  cutsNonPlusDamage: boolean;
  /* It takes a further 0.63× from moves that hit it for 4× or more. */
  cutsSuperEffectiveDamage: boolean;
  multipliers: BattleStatSpread;
};

/*
 * A move as a boss uses it: its own power and timing. Its cooldown is null
 * where the game leaves it to the boss's attack pattern.
 */
export type BattleBossMove = {
  cooldown: number | null;
  execution: number;
  hits: number;
  power: number;
  windUp: number;
};

/* One Pokémon as it enters a battle. */
export type BattlePokemon = {
  /*
   * The abilities it may have: one when it's known, two when the game picks
   * one of them (half the fights use each), none in a game without them.
   */
  abilities: string[];
  baseStats: BaseStats;
  /* Set for a boss, which is many times stronger than its plain self. */
  boss?: BattleBoss;
  /* It Dynamaxes for three turns as it comes out. */
  dynamaxes: boolean;
  /* Its EVs, for the stats someone set; none for the rest. */
  evs?: Partial<BattleStatSpread>;
  /* Its form, as a slug ("charizard-mega-x"), for its weight and gender. */
  formSlug: string;
  /* Its held item's name; null for none or in a game without them. */
  item: string | null;
  /* Its IVs, for the stats someone set; middling for the rest. */
  ivs?: Partial<BattleStatSpread>;
  /* For what the battle says: "Comet", "Slaking". */
  label: string;
  level: number;
  /* Damaging and status moves; never empty (moves from its types stand in). */
  moves: BattleMove[];
  /* Its nature's name; null for a neutral one or in a game without them. */
  nature: string | null;
  /*
   * The type it Terastallizes into as it comes out; "stellar" keeps its own
   * types. Null when it doesn't.
   */
  teraType: PokemonTypeSlug | "stellar" | null;
  types: PokemonTypeSlug[];
};

/* How a side picks its moves: an in-game trainer's way, or the player's. */
export type MovePicker = "basic-trainer" | "player" | "smart-trainer";

export type BattleSide = {
  picker: MovePicker;
  pokemon: BattlePokemon;
};
