import type {
  MainlinePlayTeamPlanMemberComparison,
  TeamPlanCatchSpot,
  TeamPlanGuide,
  TeamPlanGuideForm,
} from "@/modules/mainline/features/plays/hub/types";
import type { PokemonEvolutionEdge } from "@/modules/reference/types";

/*
 * What the guide to a Plan's targets is drawn from: the game's evolutions,
 * the forms they pass through and where this game has each of them.
 */
export type TeamPlanGuideSource = {
  /* The evolutions in force in this game, not every game's. */
  edges: readonly PokemonEvolutionEdge[];
  forms: ReadonlyMap<number, TeamPlanGuideForm>;
  /* False when the game's places couldn't be read. */
  read: boolean;
  spots: readonly TeamPlanCatchSpot[];
};

export const emptyTeamPlanGuideSource: TeamPlanGuideSource = {
  edges: [],
  forms: new Map(),
  read: false,
  spots: [],
};

/*
 * An evolution's condition as the app writes words: the seeds keep its
 * parts apart with ";" ("friendship 220+; during day"), and the app never
 * shows one, so the parts become one line ("Friendship 220+, during day").
 */
export const formatTeamPlanCondition = (summary: string | null) => {
  const parts = (summary ?? "")
    .split(";")
    .map((part) => part.trim())
    .filter(Boolean);

  if (!parts.length) return null;

  const line = parts.join(", ");

  return line.charAt(0).toUpperCase() + line.slice(1);
};

/*
 * The forms a target evolves from, nearest first (Charmeleon, then
 * Charmander, for Charizard): any of them can be caught and raised into it.
 */
export const getTeamPlanEarlierFormIds = (
  plannedFormId: number,
  edges: readonly PokemonEvolutionEdge[],
) => {
  const found: number[] = [];
  const seen = new Set([plannedFormId]);
  let stage = [plannedFormId];

  while (stage.length) {
    const next: number[] = [];

    for (const formId of stage) {
      for (const edge of edges) {
        if (edge.to_form_id === formId && !seen.has(edge.from_form_id)) {
          seen.add(edge.from_form_id);
          found.push(edge.from_form_id);
          next.push(edge.from_form_id);
        }
      }
    }

    stage = next;
  }

  return found;
};

/* The game's own way first, then the one every game shares, in seed order. */
const byPreference = (a: PokemonEvolutionEdge, b: PokemonEvolutionEdge) =>
  Number(a.version_group_id === null) - Number(b.version_group_id === null) ||
  a.sort_order - b.sort_order;

/*
 * The evolutions from one form to another, in order, or null when it can't
 * get there (another branch, a later stage).
 */
export const getTeamPlanEvolutionPath = (
  fromFormId: number,
  toFormId: number,
  edges: readonly PokemonEvolutionEdge[],
): PokemonEvolutionEdge[] | null => {
  const ordered = [...edges].sort(byPreference);
  const cameBy = new Map<number, PokemonEvolutionEdge>();
  const seen = new Set([fromFormId]);
  let stage = [fromFormId];

  while (stage.length && !seen.has(toFormId)) {
    const next: number[] = [];

    for (const formId of stage) {
      for (const edge of ordered) {
        if (edge.from_form_id === formId && !seen.has(edge.to_form_id)) {
          seen.add(edge.to_form_id);
          cameBy.set(edge.to_form_id, edge);
          next.push(edge.to_form_id);
        }
      }
    }

    stage = next;
  }

  if (!seen.has(toFormId) || fromFormId === toFormId) return null;

  const path: PokemonEvolutionEdge[] = [];

  for (let at = toFormId; at !== fromFormId;) {
    const edge = cameBy.get(at);

    if (!edge) return null;
    path.unshift(edge);
    at = edge.from_form_id;
  }

  return path;
};

const toEvolveSteps = (
  path: PokemonEvolutionEdge[] | null,
  forms: TeamPlanGuideSource["forms"],
) =>
  (path ?? []).flatMap((edge) => {
    const form = forms.get(edge.to_form_id);

    return form
      ? [{ condition: formatTeamPlanCondition(edge.condition_summary), form }]
      : [];
  });

/*
 * How to reach a target from where this Play stands. One on its way (an
 * earlier stage) only has to evolve. One not caught yet lists where this
 * game has it or an earlier stage, nearest stage first, and the evolutions
 * from the earliest one it can be caught as. Anything else (a match, a
 * branch, a retired one) has no road: the verdict says how it stands.
 */
export const getTeamPlanGuide = (
  comparison: Pick<
    MainlinePlayTeamPlanMemberComparison,
    "playMember" | "plannedFormId" | "status"
  >,
  { edges, forms, read, spots }: TeamPlanGuideSource,
): TeamPlanGuide => {
  const member = comparison.playMember;
  const none = { catchSpots: [], evolve: [], placesKnown: read };

  if (member && comparison.status === "earlier-evolution") {
    return {
      ...none,
      evolve: toEvolveSteps(
        getTeamPlanEvolutionPath(
          member.form_id,
          comparison.plannedFormId,
          edges,
        ),
        forms,
      ),
    };
  }

  if (member || comparison.status !== "not-found") return none;

  const stages = [
    comparison.plannedFormId,
    ...getTeamPlanEarlierFormIds(comparison.plannedFormId, edges),
  ];
  const catchSpots = stages.flatMap((formId) => {
    const form = forms.get(formId);
    const here = spots
      .filter((spot) => spot.formId === formId)
      .sort(
        (a, b) =>
          a.waySortOrder - b.waySortOrder ||
          (a.levelMin ?? 0) - (b.levelMin ?? 0) ||
          a.place.localeCompare(b.place, undefined, { numeric: true }),
      );

    return form && here.length ? [{ form, spots: here }] : [];
  });
  /*
   * Caught as itself, it needn't evolve. Otherwise every evolution from the
   * earliest stage listed: one caught later skips the first of them.
   */
  const earliest = catchSpots.at(-1)?.form.id;
  const catchable = catchSpots.some(
    ({ form }) => form.id === comparison.plannedFormId,
  );

  return {
    ...none,
    catchSpots,
    evolve:
      earliest === undefined || catchable
        ? []
        : toEvolveSteps(
            getTeamPlanEvolutionPath(earliest, comparison.plannedFormId, edges),
            forms,
          ),
  };
};
