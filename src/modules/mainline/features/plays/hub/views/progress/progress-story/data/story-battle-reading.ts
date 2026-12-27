import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import { getMoveHitTypeSlug } from "@/modules/reference/features/moves/domain/move-hit-types";
import {
  getDuel,
  getTypeDamageClass,
  getTypicalPower,
  isFixedDamageMove,
  VARYING_POWER,
  type BaseStats,
  type BattleAttack,
  type Battler,
} from "@/modules/reference/features/pokemon/domain/battle-math";
import {
  getDefensiveTypeMultiplier,
  getPokemonTypesForGeneration,
} from "@/modules/reference/features/pokemon/domain/type-effectiveness";
import {
  isPokemonTypeSlug,
  type PokemonTypeSlug,
} from "@/modules/reference/features/pokemon/domain/type-slugs";
import type { NextPick } from "@/modules/reference/features/battle-estimate/domain/battle-estimator";
import type { LegendaryRarity } from "@/modules/reference/features/pokemon/types";
import type {
  BattleBoss,
  BattleGame,
  BattleSide,
  MovePicker,
} from "@/modules/reference/features/battle-estimate/types";
import type { Type } from "@/modules/reference/types";

import { getDamagingMoveTypeSlug } from "@/modules/mainline/features/plays/hub/data/team-battlers";
import { getPlayTeamMemberImageUrl } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import {
  battleCostLimits,
  getAnswerCost,
  getBattleShare,
  hasRecordedDamagingMove,
  middlingStats,
  toTypeAttacks,
  toTypeSlugs,
  toYourBattler,
} from "@/modules/mainline/features/plays/hub/data/team-battlers";

import {
  estimateLimits,
  strongFaintedShare,
  type StoryEstimate,
} from "./story-battle-estimate";

/* The three readings a battle, one of your Pokémon or the levels can take. */
export type MatchupState = "balanced" | "challenging" | "strong";

/*
 * Who the opponent is: a trainer with a team, or a legendary Pokémon met on
 * its own, which reads as "it" and not as "them".
 */
export type StoryOpponentKind = "legendary" | "trainer";

/*
 * How an opponent's Pokémon powers up in this battle: it Terastallizes,
 * Dynamaxes or Gigantamaxes, battles as its Mega, Primal or Ultra Burst form,
 * or holds a Z-Crystal.
 */
export type StoryOpponentMechanicKind =
  | "dynamax"
  | "gigantamax"
  | "mega"
  | "primal"
  | "tera"
  | "ultra-burst"
  | "z-move";

export type StoryOpponentMechanic = {
  kind: StoryOpponentMechanicKind;
  /* "Tera Rock", "Gigantamax", "Mega", "Z-Move". */
  label: string;
};

/* One of their moves, as the Play's game has it. */
export type StoryOpponentMove = {
  /* Out of 100; null for a move that never misses. */
  accuracy: number | null;
  /* Null for a status move or without details. */
  damageClass: "physical" | "special" | null;
  /* It hits by type effectiveness: not a status move or one that deals set damage. */
  damaging: boolean;
  name: string;
  /* Null when it varies (Low Kick) or Voydex has no details. */
  power: number | null;
  /* Which goes first: Quick Attack +1, Counter -5. */
  priority: number;
  /* False in a game whose moves have no accuracy to show (Legends: Z-A). */
  showsAccuracy: boolean;
  slug: string;
  type: Type | null;
  /* The Z-Move its held Z-Crystal turns it into; null when it turns into none. */
  zMoveName: string | null;
};

/* One Pokémon on the opponent's team, by its types and moves in the Play's game. */
export type StoryOpponentPokemon = {
  /* The abilities it may have, by name: one, or the two the game picks between. */
  abilities: string[];
  /* Its form's base stats in the Play's generation; null without them. */
  baseStats: BaseStats | null;
  /* Set for a boss (a Legends: Z-A rogue Mega): how much stronger it is than its plain self. */
  boss: BattleBoss | null;
  formSlug: string;
  /* What it holds, with what the item does for its tip, where the game has held items. */
  heldItem: { effect: string | null; name: string; slug: string } | null;
  imageUrl: string | null;
  key: string;
  /* Set when the species is Legendary or Mythical. */
  legendary: LegendaryRarity | null;
  level: number;
  mechanic: StoryOpponentMechanic | null;
  /* Its moves in slot order; empty when Voydex doesn't have them. */
  moves: StoryOpponentMove[];
  /* Its form's name: "Gourgeist (Small)", "Mega Chandelure". */
  name: string;
  /*
   * The name its card shows: its species' ("Gourgeist" for "Gourgeist
   * (Small)"), but a battle form's own ("Mega Chandelure").
   */
  cardName: string;
  /*
   * The type it Terastallizes into, which replaces its own types for what
   * hits it; null when it doesn't, or Terastallizes into Stellar, which
   * keeps them.
   */
  teraType: Type | null;
  types: Type[];
};

export type StoryBestHit = {
  /* True when `moveName` names your Pokémon's type, as its moves aren't recorded. */
  byType: boolean;
  moveName: string;
  multiplier: number;
  target: StoryOpponentPokemon;
};

/*
 * One of their Pokémon in a matchup with one of yours, and what makes it
 * count: move names, or type names where the moves aren't known.
 */
export type StoryHitDetail = {
  /* True when `via` names its types, not moves. */
  byType: boolean;
  /*
   * Which type beats which in its hardest hit: the hit's type and the type
   * of the one hit that it lands on for 2× or more.
   */
  edge: { attack: PokemonTypeSlug; defend: PokemonTypeSlug } | null;
  multiplier: number;
  pokemon: StoryOpponentPokemon;
  via: string[];
};

/* How one of yours fares against one of theirs, levels first, then types. */
export type StoryDuelOutcome = "close" | "loses" | "wins";

