import type {
  MainlinePlayMilestone,
  MainlinePlayTeamRows,
} from "@/modules/mainline/features/plays/hub/types";
import type {
  MainlinePlayLevelCap,
  MainlinePlayTeamMember,
} from "@/modules/mainline/features/plays/shared/types";
import type { PlayTeamSnapshotMember } from "@/modules/mainline/features/plays/shared/data/play-team-snapshot";
import { getMilestoneBadgeTypeId } from "@/modules/mainline/features/plays/shared/data/play-stamps";
import { buildMainlinePlayTeamPreview } from "@/modules/mainline/features/plays/hub/data/team-member-mappers";
import type { MainlinePlaySummary } from "@/modules/mainline/features/plays/shared/types";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";
import { getTrainerPortraitUrl } from "@/modules/reference/features/trainers/data/trainer-portraits";
import {
  gameMechanics,
  resolveGameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import { getMoveFactSupport } from "@/modules/reference/features/moves/domain/move-facts";
import {
  battleFormMechanicLabels,
  battleFormMechanics,
  hasBattleFormMechanic,
  type BattleFormMechanic,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";
import { isTypeEffectiveMove } from "@/modules/reference/features/moves/domain/move-hit-types";
import {
  toDamageClass,
  type BaseStats,
} from "@/modules/reference/features/pokemon/domain/battle-math";
import type { LegendaryRarity } from "@/modules/reference/features/pokemon/types";
import type { BattleEstimator } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import { toBattleGame } from "@/modules/reference/features/battle-estimate/domain/battle-game";
import type {
  BattleBoss,
  BattleBossMove,
  BattleGame,
  BattleMoveStyles,
  BattleMoveTiming,
} from "@/modules/reference/features/battle-estimate/types";
import { getDefensiveTypeMultiplier } from "@/modules/reference/features/pokemon/domain/type-effectiveness";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { Generation, Type } from "@/modules/reference/types";
import type { Json } from "@/shared/types/database.types";
import { runSteps, runStepsPaced, type Steps } from "@/shared/utils/steps";

import {
  formatLevelRange,
  getLevelRange,
  readStoryBattle,
  type StoryBattleReading,
  type StoryMemberReading,
  type StoryOpponentKind,
  type StoryOpponentMechanic,
  type StoryOpponentMechanicKind,
  type StoryOpponentPokemon,
} from "./story-battle-reading";
import {
  createStoryEstimate,
  getTheirPicker,
  type StoryEstimate,
} from "./story-battle-estimate";

export type StoryMatchupMilestone = Pick<
  MainlinePlayMilestone,
  | "badge_refs"
  | "category_id"
  | "category_name"
  | "completed_at"
  | "description"
  | "is_completed"
  | "is_required_for_completion"
  | "milestone_id"
  | "milestone_name"
  | "opponent_refs"
  | "sort_order"
>;

/* One of their Pokémon's moves, as the Play's version group has it. */
export type StoryOpponentMoveRow = {
  /* Out of 100; null for a move that never misses or without details. */
  accuracy: number | null;
  /* "physical", "special" or "status"; null when Voydex has no details for the generation. */
  damageClass: string | null;
  id: number;
  name: string;
  /* Null when it varies or Voydex has no details. */
  power: number | null;
  /* Which goes first: Quick Attack +1, Counter -5; 0 without details. */
  priority: number;
  slug: string;
  typeId: number | null;
  /* The Z-Move its held Z-Crystal turns it into; null when it turns into none. */
  zMoveName: string | null;
};

/*
 * One Pokémon on an opponent's team in one Story battle. A team that depends
 * on a Play's choice (usually the starter) has one set of rows per choice.
 */
export type StoryOpponentPartyRow = {
  /*
   * The abilities its form can have in the game, by name: the one it has, or
   * the two the game picks between. Empty in a game without abilities.
   */
  abilities: string[];
  /*
   * Set when the Pokémon isn't the opponent's but an ally's, fighting beside
   * you against the opponent in this battle (a Multi Battle partner).
   */
  ally: { id: number; name: string } | null;
  /* Its form's base stats in the Play's generation; null without them. */
  baseStats: BaseStats | null;
  /* Set for a boss (a Legends: Z-A rogue Mega): how much stronger it is than its plain self. */
  boss: BattleBoss | null;
  /* The mechanic its stored form needs (a Mega, a Gigantamax form); null for any other form. */
  battleFormMechanic: BattleFormMechanic | null;
  /* The Play's choice this team follows ("10001/bulbasaur"); null when it follows none. */
  choiceKey: string | null;
  /* That choice's name ("Bulbasaur"); null when the team follows none. */
  choiceLabel: string | null;
  /* It Dynamaxes in this battle. */
  dynamaxes: boolean;
  formSlug: string;
  /* Set when the team is one game's of its version group. */
  gameId: number | null;
  heldItem: {
    /* What it does, for its tip; null where Voydex has no words for it. */
    effect: string | null;
    isZCrystal: boolean;
    name: string;
    slug: string;
  } | null;
  /* Set when the species is Legendary or Mythical. */
  legendary: LegendaryRarity | null;
  level: number;
  /* Its moves in slot order; empty when Voydex doesn't have them. */
  moves: StoryOpponentMoveRow[];
  /* The Story battle this team is for. */
  battleId: number;
  name: string;
  primaryTypeId: number | null;
  secondaryTypeId: number | null;
  slot: number;
  /* Its species' name ("Gourgeist"), where `name` is its form's ("Gourgeist (Small)"). */
  speciesName: string;
  /* The Tera Type it Terastallizes into; `typeId` is null for Stellar. */
  teraType: { name: string; typeId: number | null } | null;
  /*
   * A team for something Voydex doesn't record, such as how an earlier battle
   * went or which rival you have. A team can follow a choice as well (#313):
   * the recorded choice narrows the teams, and this is what is left to pick.
   */
  variantKey: string | null;
  /* The variant's name, or the choice's ("Bulbasaur") for a team that only follows a choice. */
  variantLabel: string | null;
};

/* A choice still open, in words: "a choice {which}", "and {that}"; `moves` names yours. */
type OpenChoiceWords = {
  moves: "moves" | "recorded moves";
  pick: string;
  that: string;
  which: string;
};

const openChoiceWords = {
  plan: {
    moves: "moves",
    pick: "Pick what you'd choose",
    that: "your Plan leaves that choice open",
    which: "your Plan leaves open",
  },
  play: {
    moves: "recorded moves",
    pick: "Pick what you chose",
    that: "this Play hasn't recorded that choice",
    which: "this Play hasn't recorded",
  },
} as const satisfies Record<string, OpenChoiceWords>;

/* The key a Play's recorded choice and a team that follows it share. */
export const getStoryChoiceKey = (milestoneId: number, optionSlug: string) =>
  `${milestoneId}/${optionSlug}`;

/* The choice milestone a choice key belongs to ("10001/bulbasaur" -> "10001"). */
const getChoiceMilestoneKey = (choiceKey: string) =>
  choiceKey.slice(0, choiceKey.indexOf("/"));

/* What the reader hands the model. */
export type StoryMatchupsRows = {
  /* The boss versions of moves, by slug, where the game has boss battles. */
  bossMovesBySlug: ReadonlyMap<string, BattleBossMove>;
  /* The choices the Play has recorded, such as its starter, by `getStoryChoiceKey`. */
  chosenChoiceKeys: ReadonlySet<string>;
  /* Each move's numbers in every style, by its slug, where the game has move styles. */
  moveStylesBySlug: ReadonlyMap<string, BattleMoveStyles>;
  /* Each move's timing, by its slug, where the game's battles play out in real time. */
  moveTimingsBySlug: ReadonlyMap<string, BattleMoveTiming>;
  opponentGameIdById: ReadonlyMap<number, number | null>;
  orderedMilestones: StoryMatchupMilestone[];
  partyRows: StoryOpponentPartyRow[];
  snapshotsByMilestoneId: ReadonlyMap<number, PlayTeamSnapshotMember[]>;
};

/* One of your active Pokémon against a battle still ahead. */
export type StoryMatchupMember = Pick<
  StoryMemberReading,
  "bestHit" | "duels" | "lands" | "role" | "takes"
> & {
  member: MainlinePlayTeamMember;
  /*
   * Their types that hit this Pokémon super effectively: their team's when
   * Voydex has it, else the opponent's specialty.
   */
  weakTo: Type[];
};

/* Who you face, when Voydex has their team. */
export type StoryMatchupParty = {
  /* Said when the team depends on a choice the Play hasn't recorded. */
  note: string | null;
  pokemon: StoryOpponentPokemon[];
};

/* Someone fighting beside you in the battle, with their team. */
export type StoryMatchupAlly = StoryMatchupParty & { name: string };

/*
 * A legendary encounter: the Story's boss battle where the opponent is one
 * Legendary or Mythical Pokémon, not a trainer's team.
 */
const getLegendaryRarity = (
  role: string,
  pokemon: StoryOpponentPokemon[] | undefined,
): LegendaryRarity | null =>
  role === "boss" && pokemon?.length === 1 ? pokemon[0].legendary : null;

/* The opponents that are Pokémon themselves, whatever their team. */
const pokemonOpponentRoles = new Set(["noble", "titan", "totem"]);

/*
 * Whether you battle a person: not a legendary, a titan, a totem or a noble,
 * and not a lone Pokémon the opponent is named after (Rogue Mega Absol,
 * Bloodmoon Ursaluna).
 */
export const isTrainerOpponent = (
  role: string,
  name: string,
  /* `legendary` is null for a Pokémon that isn't one. */
  pokemon: readonly { legendary: unknown; name: string }[] | undefined,
) => {
  if (pokemonOpponentRoles.has(role)) return false;

  const lone = pokemon?.length === 1 ? pokemon[0] : null;

  return !(
    lone &&
    (lone.legendary !== null ||
      name.includes(lone.name.split(" ").at(-1) ?? lone.name))
  );
};

/*
 * Who hands out a story point's badge: the Gym Leader, or in Alola the trial
 * captain, kahuna or totem. A rival on the same story point doesn't.
 */
const badgeHolderRoles = new Set([
  "gym-leader",
  "kahuna",
  "totem",
  "trial-captain",
]);

/*
 * One team the opponent could bring while the choice it follows isn't
 * recorded (Blue's for each starter), read as its own battle: the report
 * switches between them, and the battle's row shows the range of verdicts.
 */
export type StoryMatchupBattleVersion = Pick<
  StoryMatchupBattle,
  "allies" | "members" | "party" | "partyLevels" | "reading"
> & {
  key: string;
  /* The choice's name ("Bulbasaur") or the variant's. */
  label: string;
};

export type StoryMatchupBattle = {
  /* Who fights beside you, in Voydex's order; empty when you fight alone. */
  allies: StoryMatchupAlly[];
  /*
   * A gym's badge type (or an Alola trial's Z-Crystal type), so a battle won
   * wears its badge.
   */
  badgeType: PokemonTypeSlug | null;
  chapter: string;
  completedAt: string | null;
  /* The Story battle's own id. */
  battleId: number;
  /* The story point and battle ("10005/1002"): a story point can hold several battles. */
  id: string;
  /* "Gym Leader", "Champion" and so on; "Legendary" or "Mythical" for those encounters. */
  kind: string;
  members: StoryMatchupMember[];
  /* The story point the battle belongs to. */
  milestoneId: number;
  milestoneName: string;
  /* The opponent's name. */
  name: string;
  /* A legendary is met as one Pokémon, so it reads as "it" and not "them". */
  opponentKind: StoryOpponentKind;
  /* Not needed to finish the Story, such as a roaming legendary you may skip. */
  isOptional: boolean;
  /* A person you battle; false for a Pokémon you meet alone (a legendary, a titan, a rogue Mega). */
  isTrainer: boolean;
  /* Their team, or null where Voydex doesn't have it. */
  party: StoryMatchupParty | null;
  /* Where a battle on the way is fought (Route 22); null for the milestone's own battle. */
  placeId: number | null;
  /* Their team's levels ("Lv. 19–20"), for the battle's row. */
  partyLevels: string | null;
  /* The trainer's portrait; null for a Pokémon or a trainer Voydex has none of. */
  portraitUrl: string | null;
  /* What you battle with; anything but your own team gets no reading. */
  playerSide: StoryPlayerSide;
  /* The reading of a battle ahead against their team; null once won, without their team, or when you don't battle with your team. */
  reading: Omit<StoryBattleReading, "members"> | null;
  /* The types the opponent specialises in. */
  specialtyTypes: Type[];
  state: "ahead" | "next" | "won";
  /* How many of your Pokémon you may bring; null for your whole team. */
  teamSizeLimit: number | null;
  /* "Your team then": the team saved when the battle was recorded. */
  teamThen: PlayTeamSnapshotMember[];
  /*
   * Every team they could bring, while the choice that picks it isn't
   * recorded; empty when Voydex knows the one. The battle's own fields read
   * the first.
   */
  versions: StoryMatchupBattleVersion[];
  /* Says what the versions depend on; null without versions. */
  versionsNote: string | null;
  where: string | null;
};

/*
 * A chapter's battles won, of the battles that count; an optional legendary
 * is a catch you may skip, so it has its own tally.
 */
export type StoryMatchupChapter = {
  battleCount: number;
  battles: StoryMatchupBattle[];
  key: string;
  name: string;
  optionalCount: number;
  optionalDoneCount: number;
  wonCount: number;
};

export type StoryMatchupsModel = {
  /* Battles that count: an optional legendary encounter doesn't. */
  battleCount: number;
  chapters: StoryMatchupChapter[];
  /* The battle the report opens on: the next one, else the last. */
  defaultBattleId: string | null;
  wonCount: number;
};

/* An optional legendary is met, caught or not, never won: it isn't a battle to win. */
const isOptionalLegendary = (battle: StoryMatchupBattle) =>
  battle.opponentKind === "legendary" && battle.isOptional;

/*
 * The battles Story matchups reads: v3's Gym Leaders and Champion, and every
 * other fight the Story names (rivals, bosses, Legends' nobles, titans).
 */
export const battleKinds: Record<string, string> = {
  boss: "Boss",
  champion: "Champion",
  "elite-four": "Elite Four",
  "gym-leader": "Gym Leader",
  kahuna: "Kahuna",
  noble: "Noble",
  rival: "Rival",
  "team-star-boss": "Team Star boss",
  titan: "Titan",
  /* A trial with no captain, such as Vast Poni Canyon's. */
  totem: "Totem",
  "trial-captain": "Trial captain",
  /* Legends: Z-A's promotion matches and Jacinthe's tournament. */
  "za-royale": "Z-A Royale",
};

/*
 * What you battle with: your own team, or (where nothing reads your team) a
 * Pokémon lent for the fight, one of yours alone, or a frenzy that is mostly
 * dodging and balms.
 */
export type StoryPlayerSide =
  "lent-pokemon" | "not-a-battle" | "one-own-pokemon" | "own-team";

const playerSides = new Set<StoryPlayerSide>([
  "lent-pokemon",
  "not-a-battle",
  "one-own-pokemon",
  "own-team",
]);

const isPlayerSide = (value: unknown): value is StoryPlayerSide =>
  playerSides.has(value as StoryPlayerSide);

type OpponentRef = {
  /* The Story battle's own id. */
  battle_id: number;
  /* The place of a battle fought on the way; null at the milestone's own place. */
  location_id: number | null;
  opponent_id: number;
  name: string;
  /* Where the battle happens, when it isn't the story point's own event. */
  notes: string | null;
  opponent_role: string;
  player_side: StoryPlayerSide;
  primary_type_id: number | null;
  secondary_type_id: number | null;
  /* Their portrait's file on the assets site; null where there is none. */
  sprite_slug: string | null;
  /* How many of your Pokémon you may bring; null for your whole team. */
  team_size_limit: number | null;
};

const readOpponentRefs = (value: Json | null): OpponentRef[] =>
  Array.isArray(value)
    ? value.flatMap((ref): OpponentRef[] => {
        if (!ref || typeof ref !== "object" || Array.isArray(ref)) {
          return [];
        }

        return typeof ref.battle_id === "number" &&
          typeof ref.opponent_id === "number" &&
          typeof ref.name === "string" &&
          typeof ref.opponent_role === "string"
          ? [
              {
                battle_id: ref.battle_id,
                name: ref.name,
                location_id:
                  typeof ref.location_id === "number" ? ref.location_id : null,
                notes: typeof ref.notes === "string" ? ref.notes : null,
                opponent_id: ref.opponent_id,
                opponent_role: ref.opponent_role,
                player_side: isPlayerSide(ref.player_side)
                  ? ref.player_side
                  : "own-team",
                primary_type_id:
                  typeof ref.primary_type_id === "number"
                    ? ref.primary_type_id
                    : null,
                secondary_type_id:
                  typeof ref.secondary_type_id === "number"
                    ? ref.secondary_type_id
                    : null,
                sprite_slug:
                  typeof ref.sprite_slug === "string" ? ref.sprite_slug : null,
                team_size_limit:
                  typeof ref.team_size_limit === "number"
                    ? ref.team_size_limit
                    : null,
              },
            ]
          : [];
      })
    : [];

const getTypeSlugs = (types: (Type | null)[]) =>
  types.flatMap((type): PokemonTypeSlug[] =>
    type && isPokemonTypeSlug(type.slug) ? [type.slug] : [],
  );

const battleFormMechanicKinds: Record<
  BattleFormMechanic,
  StoryOpponentMechanicKind
> = {
  [battleFormMechanics.dynamax]: "gigantamax",
  [battleFormMechanics.megaEvolution]: "mega",
  [battleFormMechanics.primalReversion]: "primal",
  [battleFormMechanics.ultraBurst]: "ultra-burst",
};

/*
 * How one of their Pokémon powers up, where the Play's game has that
 * mechanic: it Terastallizes, battles in its Mega or Gigantamax form,
 * Dynamaxes, or holds a Z-Crystal.
 */
const getOpponentMechanic = (
  row: StoryOpponentPartyRow,
  mechanics: GameMechanicsProfile,
): StoryOpponentMechanic | null => {
  if (row.teraType && supportsGameMechanic(mechanics, gameMechanics.terastal)) {
    return { kind: "tera", label: `Tera ${row.teraType.name}` };
  }

  if (
    row.battleFormMechanic &&
    hasBattleFormMechanic(mechanics, row.battleFormMechanic)
  ) {
    return {
      kind: battleFormMechanicKinds[row.battleFormMechanic],
      label: battleFormMechanicLabels[row.battleFormMechanic],
    };
  }

  if (row.dynamaxes && supportsGameMechanic(mechanics, gameMechanics.dynamax)) {
    return { kind: "dynamax", label: "Dynamax" };
  }

  return row.heldItem?.isZCrystal &&
    supportsGameMechanic(mechanics, gameMechanics.zMoves)
    ? { kind: "z-move", label: "Z-Move" }
    : null;
};

/* The key one opponent's teams in one battle share. */
const getBattleOpponentKey = (battleId: number) => `battle-${battleId}`;

/* The key one side's teams in one battle share: the opponent's, or one ally's. */
const getSideKey = (battleOpponentKey: string, allyId: number | null) =>
  allyId === null ? battleOpponentKey : `${battleOpponentKey}/ally-${allyId}`;

/*
 * Each opponent's teams in each battle, and each ally's there, by the choice
 * each follows, in the order Voydex lists them, so the first is the one read
 * while the choice isn't recorded.
 */
const groupParties = (
  rows: StoryOpponentPartyRow[],
  typeOf: (id: number | null) => Type | null,
  mechanics: GameMechanicsProfile,
) => {
  const hasHeldItems = supportsGameMechanic(mechanics, gameMechanics.heldItems);
  const hasZMoves = supportsGameMechanic(mechanics, gameMechanics.zMoves);
  const hasAbilities = supportsGameMechanic(mechanics, gameMechanics.abilities);
  const showsAccuracy = getMoveFactSupport(
    mechanics.context.versionGroupId,
  ).accuracy;

  const partiesByBattleOpponent = new Map<
    string,
    Map<
      string,
      {
        choiceKey: string | null;
        choiceLabel: string | null;
        label: string | null;
        pokemon: StoryOpponentPokemon[];
        variantKey: string | null;
      }
    >
  >();
  /* Who fights beside you in each battle, in the order Voydex lists them. */
  const alliesByBattleOpponent = new Map<
    string,
    Map<number, { id: number; name: string }>
  >();

  for (const row of [...rows].sort((left, right) => left.slot - right.slot)) {
    const battleOpponentKey = getBattleOpponentKey(row.battleId);
    const sideKey = getSideKey(battleOpponentKey, row.ally?.id ?? null);

    if (row.ally) {
      const allies =
        alliesByBattleOpponent.get(battleOpponentKey) ??
        alliesByBattleOpponent
          .set(battleOpponentKey, new Map())
          .get(battleOpponentKey)!;

      allies.set(row.ally.id, row.ally);
    }

    const parties =
      partiesByBattleOpponent.get(sideKey) ??
      partiesByBattleOpponent.set(sideKey, new Map()).get(sideKey)!;
    const key = `${row.gameId ?? ""}:${row.choiceKey ?? ""}:${row.variantKey ?? ""}`;
    const party =
      parties.get(key) ??
      parties
        .set(key, {
          choiceKey: row.choiceKey,
          choiceLabel: row.choiceLabel,
          label: row.variantLabel,
          pokemon: [],
          variantKey: row.variantKey,
        })
        .get(key)!;

    const mechanic = getOpponentMechanic(row, mechanics);

    party.pokemon.push({
      abilities: hasAbilities ? row.abilities : [],
      baseStats: row.baseStats,
      boss: row.boss,
      formSlug: row.formSlug,
      heldItem:
        hasHeldItems && row.heldItem
          ? {
              effect: row.heldItem.effect,
              name: row.heldItem.name,
              slug: row.heldItem.slug,
            }
          : null,
      imageUrl: getPokemonFormImageUrl({ name: row.name, slug: row.formSlug }),
      key: `${sideKey}-${key}-${row.slot}`,
      legendary: row.legendary,
      level: row.level,
      mechanic,
      moves: row.moves.map((move) => ({
        accuracy: move.accuracy,
        damageClass: toDamageClass(move.damageClass),
        damaging: isTypeEffectiveMove(move),
        name: move.name,
        power: move.power,
        priority: move.priority,
        showsAccuracy,
        slug: move.slug,
        type: typeOf(move.typeId),
        zMoveName: hasZMoves ? move.zMoveName : null,
      })),
      name: row.name,
      cardName: row.battleFormMechanic ? row.name : row.speciesName,
      teraType:
        mechanic?.kind === "tera" ? typeOf(row.teraType?.typeId ?? null) : null,
      types: [typeOf(row.primaryTypeId), typeOf(row.secondaryTypeId)].filter(
        (type): type is Type => type !== null,
      ),
    });
  }

  return { alliesByBattleOpponent, partiesByBattleOpponent };
};

/*
 * An opponent's team in one battle, or an ally's there, picked by the Play's
 * recorded choice; an ally's team that depends on something Voydex doesn't
 * record follows the one the opponent's team was read by. Null when Voydex
 * doesn't have it, or "skip" when the battle (or the ally in it) only comes
 * after a choice the Play made differently (the roaming bird your starter
 * picks).
 */
const resolveParty = (
  sideKey: string,
  role: string,
  partiesByBattleOpponent: ReturnType<
    typeof groupParties
  >["partiesByBattleOpponent"],
  chosenChoiceKeys: ReadonlySet<string>,
  {
    allyName = null,
    openChoice = openChoiceWords.play,
    preferredVariantKey = null,
  }: {
    allyName?: string | null;
    openChoice?: OpenChoiceWords;
    preferredVariantKey?: string | null;
  } = {},
):
  | (StoryMatchupParty & {
      /* The choice the team read follows; null when it follows none. */
      choiceKey: string | null;
      /* The choice's name ("Glastrier") or the variant's. */
      label: string | null;
      variantKey: string | null;
    })
  | "skip"
  | null => {
  const parties = [...(partiesByBattleOpponent.get(sideKey)?.values() ?? [])];
  /*
   * The teams the Play's recorded choice leads to: one, or one for each way
   * something Voydex doesn't record can go (your starter, then which rival).
   */
  const chosenParties = parties.filter(
    (party) =>
      party.choiceKey !== null && chosenChoiceKeys.has(party.choiceKey),
  );
  const matched =
    chosenParties.length > 1
      ? chosenParties.find(
          (party) =>
            preferredVariantKey !== null &&
            party.variantKey === preferredVariantKey,
        )
      : (chosenParties[0] ??
        (preferredVariantKey === null
          ? undefined
          : parties.find(
              (party) =>
                party.choiceKey === null &&
                party.variantKey === preferredVariantKey,
            )));
  const recordedChoiceMilestones = new Set(
    [...chosenChoiceKeys].map(getChoiceMilestoneKey),
  );

  if (
    !matched &&
    chosenParties.length === 0 &&
    parties.length > 0 &&
    parties.every(
      (party) =>
        party.choiceKey !== null &&
        recordedChoiceMilestones.has(getChoiceMilestoneKey(party.choiceKey)),
    )
  ) {
    return "skip";
  }

  const chosen =
    matched ??
    (parties.length === 1 && parties[0].choiceKey === null ? parties[0] : null);
  /* Never fall back to a team a recorded choice has already ruled out. */
  const party =
    chosen ??
    chosenParties[0] ??
    parties.find(
      (candidate) =>
        candidate.choiceKey === null ||
        !recordedChoiceMilestones.has(
          getChoiceMilestoneKey(candidate.choiceKey),
        ),
    ) ??
    parties[0];

  if (!party) {
    return null;
  }

  const isLegendary =
    allyName === null && Boolean(getLegendaryRarity(role, party.pokemon));
  const teamWords = allyName
    ? `${allyName}'s team depends`
    : isLegendary
      ? "It depends"
      : "Their team depends";
  const onlyIf = allyName
    ? `${allyName} fights beside you`
    : isLegendary
      ? "You meet it"
      : "You face them";
  const note =
    chosen || !party.label
      ? null
      : !party.choiceKey || chosenParties.length > 1
        ? `${teamWords} on something Voydex doesn't record, so this reads one way it can go: ${party.label}.`
        : parties.length === 1
          ? `${onlyIf} only if you chose ${party.label}, and ${openChoice.that}.`
          : `${teamWords} on a choice ${openChoice.which}, so this reads the one for ${party.choiceLabel ?? party.label}.`;

  return {
    choiceKey: party.choiceKey,
    label: party.label,
    note,
    pokemon: party.pokemon,
    variantKey: party.variantKey,
  };
};

/*
 * The teams an opponent could bring in one battle while the choice (or the
 * thing Voydex doesn't record) that picks it is open: every team a recorded
 * choice hasn't ruled out, in Voydex's order. Fewer than two means the team
 * is known, or there is only one way it can go.
 */
const getOpenParties = (
  sideKey: string,
  partiesByBattleOpponent: ReturnType<
    typeof groupParties
  >["partiesByBattleOpponent"],
  chosenChoiceKeys: ReadonlySet<string>,
) => {
  const parties = [...(partiesByBattleOpponent.get(sideKey)?.values() ?? [])];
  const chosenParties = parties.filter(
    (party) =>
      party.choiceKey !== null && chosenChoiceKeys.has(party.choiceKey),
  );

  /* The choice is recorded: what is left open is a variant of it, if any. */
  if (chosenParties.length) {
    const variants = chosenParties.filter(
      (party) => party.variantKey !== null && party.label !== null,
    );

    return variants.length > 1 ? variants : [];
  }

  const recordedChoiceMilestones = new Set(
    [...chosenChoiceKeys].map(getChoiceMilestoneKey),
  );
  const open = parties.filter(
    (party) =>
      party.label !== null &&
      (party.choiceKey === null ||
        !recordedChoiceMilestones.has(getChoiceMilestoneKey(party.choiceKey))),
  );

  return open.length > 1 ? open : [];
};

/* "Glastrier or Spectrier"; "Articuno, Zapdos or Moltres". */
const joinEitherOr = (names: string[]) =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;

/*
 * A battle that only happens for one option of a choice the Play hasn't
 * recorded (Glastrier if you plant the Iceroot Carrot).
 */
type EitherOrBattle = {
  battle: StoryMatchupBattle;
  /* The choice it follows, and that choice's name. */
  onlyIf: { choiceKey: string; label: string } | null;
};

/*
 * Either-or battles of one open choice are one battle (#315): where a story
 * point has an opponent per option at the same place (Glastrier or Spectrier,
 * the bird your starter sets roaming), they fold into one row named after all
 * of them, with each as a team to pick in the report, as an opponent whose
 * team depends on the choice already reads. Once the choice is recorded only
 * the chosen opponent is left, so nothing folds.
 */
const foldEitherOrBattles = (
  entries: EitherOrBattle[],
  openChoice: OpenChoiceWords,
) => {
  const folded: StoryMatchupBattle[] = [];
  const groupKeyOf = ({ battle, onlyIf }: EitherOrBattle) =>
    onlyIf
      ? `${getChoiceMilestoneKey(onlyIf.choiceKey)}:${battle.placeId ?? ""}:${battle.kind}:${battle.playerSide}`
      : null;
  const done = new Set<EitherOrBattle>();

  for (const entry of entries) {
    if (done.has(entry)) {
      continue;
    }

    const groupKey = groupKeyOf(entry);
    const group =
      groupKey === null
        ? [entry]
        : entries.filter((other) => groupKeyOf(other) === groupKey);

    if (group.length < 2) {
      folded.push(entry.battle);
      continue;
    }

    for (const other of group) {
      done.add(other);
    }

    const [{ battle: first }] = group;

    folded.push({
      ...first,
      name: joinEitherOr(group.map(({ battle }) => battle.name)),
      party: first.party && { ...first.party, note: null },
      versions:
        first.state === "won"
          ? []
          : group.map(
              ({ battle, onlyIf }, index): StoryMatchupBattleVersion => ({
                allies: battle.allies,
                key: `${index}:${onlyIf?.choiceKey ?? ""}:`,
                label: onlyIf?.label ?? battle.name,
                members: battle.members,
                party: battle.party && { ...battle.party, note: null },
                partyLevels: battle.partyLevels,
                reading: battle.reading,
              }),
            ),
      versionsNote:
        first.state === "won"
          ? null
          : `It depends on a choice ${openChoice.which}. ${openChoice.pick} to see who you'd face.`,
      /* Each option's own note ("for the Iceroot Carrot") would be wrong for the others. */
      where: group.every(({ battle }) => battle.where === first.where)
        ? first.where
        : null,
    });
  }

  return folded;
};

/* The battle a team is asked for: where it is and who you face there. */
export type StoryTeamBattle = {
  battleId: number;
  milestoneId: number;
  their: StoryOpponentPokemon[];
};

type StoryMatchupsInput = {
  chosenChoiceKeys: ReadonlySet<string>;
  /* A Plan's battles, read at their levels: a win that costs most of the team isn't Strong. */
  isPlan?: boolean;
  /* The battle estimate for the Play's game; null reads by levels and types alone. */
  estimate?: StoryEstimate | null;
  generationOrder: number;
  /* The Play's game: their mechanics and held items show only where it has them. */
  mechanics: GameMechanicsProfile;
  /*
   * Your team: the same one in every battle (a Play's active team), or the
   * one you'd have by each battle (a Plan's, as its Pokémon join and grow).
   */
  members:
    | MainlinePlayTeamMember[]
    | ((battle: StoryTeamBattle) => MainlinePlayTeamMember[]);
  /* How a choice nobody made yet is said: a Play records it, a Plan leaves it open. */
  openChoice?: OpenChoiceWords;
  /* In Story's order. */
  orderedMilestones: StoryMatchupMilestone[];
  opponentGameIdById: ReadonlyMap<number, number | null>;
  partyRows: StoryOpponentPartyRow[];
  playGameId: number | null;
  snapshotsByMilestoneId: ReadonlyMap<number, PlayTeamSnapshotMember[]>;
  types: Type[];
};

/*
 * Story matchups (v3 `matchups`): every battle the Story names (Gym
 * Leaders, Kahunas, the Elite Four, Champions, rivals and bosses), by
 * chapter in Story's order, each opponent of a story point its own battle. A battle won keeps its date, their team and the
 * team saved with it; a battle ahead is read against the active team and
 * their team in that battle, or, where Voydex doesn't have it, the
 * opponent's specialty type only. Each battle has its own team, so a rematch
 * reads the team you face then. An ally fighting beside you there counts
 * with your team in the verdict. Opponents for the Play's other version are
 * left out, as is a battle that only happens after a choice the Play made
 * differently.
 */
export const buildStoryMatchupsModel = (input: StoryMatchupsInput) =>
  runSteps(storyMatchupsSteps(input));

/* The same, a battle at a time: each battle the estimate plays out is a step. */
function* storyMatchupsSteps({
  chosenChoiceKeys,
  isPlan = false,
  estimate = null,
  generationOrder,
  mechanics,
  members: team,
  openChoice = openChoiceWords.play,
  orderedMilestones,
  partyRows,
  playGameId,
  opponentGameIdById,
  snapshotsByMilestoneId,
  types,
}: StoryMatchupsInput): Steps<StoryMatchupsModel> {
  const typeById = new Map(types.map((type) => [type.id, type]));
  const typeOf = (id: number | null) =>
    id === null ? null : (typeById.get(id) ?? null);
  const battles: StoryMatchupBattle[] = [];
  /* A team for the Play's other version is left out, as its leaders are. */
  const { alliesByBattleOpponent, partiesByBattleOpponent } = groupParties(
    partyRows.filter((row) => row.gameId === null || row.gameId === playGameId),
    typeOf,
    mechanics,
  );

  for (const milestone of orderedMilestones) {
    const milestoneId = milestone.milestone_id;

    if (milestoneId === null) {
      continue;
    }

    const opponents = readOpponentRefs(milestone.opponent_refs).filter(
      (ref) => {
        const gameId = opponentGameIdById.get(ref.opponent_id) ?? null;

        return (
          ref.opponent_role in battleKinds &&
          (gameId === null || gameId === playGameId)
        );
      },
    );
    const badgeSlug = typeOf(
      getMilestoneBadgeTypeId(milestone.badge_refs),
    )?.slug;
    const isWon = Boolean(milestone.is_completed);
    const milestoneBattles: EitherOrBattle[] = [];

    /* A story point can hold several battles, such as a rival before a Gym. */
    for (const ref of opponents) {
      const specialtyTypes = [
        typeOf(ref.primary_type_id),
        typeOf(ref.secondary_type_id),
      ].filter((type): type is Type => type !== null);
      const battleOpponentKey = getBattleOpponentKey(ref.battle_id);
      const resolved = resolveParty(
        battleOpponentKey,
        ref.opponent_role,
        partiesByBattleOpponent,
        chosenChoiceKeys,
        { openChoice },
      );

      if (resolved === "skip") {
        continue;
      }

      /* Who you face and how your team reads against them, for one of their teams. */
      const readSide = (
        side: ReturnType<typeof resolveParty>,
        choiceKeys: ReadonlySet<string>,
      ) => {
        const party =
          side && side !== "skip"
            ? { note: side.note, pokemon: side.pokemon }
            : null;
        const allies = [
          ...(alliesByBattleOpponent.get(battleOpponentKey)?.values() ?? []),
        ].flatMap((ally): StoryMatchupAlly[] => {
          const allyParty = resolveParty(
            getSideKey(battleOpponentKey, ally.id),
            ref.opponent_role,
            partiesByBattleOpponent,
            choiceKeys,
            {
              allyName: ally.name,
              openChoice,
              preferredVariantKey:
                side && side !== "skip" ? side.variantKey : null,
            },
          );

          return allyParty && allyParty !== "skip"
            ? [
                {
                  name: ally.name,
                  note: allyParty.note,
                  pokemon: allyParty.pokemon,
                },
              ]
            : [];
        });
        const members =
          typeof team === "function"
            ? team({
                battleId: ref.battle_id,
                milestoneId,
                their: party?.pokemon ?? [],
              })
            : team;
        const legendary = getLegendaryRarity(ref.opponent_role, party?.pokemon);
        const opponentKind: StoryOpponentKind = legendary
          ? "legendary"
          : "trainer";
        /*
         * A Pokémon you face alone in Legends: Z-A is a boss (a rogue Mega)
         * the estimate plays with its boss numbers, or a battle it has no
         * numbers for, read by levels and types.
         */
        const battleEstimate =
          estimate?.game.ruleSet === "legends-za" &&
          !isTrainerOpponent(ref.opponent_role, ref.name, party?.pokemon) &&
          !party?.pokemon.every((pokemon) => pokemon.boss)
            ? null
            : estimate;
        const reading =
          party && !isWon && ref.player_side === "own-team"
            ? readStoryBattle({
                allies: allies.flatMap((ally) => ally.pokemon),
                isPlan,
                estimate: battleEstimate,
                generationOrder,
                members,
                movesName: openChoice.moves,
                opponentKind,
                opponentName: ref.name,
                teamSizeLimit: ref.team_size_limit,
                their: party.pokemon,
                theirPicker: getTheirPicker(
                  ref.opponent_role,
                  Boolean(legendary),
                ),
                types,
              })
            : null;
        const partyRange = party
          ? getLevelRange(party.pokemon.map((pokemon) => pokemon.level))
          : null;

        return {
          allies,
          legendary,
          members: members.map((member, index): StoryMatchupMember => {
            const memberReading = reading?.members[index];

            if (memberReading) {
              return {
                bestHit: memberReading.bestHit,
                duels: memberReading.duels,
                lands: memberReading.lands,
                member,
                role: memberReading.role,
                takes: memberReading.takes,
                weakTo: memberReading.weakTo,
              };
            }

            const memberTypes = getTypeSlugs([
              member.primaryType,
              member.secondaryType,
            ]);

            return {
              bestHit: null,
              duels: [],
              lands: [],
              member,
              role: null,
              takes: [],
              weakTo: memberTypes.length
                ? specialtyTypes.filter(
                    (type) =>
                      isPokemonTypeSlug(type.slug) &&
                      getDefensiveTypeMultiplier(
                        type.slug,
                        memberTypes,
                        generationOrder,
                      ) >= 2,
                  )
                : [],
            };
          }),
          opponentKind,
          party,
          partyLevels: partyRange ? formatLevelRange(partyRange) : null,
          reading: reading
            ? {
                fight: reading.fight,
                lead: reading.lead,
                levels: reading.levels,
                missing: reading.missing,
                picked: reading.picked,
                realTime: reading.realTime,
                state: reading.state,
                summary: reading.summary,
                uncoveredTypes: reading.uncoveredTypes,
                weaknesses: reading.weaknesses,
              }
            : null,
        };
      };

      /*
       * While the choice that picks their team is open, each team they could
       * bring is read on its own, as if that choice were recorded.
       */
      const openParties = isWon
        ? []
        : getOpenParties(
            battleOpponentKey,
            partiesByBattleOpponent,
            chosenChoiceKeys,
          );
      const versions = openParties.map(
        (open, index): StoryMatchupBattleVersion => {
          const choiceKeys = open.choiceKey
            ? new Set([...chosenChoiceKeys, open.choiceKey])
            : chosenChoiceKeys;
          const side = readSide(
            resolveParty(
              battleOpponentKey,
              ref.opponent_role,
              partiesByBattleOpponent,
              choiceKeys,
              { openChoice, preferredVariantKey: open.variantKey },
            ),
            choiceKeys,
          );
          /* A team that follows an open choice and a variant names both. */
          const label =
            open.choiceKey !== null &&
            open.variantKey !== null &&
            open.choiceLabel !== null &&
            !chosenChoiceKeys.has(open.choiceKey)
              ? `${open.label}, you chose ${open.choiceLabel}`
              : open.label;

          return {
            allies: side.allies,
            key: `${index}:${open.choiceKey ?? ""}:${open.variantKey ?? ""}`,
            label: label ?? `Team ${index + 1}`,
            members: side.members,
            party: side.party && { ...side.party, note: null },
            partyLevels: side.partyLevels,
            reading: side.reading,
          };
        },
      );
      const read = readSide(resolved, chosenChoiceKeys);
      const { allies, legendary, opponentKind } = read;
      const party =
        versions.length && read.party
          ? { ...read.party, note: null }
          : read.party;
      const openChoiceKey = openParties[0]?.choiceKey ?? null;
      const versionsNote = versions.length
        ? openChoiceKey !== null && !chosenChoiceKeys.has(openChoiceKey)
          ? `It depends on a choice ${openChoice.which}. ${openChoice.pick} to see the team you'd face.`
          : "It depends on something Voydex doesn't record. Pick how it went to see the team you'd face."
        : null;

      /* Their one team follows a choice the Play hasn't recorded. */
      const onlyIf =
        resolved &&
        resolved.choiceKey !== null &&
        resolved.label !== null &&
        !chosenChoiceKeys.has(resolved.choiceKey) &&
        partiesByBattleOpponent.get(battleOpponentKey)?.size === 1
          ? { choiceKey: resolved.choiceKey, label: resolved.label }
          : null;

      milestoneBattles.push({
        battle: {
          allies,
          badgeType:
            badgeHolderRoles.has(ref.opponent_role ?? "") &&
            badgeSlug &&
            isPokemonTypeSlug(badgeSlug)
              ? badgeSlug
              : null,
          chapter: milestone.category_name ?? "Story",
          completedAt: milestone.completed_at,
          battleId: ref.battle_id,
          id: `${milestone.milestone_id}/${ref.battle_id}`,
          isOptional: !milestone.is_required_for_completion,
          isTrainer: isTrainerOpponent(
            ref.opponent_role,
            ref.name,
            party?.pokemon,
          ),
          kind: legendary ?? battleKinds[ref.opponent_role],
          members: read.members,
          milestoneId: milestone.milestone_id,
          milestoneName: milestone.milestone_name ?? "Battle",
          name: ref.name,
          opponentKind,
          party,
          partyLevels: read.partyLevels,
          portraitUrl: getTrainerPortraitUrl(ref.sprite_slug),
          playerSide: ref.player_side,
          reading: read.reading,
          placeId: ref.location_id,
          specialtyTypes,
          state: isWon ? "won" : "ahead",
          teamSizeLimit: ref.team_size_limit,
          teamThen: snapshotsByMilestoneId.get(milestone.milestone_id) ?? [],
          versions,
          versionsNote,
          where:
            ref.notes ??
            milestone.description ??
            milestone.category_name ??
            null,
        },
        onlyIf,
      });

      if (estimate && !isWon) {
        yield;
      }
    }

    battles.push(...foldEitherOrBattles(milestoneBattles, openChoice));
  }

  /* An optional legendary is a side catch, so the next objective is a real battle when one is left. */
  const nextBattle =
    battles.find(
      (battle) => battle.state !== "won" && !isOptionalLegendary(battle),
    ) ?? battles.find((battle) => battle.state !== "won");

  if (nextBattle) {
    nextBattle.state = "next";
  }

  const chapters: StoryMatchupChapter[] = [];

  for (const battle of battles) {
    const current = chapters.at(-1);

    if (current?.name === battle.chapter) {
      current.battles.push(battle);
    } else {
      chapters.push({
        battleCount: 0,
        battles: [battle],
        /* Doubles as an element id, so no spaces. */
        key: `${battle.chapter.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${chapters.length}`,
        name: battle.chapter,
        optionalCount: 0,
        optionalDoneCount: 0,
        wonCount: 0,
      });
    }
  }

  for (const chapter of chapters) {
    const optional = chapter.battles.filter(isOptionalLegendary);
    const counted = chapter.battles.filter(
      (battle) => !isOptionalLegendary(battle),
    );

    chapter.battleCount = counted.length;
    chapter.optionalCount = optional.length;
    chapter.optionalDoneCount = optional.filter(
      (battle) => battle.state === "won",
    ).length;
    chapter.wonCount = counted.filter(
      (battle) => battle.state === "won",
    ).length;
  }

  return {
    battleCount: chapters.reduce(
      (sum, chapter) => sum + chapter.battleCount,
      0,
    ),
    chapters,
    defaultBattleId: nextBattle?.id ?? battles.at(-1)?.id ?? null,
    wonCount: chapters.reduce((sum, chapter) => sum + chapter.wonCount, 0),
  };
}

/* The battles Level caps takes its cap from; Z-A's promotion matches stand in for gyms. */
const levelCapKinds = new Set([
  battleKinds["gym-leader"],
  battleKinds.kahuna,
  battleKinds["elite-four"],
  battleKinds.champion,
  battleKinds["za-royale"],
]);

/* The story point a battle counts toward ("10005/1002" -> "10005"). */
const getBattleMilestoneKey = (battleId: string) =>
  battleId.slice(0, battleId.indexOf("/"));

const toCapBattle = ({ kind, name }: StoryMatchupBattle) => ({
  isPromotionMatch: kind === battleKinds["za-royale"],
  kind,
  name,
});

const getPartyAce = (battle: StoryMatchupBattle) =>
  battle.party?.pokemon.length
    ? Math.max(...battle.party.pokemon.map((pokemon) => pokemon.level))
    : null;

/*
 * Level caps' cap: the highest level on the team of the first Gym Leader,
 * Kahuna, Elite Four member, Champion or Z-A promotion match still ahead in
 * Story, read as Story matchups reads that battle (its game's team, the one
 * the Play's choice picks). Where that story point holds several such
 * battles in a row, such as Jacinthe's tournament, the cap is the strongest
 * of them.
 */
export const getStoryLevelCap = (
  model: StoryMatchupsModel,
): MainlinePlayLevelCap => {
  const capBattles = model.chapters
    .flatMap((chapter) => chapter.battles)
    .filter(
      (candidate) =>
        candidate.state !== "won" && levelCapKinds.has(candidate.kind),
    );
  const first = capBattles[0];

  if (!first) {
    return { status: "no-battle" };
  }

  const milestoneKey = getBattleMilestoneKey(first.id);
  let capped: { battle: StoryMatchupBattle; level: number } | null = null;

  for (const battle of capBattles) {
    if (getBattleMilestoneKey(battle.id) !== milestoneKey) {
      break;
    }

    const level = getPartyAce(battle);

    if (level !== null && (!capped || level > capped.level)) {
      capped = { battle, level };
    }
  }

  return capped
    ? {
        battle: toCapBattle(capped.battle),
        level: capped.level,
        status: "capped",
      }
    : { battle: toCapBattle(first), status: "no-team" };
};

/* Level caps' cap from the Play's Story rows; no team of yours is read. */
export const buildStoryLevelCap = ({
  playGameId,
  rows,
}: {
  playGameId: number | null;
  rows: StoryMatchupsRows;
}) =>
  getStoryLevelCap(
    buildStoryMatchupsModel({
      ...rows,
      generationOrder: 0,
      /* Levels only: no mechanic is read. */
      mechanics: resolveGameMechanics({
        gameId: null,
        generationId: null,
        versionGroupId: null,
      }),
      members: [],
      playGameId,
      types: [],
    }),
  );

/*
 * A Play's Story battles read against its active team, as Story shows them
 * on each milestone: the team in slot order, the game's mechanics and its
 * type chart. Null without the game's type chart.
 */
export const buildPlayStoryMatchups = async ({
  createEstimator,
  generation,
  play,
  storyRows,
  teamRows,
}: {
  /*
   * Makes the battle estimate for the Play's game, loaded with Story alone;
   * without it, Story reads by levels and types.
   */
  createEstimator?: (game: BattleGame) => BattleEstimator;
  generation: Pick<Generation, "sort_order"> | null;
  play: Pick<
    MainlinePlaySummary,
    "game_id" | "generation_id" | "version_group_id"
  >;
  storyRows: StoryMatchupsRows;
  teamRows: MainlinePlayTeamRows;
}): Promise<StoryMatchupsModel | null> => {
  if (!generation) {
    return null;
  }

  const mechanics = resolveGameMechanics({
    gameId: play.game_id,
    generationId: play.generation_id,
    versionGroupId: play.version_group_id,
  });
  const game = toBattleGame(mechanics, generation.sort_order);

  /* Paced, so the page keeps answering while the estimate plays battles out. */
  return runStepsPaced(
    storyMatchupsSteps({
      ...storyRows,
      estimate: createEstimator
        ? createStoryEstimate(createEstimator(game), game, {
            bossMovesBySlug: storyRows.bossMovesBySlug,
            moveStylesBySlug: storyRows.moveStylesBySlug,
            moveTimingsBySlug: storyRows.moveTimingsBySlug,
          })
        : null,
      generationOrder: generation.sort_order,
      mechanics,
      members: buildMainlinePlayTeamPreview(teamRows),
      playGameId: play.game_id,
      types: teamRows.types,
    }),
  );
};

/*
 * A game's Story battles read for a team no Play has: the Team Planner's
 * check, which says who is on the team by each battle and how strong they
 * are. The choices the Plan settles count as made, the rest stay open.
 */
export const buildPlanStoryMatchups = ({
  chosenChoiceKeys,
  createEstimator,
  gameId,
  generationId,
  generationOrder,
  storyRows,
  team,
  types,
  versionGroupId,
}: {
  chosenChoiceKeys: ReadonlySet<string>;
  createEstimator: (game: BattleGame) => BattleEstimator;
  gameId: number;
  generationId: number;
  generationOrder: number;
  storyRows: StoryMatchupsRows;
  team: (battle: StoryTeamBattle) => MainlinePlayTeamMember[];
  types: Type[];
  versionGroupId: number;
}): Promise<StoryMatchupsModel> => {
  const mechanics = resolveGameMechanics({
    gameId,
    generationId,
    versionGroupId,
  });
  const game = toBattleGame(mechanics, generationOrder);

  return runStepsPaced(
    storyMatchupsSteps({
      ...storyRows,
      chosenChoiceKeys,
      isPlan: true,
      estimate: createStoryEstimate(createEstimator(game), game, storyRows),
      generationOrder,
      mechanics,
      members: team,
      openChoice: openChoiceWords.plan,
      playGameId: gameId,
      types,
    }),
  );
};

/* A milestone's own battles, for its sheet: those on the way show on their place. */
export const getOwnStoryBattles = (battles: readonly StoryMatchupBattle[]) =>
  battles.filter((battle) => battle.placeId === null);

/* The battles at each story point, in Story order, for its milestone's sheet. */
export const groupStoryBattlesByMilestone = (
  model: StoryMatchupsModel | null,
): ReadonlyMap<number, StoryMatchupBattle[]> => {
  const battles = new Map<number, StoryMatchupBattle[]>();

  for (const battle of model?.chapters.flatMap((chapter) => chapter.battles) ??
    []) {
    battles.set(battle.milestoneId, [
      ...(battles.get(battle.milestoneId) ?? []),
      battle,
    ]);
  }

  return battles;
};
