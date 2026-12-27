import type { ZMoveSourceReference } from "@/modules/reference/features/pokemon/data/battle-mechanics";
import type {
  BattleBoss,
  BattleBossMove,
  BattleMoveStyles,
  BattleMoveTiming,
  BattleStatSpread,
  MovePicker,
} from "@/modules/reference/features/battle-estimate/types";
import type { BaseStats } from "@/modules/reference/features/pokemon/domain/battle-math";
import type { PokemonTypeSlug } from "@/modules/reference/features/pokemon/domain/type-slugs";
import type {
  PlannerContext,
  PlannerVersionGroupOption,
} from "@/modules/mainline/public-simulator-sources";

/* How many Pokémon a side holds. */
export const simulatorSideSize = 6;

export type SimulatorSideKey = "theirs" | "yours";

/* Its IVs or EVs, for the stats someone set. */
export type SimulatorSpread = Partial<BattleStatSpread>;

/*
 * One Pokémon of a side. A null (or a stat left out) isn't known, so the
 * battle assumes a value for it and the page says which.
 */
export type SimulatorPokemon = {
  abilityId: number | null;
  evs: SimulatorSpread;
  formId: number;
  heldItemId: number | null;
  ivs: SimulatorSpread;
  level: number | null;
  /* Its four move slots, in order; null for an empty one. */
  moveIds: (number | null)[];
  natureId: number | null;
  nickname: string | null;
  /*
   * Set for a Pokémon from one of the game's own battles: its row there,
   * how its trainer picks moves, and whether it Dynamaxes.
   */
  opponent: {
    dynamaxes: boolean;
    memberId: number;
    picker: MovePicker;
  } | null;
  speciesId: number;
  teraTypeId: number | null;
};

export type SimulatorSide = {
  /* Whose team it is ("Brock", "Kanto run"); null once it's a mix. */
  name: string | null;
  pokemon: SimulatorPokemon[];
};

export type SimulatorSides = Record<SimulatorSideKey, SimulatorSide>;

/* A setup as it is kept in this browser. */
export type SimulatorSetup = {
  sides: SimulatorSides;
  /* The version it is locked to, by its game's slug. */
  versionGameSlug: string;
};

export type SavedSimulatorSetup = SimulatorSetup & {
  id: string;
  name: string;
  /* When it was saved, as an ISO date. */
  savedAt: string;
};

/* A form as the setup's game has it. */
export type SimulatorForm = {
  /* The abilities the game picks between, its hidden one left out. */
  abilityIds: number[];
  baseStats: BaseStats | null;
  imageUrl: string | null;
  name: string;
  slug: string;
  speciesName: string;
  types: { name: string; slug: PokemonTypeSlug }[];
};

export type SimulatorMove = {
  accuracy: number | null;
  damageClass: string | null;
  id: number;
  name: string;
  power: number | null;
  priority: number;
  slug: string;
  typeId: number | null;
};

/*
 * What the battle needs to know about everything in a setup, read from the
 * device for the setup's game.
 */
export type SimulatorFacts = {
  abilityNameById: ReadonlyMap<number, string>;
  bossByMemberId: ReadonlyMap<number, BattleBoss>;
  bossMovesBySlug: ReadonlyMap<string, BattleBossMove>;
  formById: ReadonlyMap<number, SimulatorForm>;
  itemNameById: ReadonlyMap<number, string>;
  moveById: ReadonlyMap<number, SimulatorMove>;
  moveStylesBySlug: ReadonlyMap<string, BattleMoveStyles>;
  moveTimingsBySlug: ReadonlyMap<string, BattleMoveTiming>;
  natureNameById: ReadonlyMap<number, string>;
  /* A Tera Type's own type; Stellar has none. */
  teraTypeSlugById: ReadonlyMap<number, PokemonTypeSlug | "stellar">;
  typeSlugById: ReadonlyMap<number, PokemonTypeSlug>;
  /* The held items that are Z-Crystals, and the Z-Moves each makes. */
  zCrystalIds: ReadonlySet<number>;
  zSources: ZMoveSourceReference[];
};

/* A Pokémon a team offers, with what its picture needs. */
export type SimulatorSourcePokemon = {
  imageUrl: string | null;
  name: string;
  pokemon: SimulatorPokemon;
};

/* What an opponent's picture needs. */
export type SimulatorOpponentFace = {
  /* False for a Pokémon you meet alone, whose own art is the picture. */
  isTrainer: boolean;
  portraitUrl: string | null;
  /* The type they are known for. */
  typeSlug: PokemonTypeSlug | null;
};

/* A team you can put on a side: a Play's, a Plan's or an opponent's. */
export type SimulatorSourceTeam = {
  /*
   * Where a battle has more than one team (one for each starter): the battle
   * they share a row by, and what sets this one apart, "You chose Charmander".
   */
  choice?: { battle: string; label: string };
  /* "Gym Leader, Boulder Badge", or how many Pokémon it has. */
  detail: string;
  /* An opponent's face; a Play and a Plan have none. */
  face?: SimulatorOpponentFace;
  key: string;
  members: SimulatorSourcePokemon[];
  name: string;
};

export type SimulatorSources = {
  opponents: SimulatorSourceTeam[];
  plans: SimulatorSourceTeam[];
  plays: SimulatorSourceTeam[];
  /* The types of every Pokémon on these teams, as the setup's game has them. */
  typeSlugsByForm: ReadonlyMap<number, PokemonTypeSlug[]>;
};

export type SimulatorPageData = {
  context: PlannerContext;
  facts: SimulatorFacts;
  sides: SimulatorSides;
  sources: SimulatorSources;
  trainerId: string;
  /* The version it is locked to. */
  versionGameSlug: string;
  versionGroups: PlannerVersionGroupOption[];
};