export type StoryDuel = {
  /* Your level minus theirs; null while yours isn't recorded. */
  gap: number | null;
  /*
   * The 2× hit that decides it, yours or theirs; null where the levels
   * decide it alone.
   */
  hit: { detail: StoryHitDetail; side: "theirs" | "yours" } | null;
  outcome: StoryDuelOutcome;
  pokemon: StoryOpponentPokemon;
  /* It hits yours for 2× or more, whatever decides the duel. */
  takesHit: boolean;
};

/*
 * A type the one Pokémon you face is weak to, how hard, and the move of
 * yours that has it; null where none of your recorded moves does.
 */
export type StoryWeakness = {
  cover: { memberIndex: number; moveName: string } | null;
  multiplier: number;
  type: Type;
};

/* How one of your Pokémon reads against their team. */
export type StoryMemberReading = {
  /* Its strongest hit against any of them, when it hits for more than 1×. */
  bestHit: StoryBestHit | null;
  /* How it fares against each of theirs alone, in their order. */
  duels: StoryDuel[];
  /* Their Pokémon this one hits for more than 1×, and with what, hardest first. */
  lands: StoryHitDetail[];
  /* Their Pokémon that hit this one for 2× or more, with what, hardest first. */
  takes: StoryHitDetail[];
  /*
   * Strong, Even or At risk, from its duels: Strong loses none and is close
   * in one at most, At risk loses half of them or more. Null while its types
   * aren't recorded.
   */
  role: MatchupState | null;
  /* Their types that hit this Pokémon for 2× or more, strongest first. */
  weakTo: Type[];
};

export type StoryLevelRange = { max: number; min: number };

export type StoryLevelsReading = {
  /* Your best level minus their ace's: below zero, they're ahead. */
  gap: number;
  state: MatchupState;
  team: StoryLevelRange;
  their: StoryLevelRange;
};

/* What your team doesn't record, which makes the verdict a rough read. */
export type StoryReadingGap = "levels" | "moves";

/* One Pokémon in a battle the estimate plays, with its picture to show it. */
export type StoryFighter = { imageUrl: string | null; side: BattleSide };

/*
 * The battle as the estimate plays it, to show it turn by turn: the same
 * sides the verdict and the roles come from.
 */
export type StoryFight = {
  /* Your win chance with `team` against `theirs`: 0 to 1. */
  chance: number;
  game: BattleGame;
  /* Who you send in: your team or its pick, your lead first, then any ally's Pokémon that help. */
  team: StoryFighter[];
  /* Their Pokémon, in the order they come out. */
  theirs: StoryFighter[];
  /* "best" where their side picks its next as yours does (the Simulator). */
  theirsPick?: NextPick;
  /* Your whole team in its order, for a fight one on one. */
  yours: StoryFighter[];
};

export type StoryBattleReading = {
  /* Null while the team is empty or the estimate doesn't play the battle. */
  fight: StoryFight | null;
  /* Null while the team is empty, so nothing is read. */
  state: MatchupState | null;
  /* What the verdict had to assume; empty when your team records it all. */
  missing: StoryReadingGap[];
  summary: string | null;
  /* Null while your team's levels aren't recorded. */
  levels: StoryLevelsReading | null;
  members: StoryMemberReading[];
  /*
   * A Plan's better lead, as an index into the team, where sending it in
   * first beats sending in the team's own first; null where it doesn't.
   */
  lead: number | null;
  /* Types that hit one of them for 2× that none of your recorded moves has. */
  uncoveredTypes: Type[];
  /*
   * Where you face one Pokémon: every type it is weak to, hardest first,
   * each with the move of yours that has it. Empty against a team.
   */
  weaknesses: StoryWeakness[];
  /* Where you may bring only some of your team: the best pick, as indexes into your team. Null for your whole team. */
  picked: number[] | null;
  /*
   * Whether the estimate played it out in real time (Legends: Z-A), where
   * dodging and Plus Moves, which it leaves out, count for a lot: a rougher read.
   */
  realTime: boolean;
};

const countWords = ["no", "one", "two", "three", "four", "five", "six"];

/* "two", or the figure past six. */
export const countWord = (count: number) => countWords[count] ?? String(count);

const levelWord = (count: number) => (count === 1 ? "level" : "levels");

/*
 * Where you may bring only some of your team: the note above your team and
 * the heading of the pick the verdict reads. Where only one battles it is
 * your lead (the Battle Royal).
 */
export const getTeamLimitWords = (teamSizeLimit: number) => {
  if (teamSizeLimit === 1) {
    return {
      note: "Only your lead Pokémon battles here, so Voydex reads your best lead.",
      pick: "Your best lead",
    };
  }

  const count = countWord(teamSizeLimit);

  return {
    note: `You bring only ${count} of your Pokémon here, so Voydex reads your best ${count}.`,
    pick: `Your best ${count}`,
  };
};

export const getLevelRange = (levels: number[]): StoryLevelRange | null =>
  levels.length ? { max: Math.max(...levels), min: Math.min(...levels) } : null;

export const formatLevelRange = ({ max, min }: StoryLevelRange) =>
  max === min ? `Lv. ${min}` : `Lv. ${min}–${max}`;

/* An edge of 2 levels or more either way counts; anything closer is even. */
const getLevelState = (gap: number): MatchupState =>
  gap >= 2 ? "strong" : gap <= -2 ? "challenging" : "balanced";

