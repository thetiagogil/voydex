import type {
  MainlinePlayTeamPlanMemberComparison,
  TeamPlanCatchSpot,
  TeamPlanGuideForm,
} from "@/modules/mainline/features/plays/hub/types";
import { getPlayTeamMemberName } from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";

import { getTeamPlanDetailRows } from "./team-plan-model";

/* One place, all its ways and levels for one form folded together. */
export type TeamPlanStepSpot = {
  levels: string | null;
  place: string;
  /* The first way's slug, for the line's icon. */
  waySlug: string;
  ways: string;
};

/*
 * One thing to do to reach a Plan's target, in the order you'd do them:
 * catch it, evolve it, then each thing the Plan sets. Done, to do, or done
 * differently from the Plan (`differs`).
 */
export type TeamPlanStep = {
  /* The Pokémon it is about, drawn small beside a catch or an evolution. */
  form: Pick<TeamPlanGuideForm, "name" | "slug" | "typeSlugs"> | null;
  key: string;
  /* A catch step's places, by the stage you'd catch. */
  places: { form: TeamPlanGuideForm; spots: TeamPlanStepSpot[] }[];
  note: string | null;
  state: "differs" | "done" | "todo";
  title: string;
};

const levelsOf = (spots: readonly TeamPlanCatchSpot[]) => {
  const levels = spots.flatMap((spot) =>
    [spot.levelMin, spot.levelMax].filter(
      (level): level is number => level !== null,
    ),
  );

  if (!levels.length) return null;

  const low = Math.min(...levels);
  const high = Math.max(...levels);

  return low === high ? `Lv. ${low}` : `Lv. ${low} to ${high}`;
};

/* A form's spots as one line per place, in the order they came. */
export const foldTeamPlanSpots = (
  spots: TeamPlanCatchSpot[],
): TeamPlanStepSpot[] => {
  const byPlace = new Map<string, TeamPlanCatchSpot[]>();

  for (const spot of spots) {
    byPlace.set(spot.place, [...(byPlace.get(spot.place) ?? []), spot]);
  }

  /* Each way with its own levels: an Old Rod's are not a Super Rod's. */
  return [...byPlace].map(([place, here]) => {
    const ways = [...new Set(here.map((spot) => spot.way))];

    const waySlug = here[0]!.waySlug;

    if (ways.length === 1) {
      return { levels: levelsOf(here), place, waySlug, ways: ways[0]! };
    }

    return {
      levels: null,
      place,
      waySlug,
      ways: ways
        .map((way) =>
          [way, levelsOf(here.filter((spot) => spot.way === way))]
            .filter(Boolean)
            .join(", "),
        )
        .join(" or "),
    };
  });
};

/* "Level 16, 11 to go", or "ready" once yours is there. */
const withLevelsToGo = (
  condition: string | null,
  level: number | null | undefined,
) => {
  const needed = /^Level (\d+)$/.exec(condition ?? "")?.[1];

  if (!needed || level == null) return condition;

  const toGo = Number(needed) - level;

  return toGo > 0
    ? `${condition}, ${toGo} to go`
    : `${condition}, ready to evolve`;
};

const orList = (names: string[]) =>
  names.length < 2
    ? (names[0] ?? "")
    : `${names.slice(0, -1).join(", ")} or ${names.at(-1)}`;

/*
 * The steps from where this Play stands to the Plan's target. A retired or
 * replaced match has none: the verdict says what happened. A Pokémon on
 * another branch or past the target can't get there by evolving, so after
 * its catch come only the things the Plan sets.
 */
export const getTeamPlanSteps = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
): TeamPlanStep[] => {
  if (comparison.status === "retired" || comparison.status === "replaced") {
    return [];
  }

  const member = comparison.playMember;
  const { catchSpots, evolve, placesKnown } = comparison.guide;
  const planned = {
    name: comparison.plannedName,
    slug: comparison.plannedFormSlug,
    typeSlugs: [comparison.plannedPrimaryType, comparison.plannedSecondaryType]
      .filter((type) => type !== null)
      .map((type) => type.slug),
  };
  const caughtStep: TeamPlanStep = member
    ? {
        form: null,
        key: "catch",
        note: null,
        places: [],
        state: "done",
        title: `Catch ${getPlayTeamMemberName(member)}`,
      }
    : {
        form: catchSpots.length ? null : planned,
        key: "catch",
        /* Only when the places were read: a failed read says nothing. */
        note:
          catchSpots.length || !placesKnown
            ? null
            : "This game's places don't list it",
        places: catchSpots.map(({ form, spots }) => ({
          form,
          spots: foldTeamPlanSpots(spots),
        })),
        state: "todo",
        title: `Catch ${
          catchSpots.length
            ? orList(catchSpots.map(({ form }) => form.name))
            : comparison.plannedName
        }`,
      };
  const evolveSteps = evolve.map(
    ({ condition, form }, index): TeamPlanStep => ({
      form,
      key: `evolve-${index}`,
      /* The next evolution says how far yours is from its level. */
      note: index === 0 ? withLevelsToGo(condition, member?.level) : condition,
      places: [],
      state: "todo",
      title: `Evolve into ${form.name}`,
    }),
  );
  const planSteps = getTeamPlanDetailRows(comparison, mechanics).map(
    (row, index): TeamPlanStep => ({
      form: null,
      key: `plan-${index}`,
      note:
        !member || row.state === "ok"
          ? null
          : row.state === "differs"
            ? `Yours: ${row.recorded ?? "not recorded"}`
            : row.kind === "move"
              ? "Not learned yet"
              : "Not recorded yet",
      places: [],
      state:
        row.state === "ok"
          ? "done"
          : row.state === "differs"
            ? "differs"
            : "todo",
      title:
        row.kind === "move"
          ? `Learn ${row.planned}`
          : `${row.label}: ${row.planned}`,
    }),
  );

  const steps = [caughtStep, ...evolveSteps, ...planSteps];

  /* Caught, with nothing else to do or check: the verdict says it all. */
  return steps.length === 1 && member ? [] : steps;
};
