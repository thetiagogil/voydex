import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { StoryTeamBattle } from "@/modules/mainline/public-story-battles";
import { toBaseStats } from "@/modules/reference/features/pokemon/domain/battle-math";
import type {
  MoveAttribute,
  PokemonAttributes,
  Type,
} from "@/modules/reference/types";

import type { PlanLine, PlanStage } from "./plan-battle-joins";
import { getPlanMoveIds, type PlanLearnsetRow } from "./plan-battle-moves";
import type { PlanBattleRoute } from "./plan-battle-route";
import { getPlanMemberKey } from "./plan-battle-summary";

export type PlanTeamForm = {
  evolutionFamilyId: number;
  id: number;
  isDefault: boolean;
  name: string;
  nationalNumber: number;
  slug: string;
  speciesId: number;
  speciesName: string;
  speciesSlug: string;
};

/* What each Pokémon of the team's lines is in the Plan's version. */
export type PlanTeamFacts = {
  abilityNames: ReadonlyMap<number, string>;
  attributesByForm: ReadonlyMap<number, PokemonAttributes>;
  formById: ReadonlyMap<number, PlanTeamForm>;
  heldItems: ReadonlyMap<number, { name: string; slug: string }>;
  learnset: readonly PlanLearnsetRow[];
  moves: ReadonlyMap<
    number,
    { attributes: MoveAttribute | null; name: string; slug: string }
  >;
  natures: ReadonlyMap<
    number,
    {
      decreased_stat: string | null;
      increased_stat: string | null;
      name: string;
    }
  >;
  typeById: ReadonlyMap<number, Type>;
};

export type PlannedPokemon = { line: PlanLine; member: PlanMember };

const highestLevel = 100;

/*
 * Each battle's level for your team: the average of theirs, and the gap
 * picked. At their strongest's level, every one of yours would stand above
 * all but one of theirs.
 */
export const getPlanLevel = (
  their: readonly { level: number }[],
  gap: number,
) =>
  Math.min(
    highestLevel,
    Math.max(
      1,
      Math.round(
        their.reduce((sum, { level }) => sum + level, 0) /
          Math.max(1, their.length),
      ) + gap,
    ),
  );

/*
 * How far above your team one you catch can be. Past this it is too strong to
 * catch yet, or the game keeps it from you in a way Voydex can't tell, so it
 * isn't counted until your team gets there.
 */
const mostLevelsAbove = 15;

/*
 * The level a planned Pokémon is at in a battle: the battle's, or the one you
 * catch it at where that is higher. Null while it is still far too strong.
 */
const getMemberLevel = ({
  caught,
  level,
  reached,
}: {
  caught: number;
  level: number;
  /* The highest your team has been, as a story's levels can go back down. */
  reached: number;
}) =>
  caught <= level ? level : caught > reached + mostLevelsAbove ? null : caught;

/*
 * The ability it has at a stage: the planned one, or the one in the same
 * place (first, second or hidden) before it evolved.
 */
const getAbilityName = (
  { abilityNames, attributesByForm }: PlanTeamFacts,
  member: PlanMember,
  formId: number,
) => {
  if (member.abilityId === null) return null;

  const planned = attributesByForm.get(member.formId);
  const own = attributesByForm.get(formId);
  const abilityId =
    formId === member.formId || !planned || !own
      ? member.abilityId
      : planned.hidden_ability_id === member.abilityId
        ? own.hidden_ability_id
        : planned.secondary_ability_id === member.abilityId
          ? (own.secondary_ability_id ?? own.primary_ability_id)
          : own.primary_ability_id;

  return abilityId === null ? null : (abilityNames.get(abilityId) ?? null);
};