/* "Pound", "Rock Slide and Stone Edge", "Aqua Jet, Surf and Pound". */
const joinNames = (names: string[]) =>
  names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`
    : (names[0] ?? "");

/*
 * What a held Z-Crystal turns their moves into, in words: "its Pound becomes
 * Breakneck Blitz". Null when none of the moves Voydex has turns into one.
 */
const getZMoveWords = (moves: StoryOpponentMove[]) => {
  const fromByZMove = new Map<string, string[]>();

  for (const move of moves) {
    if (move.zMoveName) {
      fromByZMove.set(move.zMoveName, [
        ...(fromByZMove.get(move.zMoveName) ?? []),
        move.name,
      ]);
    }
  }

  return fromByZMove.size
    ? [...fromByZMove]
        .map(
          ([zMoveName, from]) =>
            `its ${joinNames(from)} ${from.length > 1 ? "become" : "becomes"} ${zMoveName}`,
        )
        .join(", ")
    : null;
};

/*
 * What one of their Pokémon does in battle beyond its types, in words: "Lycanroc
 * holds Rockium Z: its Rock Slide becomes Continental Crush.", "Glimmora
 * Terastallizes into Rock.". A battle form whose name already says it
 * ("Gigantamax Charizard") only names its item. Null when there is nothing to
 * say.
 */
export const getPowerUpSentence = ({
  heldItem,
  mechanic,
  moves,
  name,
}: Pick<StoryOpponentPokemon, "heldItem" | "mechanic" | "moves" | "name">) => {
  const zMoveWords =
    heldItem && mechanic?.kind === "z-move" ? getZMoveWords(moves) : null;

  if (heldItem && zMoveWords) {
    return `${name} holds ${heldItem.name}: ${zMoveWords}.`;
  }

  const mechanicWords =
    !mechanic || name.includes(mechanic.label)
      ? null
      : mechanic.kind === "tera"
        ? `Terastallizes into ${mechanic.label.replace(/^Tera /, "")}`
        : mechanic.kind === "dynamax"
          ? "Dynamaxes"
          : mechanic.kind === "z-move"
            ? null
            : `battles as its ${mechanic.label} form`;
  const itemWords = heldItem
    ? `holds ${heldItem.name}${mechanic?.kind === "z-move" ? " for a Z-Move" : ""}`
    : null;
  const words = [itemWords, mechanicWords].filter(Boolean);

  return words.length ? `${name} ${words.join(" and ")}.` : null;
};

/*
 * What hits one of their Pokémon: its Tera Type once it Terastallizes, else
 * its own types.
 */
const getDefendingSlugs = (pokemon: StoryOpponentPokemon) =>
  toTypeSlugs(pokemon.teraType ? [pokemon.teraType] : pokemon.types);

/*
 * What one of their Pokémon hits with: the types of its damaging moves when
 * Voydex has its moves (Tera Blast takes its Tera Type), else its own types,
 * and its Tera Type too once it Terastallizes, since it keeps its own types'
 * moves.
 */
type NamedAttack = {
  /* It gets the same-type bonus. */
  isStab: boolean;
  name: string;
  power: number;
  slug: PokemonTypeSlug;
};

/*
 * How hard a hit lands, for picking which to show: its type effectiveness,
 * its power and the same-type bonus, so a same-type Thunderbolt on Pidgeotto
 * comes before a 2× Bug move on Abra.
 */
const getHitStrength = (attack: NamedAttack, multiplier: number) =>
  multiplier * attack.power * (attack.isStab ? 1.5 : 1);

const getAttacks = (pokemon: StoryOpponentPokemon): NamedAttack[] => {
  const stabSlugs = [
    ...pokemon.types,
    ...(pokemon.teraType ? [pokemon.teraType] : []),
  ].map((type) => type.slug);

  return pokemon.moves.length
    ? pokemon.moves.flatMap((move): NamedAttack[] => {
        const slug = move.damaging
          ? getMoveHitTypeSlug({
              moveTypeSlug: move.type?.slug ?? null,
              slug: move.slug,
              teraTypeSlug: pokemon.teraType?.slug ?? null,
              userTypeSlugs: pokemon.types.map((type) => type.slug),
            })
          : null;

        return slug && isPokemonTypeSlug(slug)
          ? [
              {
                isStab: stabSlugs.includes(slug),
                name: move.name,
                power: move.power ?? VARYING_POWER,
                slug,
              },
            ]
          : [];
      })
    : (pokemon.teraType ? [...pokemon.types, pokemon.teraType] : pokemon.types)
        .filter((type) => isPokemonTypeSlug(type.slug))
        .map((type) => ({
          isStab: true,
          name: type.name,
          power: getTypicalPower(pokemon.level),
          slug: type.slug as PokemonTypeSlug,
        }));
};

const getAttackingSlugs = (pokemon: StoryOpponentPokemon) =>
  getAttacks(pokemon).map((attack) => attack.slug);

type Hit = {
  attack: PokemonTypeSlug;
  defend: PokemonTypeSlug[];
  index: number;
  multiplier: number;
  name: string;
  strength: number;
};

/*
 * The levels that decide a duel on their own: 3 or more either way, as the
 * battle verdict weighs a level edge before types.
 */
const duelLevelEdge = 3;

/* The one of the hit's types it lands on for 2× or more, as "Fighting beats Normal" says it. */
const getBeatenType = (
  attack: PokemonTypeSlug,
  defend: PokemonTypeSlug[],
  generationOrder: number,
) =>
  defend.find(
    (slug) => getDefensiveTypeMultiplier(attack, [slug], generationOrder) >= 2,
  ) ??
  defend[0] ??
  null;

/*
 * Groups hits by their Pokémon: each one's strongest multiplier and every
 * name behind it, which are type names when `isByType` says so for it;
 * hardest first, by move power and the same-type bonus as well as type.
 */
const toHitDetails = (
  hits: Hit[],
  their: StoryOpponentPokemon[],
  isByType: (pokemon: StoryOpponentPokemon) => boolean,
  generationOrder: number,
) => {
  const byIndex = new Map<
    number,
    {
      edge: StoryHitDetail["edge"];
      multiplier: number;
      strength: number;
      via: string[];
    }
  >();

  for (const hit of [...hits].sort(
    (left, right) => right.strength - left.strength,
  )) {
    const beaten = getBeatenType(hit.attack, hit.defend, generationOrder);
    /* The hardest hit comes first, so it names the edge. */
    const detail = byIndex.get(hit.index) ?? {
      edge: beaten ? { attack: hit.attack, defend: beaten } : null,
      multiplier: 0,
      strength: 0,
      via: [],
    };

    detail.multiplier = Math.max(detail.multiplier, hit.multiplier);
    detail.strength = Math.max(detail.strength, hit.strength);

    if (!detail.via.includes(hit.name)) {
      detail.via.push(hit.name);
    }

    byIndex.set(hit.index, detail);
  }

  return [...byIndex]
    .sort(([, left], [, right]) => right.strength - left.strength)
    .map(([index, detail]): StoryHitDetail => ({
      byType: isByType(their[index]),
      edge: detail.edge,
      multiplier: detail.multiplier,
      pokemon: their[index],
      via: detail.via,
    }));
};

/*
 * One of their Pokémon as the battle math takes it: its damaging moves, or
 * its types without them; what hits it by its Tera Type; twice the HP while
 * it Dynamaxes.
 */
const toTheirBattler = (
  pokemon: StoryOpponentPokemon,
  generationOrder: number,
): Battler => {
  const baseStats = pokemon.baseStats ?? middlingStats;
  const ownSlugs = toTypeSlugs(pokemon.types);
  const teraSlugs = pokemon.teraType ? toTypeSlugs([pokemon.teraType]) : [];
  const moveAttacks = pokemon.moves.flatMap((move): BattleAttack[] => {
    const typeSlug =
      move.damaging || (move.damageClass && isFixedDamageMove(move.slug))
        ? getMoveHitTypeSlug({
            moveTypeSlug: move.type?.slug ?? null,
            slug: move.slug,
            teraTypeSlug: pokemon.teraType?.slug ?? null,
            userTypeSlugs: pokemon.types.map((type) => type.slug),
          })
        : null;

    return typeSlug && isPokemonTypeSlug(typeSlug)
      ? [
          {
            accuracy: move.accuracy,
            damageClass:
              move.damageClass ??
              getTypeDamageClass(typeSlug, generationOrder, baseStats),
            power: move.power,
            slug: move.slug,
            typeSlug,
          },
        ]
      : [];
  });

  return {
    attacks: pokemon.moves.length
      ? moveAttacks
      : toTypeAttacks(
          [...new Set([...ownSlugs, ...teraSlugs])],
          pokemon.level,
          baseStats,
          generationOrder,
        ),
    baseStats,
    hpMultiplier:
      pokemon.mechanic?.kind === "dynamax" ||
      pokemon.mechanic?.kind === "gigantamax"
        ? 2
        : 1,
    level: pokemon.level,
    stabTypes: [...ownSlugs, ...teraSlugs],
    types: getDefendingSlugs(pokemon),
  };
};

/*
 * The battle's verdict from what beating each of theirs costs you, added up
 * and shared across your team: Strong when it costs little of your team's
 * HP, Challenging when it costs about all of it, Balanced between.
 */
const toBattleState = (share: number): MatchupState =>
  share <= battleCostLimits.strong
    ? "strong"
    : share >= battleCostLimits.challenging
      ? "challenging"
      : "balanced";

export const getBattleState = ({
  answerCosts,
  teamCount,
}: {
  answerCosts: number[];
  teamCount: number;
}): MatchupState => toBattleState(getBattleShare({ answerCosts, teamCount }));

/* How many of their Pokémon Voydex has the moves of. */
export const countOpponentsWithMoves = (their: StoryOpponentPokemon[]) =>
  their.filter((pokemon) => pokemon.moves.length > 0).length;

type StoryBattleInput = {
  /* The Pokémon of anyone fighting beside you, read as theirs are. */
  allies?: StoryOpponentPokemon[];
  /*
   * A Plan reads every battle at their levels, so their strongest being
   * above you goes without saying, and its team has no order yet, so it
   * may send in any of them first.
   */
  isPlan?: boolean;
  /*
   * The battle estimate, which plays the battle out where the game's battles
   * can be: each duel and the verdict then come from your win chance. Null
   * reads by levels and types alone.
   */
  estimate?: StoryEstimate | null;
  generationOrder: number;
  members: MainlinePlayTeamMember[];
  opponentKind?: StoryOpponentKind;
  /* "Leon", or null when the battle has more than one opponent. */
  opponentName: string | null;
  /* What your moves are called: a Play records them, a Plan's are just its moves. */
  movesName?: "moves" | "recorded moves";
  their: StoryOpponentPokemon[];
  /* How their side picks its moves in the estimate: with thought unless they're wild. */
  theirPicker?: MovePicker;
  types: Type[];
};

/* A win chance as Story's words: Strong at 65% or more, At risk at 35% or less. */
const toChanceState = (chance: number): MatchupState =>
  chance >= estimateLimits.strong
    ? "strong"
    : chance <= estimateLimits.challenging
      ? "challenging"
      : "balanced";

/*
 * How much more win chance another lead must give a Plan's battle to be the
 * one to send in first: two equal leads can come out 0.1 apart by luck.
 */
const leadEdge = 0.2;

const chanceOutcomes: Record<MatchupState, StoryDuelOutcome> = {
  balanced: "close",
  challenging: "loses",
  strong: "wins",
};

/* A reading of one side, with the share of its HP the battle costs it. */
type SideReading = Omit<StoryBattleReading, "picked" | "realTime"> & {
  share: number | null;
};

/*
 * Reads one side of yours (your team, or the Pokémon you bring) against
 * their team.
 */
const readSide = ({
  allies = [],
  isPlan = false,
  estimate = null,
  generationOrder,
  members,
  movesName = "recorded moves",
  opponentKind = "trainer",
  opponentName,
  their,
  theirPicker = "smart-trainer",
  types,
}: StoryBattleInput): SideReading => {
  const typeBySlug = new Map(types.map((type) => [type.slug, type]));
  const theirSlugs = their.map(getDefendingSlugs);
  const theirAttackingSlugs = new Set(their.flatMap(getAttackingSlugs));
  const hitOn = (attacking: PokemonTypeSlug, defending: PokemonTypeSlug[]) =>
    defending.length
      ? getDefensiveTypeMultiplier(attacking, defending, generationOrder)
      : 1;

  const aceLevel = Math.max(0, ...their.map((pokemon) => pokemon.level));
  /* Both sides as the estimate plays them, where it does. */
  const sides = estimate
    ? {
        allies: allies.map((pokemon) =>
          estimate.theirSide(pokemon, "smart-trainer"),
        ),
        their: their.map((pokemon) => estimate.theirSide(pokemon, theirPicker)),
        yours: members.map((member) => estimate.yourSide(member, aceLevel)),
      }
    : null;

  const memberReadings = members.map(
    (member, memberIndex): StoryMemberReading => {
      const memberSlugs = toTypeSlugs(
        [member.primaryType, member.secondaryType].filter(
          (type): type is Type => type !== null,
        ),
      );
      const stabSlugs =
        member.tera_type_slug && isPokemonTypeSlug(member.tera_type_slug)
          ? [...memberSlugs, member.tera_type_slug]
          : memberSlugs;
      const damagingMoves = member.moves.flatMap((move): NamedAttack[] => {
        const slug = getDamagingMoveTypeSlug(move, member);

        return slug && isPokemonTypeSlug(slug)
          ? [
              {
                isStab: stabSlugs.includes(slug),
                name: move.name,
                power: move.attributes?.power ?? VARYING_POWER,
                slug,
              },
            ]
          : [];
      });
      /* Without recorded damaging moves, it hits with its own types, as theirs do. */
      const isByType = !damagingMoves.length;
      const attacks: NamedAttack[] = isByType
        ? memberSlugs.map((slug) => ({
            isStab: true,
            name: typeBySlug.get(slug)?.name ?? slug,
            power: getTypicalPower(member.level ?? aceLevel),
            slug,
          }))
        : damagingMoves;

      let bestHit: StoryBestHit | null = null;
      let bestStrength = 0;
      const landed: Hit[] = [];

      for (const [index, pokemon] of their.entries()) {
        for (const attack of attacks) {
          const multiplier = hitOn(attack.slug, theirSlugs[index]);
          const strength = getHitStrength(attack, multiplier);

          if (multiplier > 1) {
            landed.push({
              attack: attack.slug,
              defend: theirSlugs[index],
              index,
              multiplier,
              name: attack.name,
              strength,
            });
          }

          if (multiplier > 1 && strength > bestStrength) {
            bestStrength = strength;
            bestHit = {
              byType: isByType,
              moveName: attack.name,
              multiplier,
              target: pokemon,
            };
          }
        }
      }

      const taken: Hit[] = [];

      if (memberSlugs.length) {
        for (const [index, pokemon] of their.entries()) {
          for (const attack of getAttacks(pokemon)) {
            const multiplier = getDefensiveTypeMultiplier(
              attack.slug,
              memberSlugs,
              generationOrder,
            );

            if (multiplier >= 2) {
              taken.push({
                attack: attack.slug,
                defend: memberSlugs,
                index,
                multiplier,
                name: attack.name,
                strength: getHitStrength(attack, multiplier),
              });
            }
          }
        }
      }

      const hitsTaken = new Map<PokemonTypeSlug, number>();

      if (memberSlugs.length) {
        for (const slug of theirAttackingSlugs) {
          const multiplier = getDefensiveTypeMultiplier(
            slug,
            memberSlugs,
            generationOrder,
          );

          if (multiplier >= 2) {
            hitsTaken.set(slug, multiplier);
          }
        }
      }

      const weakTo = [...hitsTaken]
        .sort((left, right) => right[1] - left[1])
        .flatMap(([slug]) => typeBySlug.get(slug) ?? []);
      const lands = toHitDetails(
        landed,
        their,
        () => isByType,
        generationOrder,
      );
      const takes = toHitDetails(
        taken,
        their,
        (pokemon) => !pokemon.moves.length,
        generationOrder,
      );
      const duels = their.map((pokemon, index) =>
        getDuelReading({
          chance:
            estimate && sides
              ? estimate.estimator.duel(
                  sides.yours[memberIndex],
                  sides.their[index],
                )
              : null,
          level: member.level,
          lands: lands.find((detail) => detail.pokemon === pokemon) ?? null,
          pokemon,
          takes: takes.find((detail) => detail.pokemon === pokemon) ?? null,
        }),
      );

      return {
        bestHit,
        duels,
        lands,
        takes,
        role: memberSlugs.length ? getRole(duels) : null,
        weakTo,
      };
    },
  );

  const recordedSlugs = new Set(
    members.flatMap((member) =>
      member.moves.flatMap(
        (move) => getDamagingMoveTypeSlug(move, member) ?? [],
      ),
    ),
  );
  const uncoveredTypes = recordedSlugs.size
    ? getPokemonTypesForGeneration(generationOrder)
        .filter((slug) => !recordedSlugs.has(slug))
        .map((slug) => ({
          count: theirSlugs.filter((defending) => hitOn(slug, defending) >= 2)
            .length,
          slug,
        }))
        .filter(({ count }) => count > 0)
        .sort((left, right) => right.count - left.count)
        .flatMap(({ slug }) => typeBySlug.get(slug) ?? [])
    : [];

  /* Where you face one Pokémon, every type it is weak to and who has a move of it. */
  const weaknesses =
    their.length === 1
      ? getPokemonTypesForGeneration(generationOrder)
          .map((slug) => ({
            cover: getCover(members, slug),
            multiplier: hitOn(slug, theirSlugs[0]),
            slug,
          }))
          .filter(({ multiplier }) => multiplier >= 2)
          .sort(
            (left, right) =>
              right.multiplier - left.multiplier ||
              Number(Boolean(right.cover)) - Number(Boolean(left.cover)),
          )
          .flatMap(({ cover, multiplier, slug }): StoryWeakness[] => {
            const type = typeBySlug.get(slug);

            return type ? [{ cover, multiplier, type }] : [];
          })
      : [];

  const teamRange = getLevelRange(
    members.flatMap((member) => (member.level ? [member.level] : [])),
  );
  const theirRange = getLevelRange(their.map((pokemon) => pokemon.level));
  const levels =
    teamRange && theirRange
      ? {
          gap: teamRange.max - theirRange.max,
          state: getLevelState(teamRange.max - theirRange.max),
          team: teamRange,
          their: theirRange,
        }
      : null;

  const missing: StoryReadingGap[] = [
    ...(members.some((member) => !member.level) ? ["levels" as const] : []),
    ...(members.some((member) => !hasRecordedDamagingMove(member))
      ? ["moves" as const]
      : []),
  ];

  if (!members.length || !their.length) {
    return {
      fight: null,
      lead: null,
      levels,
      members: memberReadings,
      missing: [],
      share: null,
      state: null,
      summary: null,
      uncoveredTypes,
      weaknesses,
    };
  }

  const answered = new Set(
    memberReadings.flatMap((reading) =>
      reading.lands.map((detail) => detail.pokemon),
    ),
  );
  const answeredCount = their.filter((pokemon) => answered.has(pokemon)).length;
  const exposedCount = memberReadings.filter(
    (reading) => reading.weakTo.length,
  ).length;
  /*
   * The verdict and the share of the battle you lose: what's left of your win
   * chance with the estimate, else what beating theirs costs your HP.
   */
  const getVerdict = (): {
    /* A likely win that costs too much of the team to read as Strong. */
    costly: { count: number; fainted: number } | null;
    fight: StoryFight | null;
    lead: number | null;
    share: number;
    state: MatchupState;
  } => {
    if (estimate && sides) {
      /* The battle with one of yours sent in first and the others in order. */
      const playWithLead = (lead: number) => {
        const order = [
          lead,
          ...members.flatMap((_, index) => (index === lead ? [] : [index])),
        ];
        const yours = order.map((index) => sides.yours[index]);
        const alone = estimate.estimator.team(yours, sides.their);
        const together = allies.length
          ? estimate.estimator.team([...yours, ...sides.allies], sides.their)
          : null;
        const isBeside = together !== null && together.chance > alone.chance;
        const { chance, fainted } = isBeside ? together : alone;
        const count = members.length + (isBeside ? allies.length : 0);
        const state = toChanceState(chance);

        return {
          chance,
          count,
          fainted,
          isBeside,
          isCostly:
            state === "strong" &&
            fainted > Math.max(1, count * strongFaintedShare),
          lead,
          order,
          state,
        };
      };
      const first = playWithLead(0);
      const isStrong = ({ isCostly, state }: typeof first) =>
        state === "strong" && !isCostly;
      let best = first;

      if (isPlan && !isStrong(first)) {
        for (let lead = 1; lead < members.length; lead += 1) {
          const next = playWithLead(lead);
          const isBetter =
            isStrong(next) === isStrong(best)
              ? next.chance > best.chance
              : isStrong(next);

          if (
            isBetter &&
            (next.chance >= first.chance + leadEdge ||
              (first.isCostly && isStrong(next) && next.chance >= first.chance))
          ) {
            best = next;
          }
        }
      }

      const { chance, count, fainted, isBeside, isCostly, lead, order, state } =
        best;
      const yours = members.map((member, index): StoryFighter => ({
        imageUrl: getPlayTeamMemberImageUrl(member),
        side: sides.yours[index],
      }));
      const toFighter =
        (fighters: BattleSide[]) =>
        (pokemon: StoryOpponentPokemon, index: number): StoryFighter => ({
          imageUrl: pokemon.imageUrl,
          side: fighters[index],
        });

      return {
        costly: isCostly
          ? { count, fainted: Math.min(count, Math.round(fainted)) }
          : null,
        fight: {
          chance,
          game: estimate.game,
          team: [
            ...order.map((index) => yours[index]),
            ...(isBeside ? allies.map(toFighter(sides.allies)) : []),
          ],
          theirs: their.map(toFighter(sides.their)),
          yours,
        },
        lead: lead === 0 ? null : lead,
        share: 1 - chance,
        state: isCostly ? "balanced" : state,
      };
    }

    const theirBattlers = their.map((pokemon) =>
      toTheirBattler(pokemon, generationOrder),
    );
    /* Your side: your team, then any ally's Pokémon. */
    const sideCount = members.length + allies.length;
    /* What beating each of theirs costs each on your side, yours first, by row. */
    const sideCosts = [
      ...members.map((member) =>
        toYourBattler(member, generationOrder, aceLevel),
      ),
      ...allies.map((pokemon) => toTheirBattler(pokemon, generationOrder)),
    ].map((your) =>
      theirBattlers.map(
        (battler) => getDuel({ generationOrder, their: battler, your }).cost,
      ),
    );
    /* One you can't beat costs your whole team, or your whole side in the verdict. */
    const costs = sideCosts
      .slice(0, members.length)
      .map((row) =>
        row.map((cost) => Math.min(cost, Math.max(1, members.length))),
      );
    const battleCosts = sideCosts.map((row) =>
      row.map((cost) => Math.min(cost, Math.max(1, sideCount))),
    );
    const shareAlone = getBattleShare({
      answerCosts: their.map((_, index) =>
        getAnswerCost(costs.map((row) => row[index])),
      ),
      teamCount: members.length,
    });
    const share = allies.length
      ? Math.min(
          shareAlone,
          getBattleShare({
            answerCosts: their.map((_, index) =>
              getAnswerCost(battleCosts.map((row) => row[index])),
            ),
            teamCount: sideCount,
          }),
        )
      : shareAlone;

    return {
      costly: null,
      fight: null,
      lead: null,
      share,
      state: toBattleState(share),
    };
  };

  const { costly, fight, lead, share, state } = getVerdict();

  return {
    fight,
    lead,
    levels,
    members: memberReadings,
    missing,
    share,
    state,
    summary: costly
      ? `You'd likely win, but about ${costly.fainted} of ${costly.count === members.length ? "your" : "the"} ${costly.count} would faint.`
      : getSummary({
          answeredCount,
          exposedCount,
          gap:
            isPlan && levels && levels.gap < 0 ? null : (levels?.gap ?? null),
          hasRecordedMoves: recordedSlugs.size > 0,
          movesName,
          opponentKind,
          opponentName,
          teamCount: members.length,
          theirCount: their.length,
        }),
    uncoveredTypes,
    weaknesses,
  };
};

