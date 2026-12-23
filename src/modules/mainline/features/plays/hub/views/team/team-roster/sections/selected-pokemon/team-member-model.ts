import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMove,
} from "@/modules/mainline/features/plays/shared/types";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import type {
  BattleStatKey,
  MemberBattleForm,
  MemberBattleMove,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";

import type { MoveRowMove } from "@/modules/reference/features/moves/components/move-rows";

import { getTeamMemberIdentity } from "../../utils/team-member-display";

export type TeamMove = MoveRowMove;

export type TeamMemberFact = {
  detail: string | null;
  /* Nothing recorded: the value is a quiet placeholder. */
  empty?: true;
  /* What it is, behind a faint "i" beside the value (a held item's effect). */
  info?: string | null;
  /* An item's picture goes before the value: a held item or a Poké Ball. */
  item?: { kind: "ball" | "held"; slug: string | null };
  label: string;
  /* A nature's stats, drawn under it as arrows. */
  nature?: { decreased: string | null; increased: string | null };
  /* Where and at what level you met it: a row of its own, as in the editor. */
  section?: "met";
  value: string;
};

const notRecorded = (
  label: string,
  value = "Not recorded",
): TeamMemberFact => ({
  detail: null,
  empty: true,
  label,
  value,
});

/*
 * Only a Pokémon still on the team or in reserve can be edited. One that
 * retired or was replaced is History's now: a link (the Collection's sheet)
 * can still open it, read-only.
 */
export const canEditTeamMember = (member: MainlinePlayTeamMember) =>
  member.roster_state_slug === "active" ||
  member.roster_state_slug === "reserve";

/*
 * Under the name: who it is and its level. Its gender follows as a symbol
 * (`getTeamMemberGender`), and where it sits as a badge
 * (`getTeamMemberPosition`); its slot shows on the roster itself.
 */
export const getTeamMemberMeta = (member: MainlinePlayTeamMember): string[] =>
  [
    getTeamMemberIdentity(member),
    member.level ? `Lv. ${member.level}` : null,
  ].filter((fact) => fact !== null);

/* That it sits in reserve or has left, one of a short list: a badge. */
export const getTeamMemberPosition = (
  member: MainlinePlayTeamMember,
): string | null =>
  member.roster_state_slug === "reserve"
    ? "Reserve"
    : member.roster_state_slug === "retired"
      ? "Retired"
      : member.roster_state_slug === "replaced"
        ? "Replaced"
        : null;

/* Its recorded gender where the game has genders; null otherwise. */
export const getTeamMemberGender = (
  member: MainlinePlayTeamMember,
  mechanics: GameMechanicsProfile,
): "female" | "genderless" | "male" | null =>
  supportsGameMechanic(mechanics, gameMechanics.pokemonGender) &&
  (member.gender === "female" ||
    member.gender === "genderless" ||
    member.gender === "male")
    ? member.gender
    : null;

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
export const getBattleMoves = (moves: MemberBattleMove[]): TeamMove[] =>
  moves.map((move, index) => ({
    category: null,
    detail: `From ${move.fromMoveName}`,
    effect: null,
    name: move.move.name,
    position: index + 1,
    type: move.move.type,
  }));

/*
 * Only what the game has, in the edit sheet's order: nature, ability, held
 * item, Poké Ball and Tera Type, then where you met it and at what level
 * ("Slumbering Weald at Lv. 5", `section: "met"`, a row of its own). Whether
 * it can Gigantamax shows on the form menu, not here. In a battle form the ability is the form's
 * own and its stat changes join the facts.
 */
export const getTeamMemberFacts = (
  member: MainlinePlayTeamMember,
  mechanics: GameMechanicsProfile,
  battleForm: MemberBattleForm | null = null,
): TeamMemberFact[] => {
  const facts: TeamMemberFact[] = [];

  // Every fact the game supports keeps its place, recorded or not.
  if (supportsGameMechanic(mechanics, gameMechanics.natures)) {
    facts.push(
      member.nature_name
        ? {
            detail: null,
            label: "Nature",
            nature: {
              decreased: member.natureDecreasedStat,
              increased: member.natureIncreasedStat,
            },
            value: member.nature_name,
          }
        : notRecorded("Nature"),
    );
  }

  const hasAbilities = supportsGameMechanic(mechanics, gameMechanics.abilities);

  if (hasAbilities && battleForm?.abilityName) {
    facts.push({
      detail: null,
      label: "Ability",
      value: battleForm.abilityName,
    });
  } else if (hasAbilities) {
    facts.push(
      member.ability_name
        ? {
            detail: member.abilityEffectSummary,
            label: "Ability",
            value: member.ability_name,
          }
        : notRecorded("Ability"),
    );
  }

  if (supportsGameMechanic(mechanics, gameMechanics.heldItems)) {
    facts.push(
      member.held_item_name
        ? {
            detail: null,
            info: member.heldItemEffectSummary,
            item: { kind: "held", slug: member.heldItemSlug },
            label: "Held item",
            value: member.held_item_name,
          }
        : {
            ...notRecorded("Held item", "None"),
            item: { kind: "held", slug: null },
          },
    );
  }

  facts.push(
    member.ball_item_name
      ? {
          detail: null,
          item: { kind: "ball", slug: member.ballItemSlug },
          label: "Poké Ball",
          value: member.ball_item_name,
        }
      : { ...notRecorded("Poké Ball"), item: { kind: "ball", slug: null } },
  );

  if (supportsGameMechanic(mechanics, gameMechanics.terastal)) {
    facts.push(
      member.tera_type_name || member.fixed_tera_type_name
        ? {
            detail: null,
            label: "Tera Type",
            value: member.tera_type_name ?? member.fixed_tera_type_name ?? "",
          }
        : notRecorded("Tera Type"),
    );
  }

  const statChanges = battleForm
    ? formatBattleStatChanges(battleForm.statChanges)
    : null;

  if (statChanges) {
    facts.push({ detail: null, label: "Stat changes", value: statChanges });
  }

  const metLevel = member.met_level ? `Lv. ${member.met_level}` : null;

  facts.push(
    member.met_location_label || metLevel
      ? {
          detail: null,
          label: "Met location",
          section: "met",
          value: member.met_location_label
            ? [member.met_location_label, metLevel ? `at ${metLevel}` : null]
                .filter(Boolean)
                .join(" ")
            : `At ${metLevel}`,
        }
      : { ...notRecorded("Met location"), section: "met" },
  );

  return facts;
};

/*
 * The same facts for the compact roster. Its rows are the nature and the
 * ability, which most games have, so a card keeps one shape across them. The held item and the ball are pictures (`null` when none is
 * recorded, or the game has none), and a Tera Type is only in the sheet.
 */
export const getCompactTeamMemberFacts = (
  member: MainlinePlayTeamMember,
  mechanics: GameMechanicsProfile,
): {
  ball: TeamMemberFact | null;
  heldItem: TeamMemberFact | null;
  met: string | null;
  rows: TeamMemberFact[];
} => {
  const facts = getTeamMemberFacts(member, mechanics);
  const findItem = (kind: "ball" | "held") =>
    facts.find((fact) => fact.item?.kind === kind && !fact.empty) ?? null;

  return {
    ball: findItem("ball"),
    heldItem: findItem("held"),
    met:
      facts.find((fact) => fact.section === "met" && !fact.empty)?.value ??
      null,
    rows: facts.filter(
      (fact) => fact.label === "Nature" || fact.label === "Ability",
    ),
  };
};

/* The recorded moves, in the order the Pokémon knows them. */
export const getTeamMoves = (moves: MainlinePlayTeamMove[]): TeamMove[] => {
  return moves
    .filter((move) => move.name)
    .toSorted((left, right) => left.slot - right.slot)
    .map((move) => ({
      accuracy: move.attributes?.accuracy ?? null,
      category: move.attributes?.damage_class ?? null,
      effect: move.attributes?.effect_summary ?? null,
      name: move.name,
      position: move.slot,
      power: move.attributes?.power ?? null,
      pp: move.attributes?.pp ?? null,
      type: move.type,
    }));
};