/* A planned Pokémon as a Play's team member, at a stage and level. */
const toTeamMember = ({
  facts,
  level,
  line,
  member,
  path,
}: PlannedPokemon & {
  facts: PlanTeamFacts;
  level: number;
  path: readonly PlanStage[];
}): MainlinePlayTeamMember => {
  const { formId } = path[path.length - 1];
  const form = facts.formById.get(formId);
  const attributes = facts.attributesByForm.get(formId);

  if (!form) throw new Error("Unable to read a planned Pokémon's form.");

  const heldItem =
    member.heldItemId === null ? null : facts.heldItems.get(member.heldItemId);
  const nature =
    member.natureId === null ? null : facts.natures.get(member.natureId);
  const moveIds = getPlanMoveIds({
    isAttack: (moveId) => {
      const damageClass = facts.moves.get(moveId)?.attributes?.damage_class;

      return damageClass === "physical" || damageClass === "special";
    },
    learnset: facts.learnset.filter((row) => line.formIds.includes(row.formId)),
    level,
    path,
    plannedMoveIds: member.moveIds,
  });

  return {
    ability_id: null,
    ability_name: getAbilityName(facts, member, formId),
    abilityEffectSummary: null,
    ball_item_id: null,
    ball_item_name: null,
    ballItemSlug: null,
    baseStats: attributes ? toBaseStats(attributes) : null,
    created_at: "",
    evolution_family_id: form.evolutionFamilyId,
    fixed_tera_type_id: null,
    fixed_tera_type_name: null,
    fixed_tera_type_slug: null,
    form_id: formId,
    form_name: form.name,
    form_slug: form.slug,
    gender: member.gender ?? "genderless",
    has_gigantamax_factor: false,
    held_item_id: member.heldItemId,
    held_item_name: heldItem?.name ?? null,
    heldItemEffectSummary: null,
    heldItemSlug: heldItem?.slug ?? null,
    is_default_form: form.isDefault,
    is_shiny: false,
    level,
    met_level: null,
    met_location_id: null,
    met_location_label: null,
    met_location_name: null,
    moves: moveIds.flatMap((id, index) => {
      const move = facts.moves.get(id);

      return move
        ? [
            {
              attributes: move.attributes,
              id,
              name: move.name,
              slot: index + 1,
              slug: move.slug,
              type: move.attributes
                ? (facts.typeById.get(move.attributes.type_id) ?? null)
                : null,
            },
          ]
        : [];
    }),
    national_number: form.nationalNumber,
    nature_id: member.natureId,
    nature_name: nature?.name ?? null,
    natureDecreasedStat: nature?.decreased_stat ?? null,
    natureIncreasedStat: nature?.increased_stat ?? null,
    nickname: null,
    personal_notes: null,
    play_id: "",
    play_pokemon_id: getPlanMemberKey(member.slot),
    primaryType: attributes
      ? (facts.typeById.get(attributes.primary_type_id) ?? null)
      : null,
    roster_state_id: 0,
    roster_state_name: "Active",
    roster_state_slug: "active",
    secondaryType: attributes?.secondary_type_id
      ? (facts.typeById.get(attributes.secondary_type_id) ?? null)
      : null,
    slot: member.slot,
    species_id: form.speciesId,
    species_name: form.speciesName,
    species_slug: form.speciesSlug,
    tera_type_id: null,
    tera_type_name: null,
    tera_type_slug: null,
    updated_at: "",
  };
};

/*
 * The planned team as it stands in each battle: only who has joined by
 * then, each at the battle's level (or the one you catch it at, where that
 * is higher), as evolved as that level allows, with the moves it would know.
 * The same Pokémon at the same level is the same object, so the estimate
 * prepares it once.
 */
export const createPlanTeam = ({
  facts,
  gap,
  route,
  team,
}: {
  facts: PlanTeamFacts;
  gap: number;
  route: PlanBattleRoute;
  team: readonly PlannedPokemon[];
}) => {
  const made = new Map<string, MainlinePlayTeamMember>();
  /* The highest the team has been: battles are asked for in Story's order. */
  let reached = 0;
  /* The form each joined as, in the first battle it is there for, by slot. */
  const joinedAs = new Map<number, { at: number; formId: number }>();
  /* The level you catch it at, for one left out of a battle for being too strong. */
  const tooStrongAt = new Map<number, number>();

  const getTeam = ({ battleId, milestoneId, their }: StoryTeamBattle) => {
    const at = route.battle({ battleId, milestoneId });
    const battleLevel = getPlanLevel(their, gap);

    reached = Math.max(reached, battleLevel);

    const theirSlugs = new Set(their.map((pokemon) => pokemon.formSlug));

    return team.flatMap((planned) => {
      const { join } = planned.line;

      /* The one you face there isn't yours yet. */
      if (
        join?.at === at &&
        theirSlugs.has(facts.formById.get(join.formId)?.slug ?? "")
      ) {
        return [];
      }

      const caught = planned.line.getCaughtLevel(at) ?? 1;
      const level = getMemberLevel({ caught, level: battleLevel, reached });

      if (level === null) {
        tooStrongAt.set(planned.member.slot, caught);

        return [];
      }

      const path = planned.line.getStage(at, level);

      if (!path) return [];

      const key = [
        planned.member.slot,
        level,
        ...path.map((stage) => stage.formId),
      ].join("-");
      const member =
        made.get(key) ?? toTeamMember({ ...planned, facts, level, path });

      made.set(key, member);

      const joined = joinedAs.get(planned.member.slot);

      if (!joined || at < joined.at) {
        joinedAs.set(planned.member.slot, { at, formId: path[0].formId });
      }

      return [member];
    });
  };

  return { getTeam, joinedAs, tooStrongAt };
};