/*
 * How one of yours fares against one of theirs. With the battle estimate's
 * win chance, it wins at 65% or more, loses at 35% or less and is close
 * between, and the 2× hit on the winning side says why. Without it, levels
 * first, then types: it wins 3 or more levels up with no 2× hit against it,
 * or with a 2× hit of its own while they aren't 3 or more levels up; it
 * loses 3 or more levels down, or to a 2× hit while it isn't 3 or more
 * levels up; anything else (both hitting 2× at close levels) is close.
 */
const getDuelReading = ({
  chance,
  lands,
  level,
  pokemon,
  takes,
}: {
  /* Your win chance from the battle estimate; null without it. */
  chance: number | null;
  lands: StoryHitDetail | null;
  level: number | null;
  pokemon: StoryOpponentPokemon;
  takes: StoryHitDetail | null;
}): StoryDuel => {
  const gap = level ? level - pokemon.level : null;
  const above = (gap ?? 0) >= duelLevelEdge;
  const below = (gap ?? 0) <= -duelLevelEdge;
  const yours = lands && lands.multiplier >= 2 ? lands : null;
  const theirs = takes;
  const wins = (above && !theirs) || (Boolean(yours) && !below);
  const loses = below || (Boolean(theirs) && !above);
  const outcome: StoryDuelOutcome =
    chance !== null
      ? chanceOutcomes[toChanceState(chance)]
      : wins && !loses
        ? "wins"
        : loses && !wins
          ? "loses"
          : "close";
  const hit =
    chance !== null
      ? outcome === "wins"
        ? yours
        : outcome === "loses"
          ? theirs
          : (theirs ?? yours)
      : outcome === "wins"
        ? above && !theirs
          ? null
          : yours
        : outcome === "loses"
          ? below
            ? null
            : theirs
          : (theirs ?? yours);

  return {
    gap,
    hit: hit ? { detail: hit, side: hit === yours ? "yours" : "theirs" } : null,
    outcome,
    pokemon,
    takesHit: Boolean(theirs),
  };
};

