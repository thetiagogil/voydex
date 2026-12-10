import type { MainlinePlayTeamPlanMemberComparison } from "@/modules/mainline/features/plays/hub/types";
import { getTeamPlanStanding } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-standing";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import {
  gameMechanics,
  supportsGameMechanic,
  type GameMechanicsProfile,
} from "@/modules/reference/features/games/domain/game-mechanics";

/* A target counts as yours while its match is still on the team or in reserve. */
export const isTeamPlanTargetOwned = (
  comparison: MainlinePlayTeamPlanMemberComparison,
) =>
  comparison.playMember !== null &&
  comparison.status !== "retired" &&
  comparison.status !== "replaced";

/* A retired or replaced match is history: its build is no longer compared. */
const comparesBuild = (comparison: MainlinePlayTeamPlanMemberComparison) =>
  comparison.playMember !== null &&
  comparison.status !== "retired" &&
  comparison.status !== "replaced";

const buildCriteria = [
  { key: "ability", label: "Ability", mechanic: gameMechanics.abilities },
  { key: "nature", label: "Nature", mechanic: gameMechanics.natures },
  { key: "heldItem", label: "Held item", mechanic: gameMechanics.heldItems },
  { key: "gender", label: "Gender", mechanic: gameMechanics.pokemonGender },
] as const;

const getSupportedBuildCriteria = (mechanics: GameMechanicsProfile) =>
  buildCriteria.filter(({ mechanic }) =>
    supportsGameMechanic(mechanics, mechanic),
  );

/* The planned form's name, unless it is the species' default form. */
export const getTeamPlanPlannedFormLabel = (
  comparison: MainlinePlayTeamPlanMemberComparison,
) => {
  const formName = comparison.plannedFormName.trim();

  if (
    !formName ||
    formName.toLowerCase().startsWith("default") ||
    formName.toLowerCase() === comparison.plannedName.toLowerCase()
  ) {
    return null;
  }

  return formName;
};

/* What to do about a target only the version group's other game has. */
export const getTeamPlanTradeNote = (otherVersionName: string) =>
  `${otherVersionName} only: trade for it`;

/*
 * How a recorded field compares: it matches, it differs, the Plan leaves it
 * free, nothing is recorded for it, or nothing is caught yet to compare.
 */
export type TeamPlanCompareState = "differs" | "empty" | "free" | "none" | "ok";

export type TeamPlanCompareRow = {
  kind: "build" | "move" | "species";
  label: string;
  planned: string;
  /* Null when this Play has nothing recorded for the field. */
  recorded: string | null;
  state: TeamPlanCompareState;
};

const formatTeamPlanValue = (value: string) => {
  if (value === "male") return "Male";
  if (value === "female") return "Female";
  if (value === "genderless") return "Genderless";
  return value;
};

const getCriterionState = (
  matches: boolean | null,
  recorded: string | null,
  caught: boolean,
): TeamPlanCompareState => {
  if (matches === null) return "free";
  if (!caught) return "empty";
  if (matches) return "ok";
  return recorded ? "differs" : "none";
};

const getSpeciesRow = (
  comparison: MainlinePlayTeamPlanMemberComparison,
): TeamPlanCompareRow => {
  const plannedForm = getTeamPlanPlannedFormLabel(comparison);
  const member = comparison.playMember;
  const recordedForm =
    member && !member.is_default_form ? member.form_name : null;

  return {
    kind: "species",
    label: "Species",
    planned: [comparison.plannedName, plannedForm].filter(Boolean).join(" · "),
    recorded: member
      ? [member.species_name ?? "Unknown Pokémon", recordedForm]
          .filter(Boolean)
          .join(" · ")
      : "Not caught yet",
    state: !member
      ? "empty"
      : comparison.relation === "exact"
        ? "ok"
        : "differs",
  };
};

/*
 * The compare dialog's rows: what the Plan asks for against what was
 * recorded. Gender shows only when the Plan asks for one: v3 leaves it out,
 * and a Plan that sets no gender has nothing to say about it.
 */
export const getTeamPlanCompareRows = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
): TeamPlanCompareRow[] => {
  const speciesRow = getSpeciesRow(comparison);
  const caught = comparison.playMember !== null;

  if (caught && !comparesBuild(comparison)) {
    return [speciesRow];
  }

  const buildRows = getSupportedBuildCriteria(mechanics)
    .filter(
      ({ key }) => key !== "gender" || comparison.build.gender.planned !== null,
    )
    .map(({ key, label }) => {
      const criterion = comparison.build[key];

      return {
        kind: "build" as const,
        label,
        planned: criterion.planned
          ? formatTeamPlanValue(criterion.planned)
          : "Any",
        recorded: criterion.actual
          ? formatTeamPlanValue(criterion.actual)
          : null,
        state: getCriterionState(criterion.matches, criterion.actual, caught),
      };
    });
  /* A planned move keeps its Plan slot; a recorded move the Plan lacks is extra. */
  const moveRows = comparison.moves.map((move) => ({
    kind: "move" as const,
    label: move.planned ? `Move ${move.planned.slot}` : "Extra move",
    planned: move.planned?.name ?? "Not in the Plan",
    recorded: move.actual?.name ?? null,
    state: getCriterionState(move.matches, move.actual?.name ?? null, caught),
  }));

  return [speciesRow, ...buildRows, ...moveRows];
};

/*
 * The rows the compare dialog lists: only what the Plan sets. The species is
 * left out (the dialog's head and its sentence say it), and so is a field
 * the Plan leaves open. Nothing left means no table.
 */
export const getTeamPlanDetailRows = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
) =>
  getTeamPlanCompareRows(comparison, mechanics).filter(
    (row) => row.kind !== "species" && row.state !== "free",
  );

/*
 * Whether what you have differs from what the Plan sets: a build field
 * that differs, or a planned move missing or swapped. The amber mark on the
 * target's card. A different species is not counted: the card shows the
 * Pokémon you have, and the one the Plan asks for beside it.
 */
export const hasTeamPlanBuildDifference = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
) =>
  getTeamPlanDetailRows(comparison, mechanics).some(
    (row) =>
      row.state === "differs" || (row.kind === "move" && row.state === "none"),
  );

/*
 * The one plain line under a target's card: "Done", "Build differs",
 * "Yours: Charmander", "Retired", "Replaced" or "Not caught".
 */
export const getTeamPlanStandingLine = (
  comparison: MainlinePlayTeamPlanMemberComparison,
) => {
  switch (getTeamPlanStanding(comparison)) {
    case "done":
      return comparison.status === "build-differs" ? "Build differs" : "Done";
    case "yours":
      return `Yours: ${getPlayTeamMemberName(comparison.playMember!)}`;
    case "past":
      return comparison.status === "retired" ? "Retired" : "Replaced";
    case "missing":
      return "Not caught";
  }
};
