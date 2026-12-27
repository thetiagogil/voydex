import type { TeamStripMember } from "@/modules/mainline/shared/components/team-strip";
import type { MetLocationValue } from "@/modules/mainline/shared/utils/met-place";
import type { MemberBattleForm } from "@/modules/reference/features/pokemon/data/battle-mechanics";

/*
 * A rule or tag by name, as pickers and Library cards list it. A picker's
 * chip can add a few words after the name (`detail`, such as Monotype's
 * type) and open the choice's options (`hasOptions`).
 */
/* A Play by name with its current team, as a list of Plays shows it. */
export type PlayTeam = {
  members: TeamStripMember[];
  playId: string;
  playName: string;
};

/* Plays with their teams, as a Server Action reads them for a dialog. */
export type PlayTeamsResult =
  | { plays: PlayTeam[]; status: "success" }
  | { message: string; status: "error" };

export type LibraryChoice = {
  description?: string | null;
  detail?: string | null;
  hasOptions?: boolean;
  id: string;
  /* Its options wait on a pick before it can be kept (Monotype's type). */
  needsOptions?: boolean;
  name: string;
};

/* The build choices the roster editor and the Team Planner read, as their pickers list them. */
export type BuildOption = { id: number; name: string };

/* A held item with the category the list groups it under, in the database's own order. */
export type BuildItemOption = BuildOption & {
  category: string;
  categoryOrder: number;
  /* What a held item does; balls have none. */
  effect: string | null;
  /* For its sprite. */
  slug: string;
};

export type BuildMoveOption = BuildOption & {
  /* Its figures as this game plays them (`getShownMoveFigures`). */
  accuracy?: number | null;
  power?: number | null;
  pp?: number | null;
  damageClass: string | null;
  /* What the move does, as of the generation. */
  effect: string | null;
  /* How it learns it here, for grouping the picker; null when unknown. */
  learn: MoveLearnMethod | null;
  slug: string;
  typeId: number | null;
  typeName: string | null;
  typeSlug: string | null;
};

/*
 * How a form learns a move in a version group, its first way by the methods'
 * own order: the group ("Level up", "TM"), the row's detail ("Lv. 12",
 * "TM 08") and the order within the group (level, then machine number).
 */
export type MoveLearnMethod = {
  detail: string;
  label: string;
  methodOrder: number;
  order: number;
};

/*
 * Every fact of a Pokémon its sheet can hold, as typed and picked: ids as
 * text, "" for an empty one. A Play keeps them all, a Plan some of them.
 */
export type PokemonFieldValues = {
  abilityId: string;
  ballItemId: string;
  gender: "female" | "genderless" | "male" | "unknown";
  hasGigantamaxFactor: boolean;
  heldItemId: string;
  isShiny: boolean;
  level: string;
  metLevel: string;
  metLocation: MetLocationValue;
  /* Always four slots; an empty slot is "". */
  moveIds: [string, string, string, string];
  natureId: string;
  nickname: string;
  notes: string;
  teraTypeId: string;
};

export type PokemonField = keyof PokemonFieldValues;

/* The Pokémon as it is out of battle, and how it looks in a form. */
export type BattleFormPokemon = {
  getFormImageUrl: (form: MemberBattleForm) => string | null;
  imageUrl: string | null;
  /* Whose pick it is: another Pokémon shows its own form again. */
  key: string;
  name: string;
  typeSlugs: readonly (string | null | undefined)[];
};