/* Strong loses none and is close in one at most; At risk loses half or more. */
const getRole = (duels: StoryDuel[]): MatchupState | null => {
  if (!duels.length) {
    return null;
  }

  const losses = duels.filter((duel) => duel.outcome === "loses").length;
  const closes = duels.filter((duel) => duel.outcome === "close").length;

  return losses * 2 >= duels.length
    ? "challenging"
    : losses === 0 && closes <= 1
      ? "strong"
      : "balanced";
};

/*
 * Which of yours has a recorded move of the type, and which move: the
 * hardest of them, by power and the same-type bonus.
 */
const getCover = (
  members: MainlinePlayTeamMember[],
  slug: PokemonTypeSlug,
): StoryWeakness["cover"] => {
  let best: { memberIndex: number; moveName: string; strength: number } | null =
    null;

  for (const [memberIndex, member] of members.entries()) {
    const ownSlugs = toTypeSlugs(
      [member.primaryType, member.secondaryType].filter(
        (type): type is Type => type !== null,
      ),
    );

    for (const move of member.moves) {
      if (getDamagingMoveTypeSlug(move, member) !== slug) {
        continue;
      }

      const strength =
        (move.attributes?.power ?? VARYING_POWER) *
        (ownSlugs.includes(slug) ? 1.5 : 1);

      if (!best || strength > best.strength) {
        best = { memberIndex, moveName: move.name, strength };
      }
    }
  }

  return best
    ? { memberIndex: best.memberIndex, moveName: best.moveName }
    : null;
};

