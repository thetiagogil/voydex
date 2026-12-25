import { getCompactPokemonFacts } from "@/modules/mainline/shared/utils/compact-pokemon-facts";
import type {
  MainlinePlayTeamMember,
  MainlinePlayTeamMove,
} from "@/modules/mainline/features/plays/shared/types";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";
import type { MemberBattleForm } from "@/modules/reference/features/pokemon/data/battle-mechanics";

import type { PokemonFact } from "@/modules/mainline/shared/components/pokemon-fact-list";
import type { MoveRowMove } from "@/modules/reference/features/moves/components/move-rows";

import { getTeamMemberIdentity } from "../../utils/team-member-display";

export type TeamMove = MoveRowMove;

export type TeamMemberFact = PokemonFact;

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

/* In a battle form it reads as that form, say "Mega Venusaur" at "Lv. 50". */
export const getShownTeamMember = (
  member: MainlinePlayTeamMember,
  battleForm: MemberBattleForm | null,
): MainlinePlayTeamMember =>
  battleForm
    ? {
        ...member,
        form_name: battleForm.name,
        form_slug: battleForm.slug,
        is_default_form: false,
      }
    : member;

/*
 * Under the name: who it is and its level. Its gender follows as a symbol
 * (`getTeamMemberGender`), and where it sits as a badge
 * (`getTeamMemberPosition`); its slot shows on the roster itself.
 */
export const getTeamMemberMeta = (
  member: MainlinePlayTeamMember,
  battleForm: MemberBattleForm | null = null,
): string[] =>
  [
    /* A battle form's name says its species too. */
    battleForm?.name ?? getTeamMemberIdentity(member),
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

/*
 * Only what the game has, in the order of the fields that change them
 * (`PokemonFields`): ability, nature, held item, Tera Type, Poké Ball, then
 * where you met it and at what level ("Slumbering Weald at Lv. 5"). Its
 * gender and shine are in the head, and what a battle form changes is its
 * own note (`BattleFormNote`): these stay the Pokémon's own.
 */
export const getTeamMemberFacts = (
  member: MainlinePlayTeamMember,
  mechanics: GameMechanicsProfile,
): TeamMemberFact[] => {
  const facts: TeamMemberFact[] = [];

  // Every fact the game supports keeps its place, recorded or not.
  if (supportsGameMechanic(mechanics, gameMechanics.abilities)) {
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

  const metLevel = member.met_level ? `Lv. ${member.met_level}` : null;
  /* A place of the game, or one typed by hand. */
  const metPlace = member.met_location_name ?? member.met_location_label;

  facts.push(
    metPlace || metLevel
      ? {
          detail: null,
          label: "Met location",
          value: metPlace
            ? [metPlace, metLevel ? `at ${metLevel}` : null]
                .filter(Boolean)
                .join(" ")
            : `At ${metLevel}`,
        }
      : notRecorded("Met location"),
  );

  return facts;
};

/* The same facts for the compact roster, and where you met it. */
export const getCompactTeamMemberFacts = (
  member: MainlinePlayTeamMember,
  mechanics: GameMechanicsProfile,
): {
  ball: TeamMemberFact | null;
  met: string | null;
  rows: TeamMemberFact[];
} => {
  const facts = getTeamMemberFacts(member, mechanics);

  return {
    ...getCompactPokemonFacts(facts),
    met:
      facts.find((fact) => fact.label === "Met location" && !fact.empty)
        ?.value ?? null,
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