/*
 * Reads your active team against one opponent's team by types, recorded
 * moves and levels (v3 `storyMatchups()`): who answers whom, who is exposed,
 * and one verdict with the sentence behind it. Their threat is read from
 * their damaging moves where Voydex has them, else from their own types and
 * any Tera Type, and what hits them from their Tera Type where they
 * Terastallize. An ally's Pokémon fighting beside you join your side in the
 * verdict, as extra team members at their own levels: they can answer theirs
 * and share what the battle costs. An ally only ever helps, so the verdict is
 * the easier of fighting alone and fighting beside them. Each of yours, the
 * levels and the sentence stay about your own team.
 * Where you may bring only some of your team (`teamSizeLimit`), it reads every
 * pick of that many and keeps the one the battle costs least (on a tie,
 * the one whose Pokémon would each fare best alone, then the earlier): the verdict,
 * levels, sentence and uncovered types are about that pick; each of yours is
 * still read, and what your team doesn't record is still the whole team's.
 */
export const readStoryBattle = ({
  teamSizeLimit = null,
  ...input
}: StoryBattleInput & {
  /* How many of your Pokémon you may bring; null for your whole team. */
  teamSizeLimit?: number | null;
}): StoryBattleReading => {
  const whole = readSide(input);
  const { members } = input;
  let best: {
    alone: number;
    indexes: number[];
    reading: SideReading;
    share: number;
  } | null = null;

  if (
    teamSizeLimit !== null &&
    members.length > teamSizeLimit &&
    input.estimate
  ) {
    best = pickByEstimate(input, input.estimate, teamSizeLimit);
  } else if (teamSizeLimit !== null && members.length > teamSizeLimit) {
    /* What their team would cost each of yours alone, to break a tie. */
    const aloneShares = members.map(
      (member) =>
        readSide({ ...input, allies: [], members: [member] }).share ??
        Number.POSITIVE_INFINITY,
    );

    for (const indexes of getPicks(members.length, teamSizeLimit)) {
      const reading = readSide({
        ...input,
        members: indexes.map((index) => members[index]),
      });
      const alone = indexes.reduce((sum, index) => sum + aloneShares[index], 0);

      /*
       * The pick the battle costs least; on a tie, the one whose Pokémon
       * would each fare best alone, then the earlier one, so your lead goes
       * first.
       */
      if (
        reading.share !== null &&
        (!best ||
          reading.share < best.share - shareTolerance ||
          (reading.share <= best.share + shareTolerance &&
            alone < best.alone - shareTolerance))
      ) {
        best = { alone, indexes, reading, share: reading.share };
      }
    }
  }

  const { fight, lead, levels, state, summary, uncoveredTypes } =
    best?.reading ?? whole;

  return {
    /* A pick plays the battle, but any of yours can meet theirs one on one. */
    fight: fight && { ...fight, yours: whole.fight?.yours ?? fight.yours },
    lead: lead === null ? null : (best?.indexes[lead] ?? lead),
    levels,
    members: whole.members,
    missing: whole.missing,
    picked: best?.indexes ?? null,
    realTime: input.estimate?.game.ruleSet === "legends-za",
    state,
    summary,
    uncoveredTypes,
    weaknesses: whole.weaknesses,
  };
};

/*
 * The pick of yours with the battle estimate: the one whose best duel
 * against each of theirs is strongest on average (on a tie, the one that
 * fares best across all its duels, then the earlier), played out as a team.
 */
const pickByEstimate = (
  input: StoryBattleInput,
  estimate: StoryEstimate,
  size: number,
) => {
  const { members, their, theirPicker = "smart-trainer" } = input;
  const aceLevel = Math.max(0, ...their.map((pokemon) => pokemon.level));
  const theirSides = their.map((pokemon) =>
    estimate.theirSide(pokemon, theirPicker),
  );
  const chances = members.map((member) => {
    const side = estimate.yourSide(member, aceLevel);

    return theirSides.map((theirSide) =>
      estimate.estimator.duel(side, theirSide),
    );
  });
  let best: { alone: number; cover: number; indexes: number[] } | null = null;

  for (const indexes of getPicks(members.length, size)) {
    const cover = theirSides.reduce(
      (sum, _, index) =>
        sum + Math.max(...indexes.map((member) => chances[member][index])),
      0,
    );
    const alone = indexes.reduce(
      (sum, member) =>
        sum + chances[member].reduce((total, chance) => total + chance, 0),
      0,
    );

    if (
      !best ||
      cover > best.cover + shareTolerance ||
      (cover >= best.cover - shareTolerance &&
        alone > best.alone + shareTolerance)
    ) {
      best = { alone, cover, indexes };
    }
  }

  const indexes = best?.indexes ?? [];
  const reading = readSide({
    ...input,
    members: indexes.map((index) => members[index]),
  });

  return reading.share === null
    ? null
    : { alone: 0, indexes, reading, share: reading.share };
};

/* Shares this close are a tie. */
const shareTolerance = 1e-9;

/* Every way to pick `size` of `count`, as indexes in order: 0,1,2 then 0,1,3… */
const getPicks = (count: number, size: number): number[][] => {
  if (size === 0) {
    return [[]];
  }

  return Array.from({ length: count - size + 1 }, (_, first) =>
    getPicks(count - first - 1, size - 1).map((rest) => [
      first,
      ...rest.map((index) => index + first + 1),
    ]),
  ).flat();
};

/*
 * The verdict's one sentence, in the order it weighs things: a level edge of
 * 2 or more first, then your answers to their team, by recorded moves or by
 * type; without a level edge, your answers and then your exposure.
 */
const getSummary = ({
  answeredCount,
  exposedCount,
  gap,
  hasRecordedMoves,
  movesName,
  opponentKind,
  opponentName,
  teamCount,
  theirCount,
}: {
  answeredCount: number;
  exposedCount: number;
  gap: number | null;
  hasRecordedMoves: boolean;
  movesName: string;
  opponentKind: StoryOpponentKind;
  opponentName: string | null;
  teamCount: number;
  theirCount: number;
}) => {
  const owner = opponentName ? `${opponentName}'s` : "their";
  const isLegendary = opponentKind === "legendary";
  /* A legendary is named, not counted: "an answer to Raikou". */
  const subject = isLegendary ? (opponentName ?? "it") : null;
  const answersAll = answeredCount === theirCount;
  const isLevelFirst = gap !== null && Math.abs(gap) >= 2;
  /* Without recorded moves, your Pokémon are read by their types. */
  const lead = hasRecordedMoves ? "" : isLevelFirst ? "by type " : "by type, ";
  const noneHits = hasRecordedMoves
    ? `none of your ${movesName} hits`
    : "none of yours hits";
  const answers = subject
    ? answersAll
      ? `${lead}you have an answer to ${subject}`
      : `${lead}${noneHits} ${subject} for 2×`
    : answersAll
      ? theirCount === 1
        ? `${lead}you have an answer to ${owner} Pokémon`
        : `${lead}you have an answer to each of ${owner} ${countWord(theirCount)} Pokémon`
      : answeredCount === 0
        ? `${lead}${noneHits} ${owner} Pokémon for 2×`
        : `${lead}you have an answer to ${answeredCount} of ${owner} ${theirCount} Pokémon`;
  const levelEdge: [string, boolean] | null = !isLevelFirst
    ? null
    : gap <= -2
      ? [
          `${isLegendary ? "it's" : "they're"} ${-gap} ${levelWord(-gap)} above your team`,
          false,
        ]
      : [
          `you're ${gap} ${levelWord(gap)} above ${isLegendary ? "it" : "them"}`,
          true,
        ];
  const exposure: [string, boolean] =
    exposedCount > 0
      ? [
          teamCount === 1
            ? "your Pokémon takes 2× or more"
            : exposedCount === teamCount
              ? `all ${countWord(teamCount)} of yours take 2× or more`
              : `${exposedCount} of your ${teamCount} take 2× or more`,
          false,
        ]
      : [
          isLegendary
            ? "it doesn't hit your team for 2×"
            : "nothing of theirs hits your team for 2×",
          true,
        ];
  const [first, second]: [string, boolean][] = levelEdge
    ? [levelEdge, [answers, answersAll]]
    : [[answers, answersAll], exposure];
  const sentence = `${first[0]}, ${first[1] === second[1] ? "and" : "but"} ${second[0]}.`;

  return sentence[0].toUpperCase() + sentence.slice(1);
};
