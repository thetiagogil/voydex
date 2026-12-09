import type {
  MainlinePlayTeamPlanMemberComparison,
  TeamPlanCatchSpot,
  TeamPlanGuideForm,
} from "@/modules/mainline/features/plays/hub/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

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
/* A step's Pokémon, drawn small beside its number. */
export type TeamPlanStepPokemon = {
  imageUrl: string | null;
  name: string;
  typeSlugs: readonly string[];
};

export type TeamPlanStep = {
  /* The Pokémon it is about: a catch's (yours once caught), an evolution's. */
  form: TeamPlanStepPokemon | null;
  key: string;
  note: string | null;
  /*
   * Where this game has the step's Pokémon: a catch's places, or on an
   * evolution, the places to catch it already evolved instead.
   */
  places: TeamPlanStepSpot[];
  /* Over the places on an evolution ("Or catch one"), else null. */
  placesLabel: string | null;
  state: "differs" | "done" | "todo";
  title: string;
};

const pictureOf = (
  form: Pick<TeamPlanGuideForm, "name" | "slug" | "typeSlugs">,
): TeamPlanStepPokemon => ({
  imageUrl: getPokemonFormImageUrl({ name: form.name, slug: form.slug }),
  name: form.name,
  typeSlugs: form.typeSlugs,
});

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
  /* The earliest stage this game has: where the road starts. */
  const first = catchSpots.at(-1);
  const caughtStep: TeamPlanStep = member
    ? {
        form: {
          imageUrl: getPlayTeamMemberImageUrl(member),
          name: getPlayTeamMemberName(member),
          typeSlugs: [
            member.primaryType?.slug,
            member.secondaryType?.slug,
          ].filter((slug) => slug != null),
        },
        key: "catch",
        note: null,
        places: [],
        placesLabel: null,
        state: "done",
        title: `Catch ${getPlayTeamMemberName(member)}`,
      }
    : {
        form: pictureOf(first?.form ?? planned),
        key: "catch",
        /* Only when the places were read: a failed read says nothing. */
        note: first || !placesKnown ? null : "This game's places don't list it",
        places: first ? foldTeamPlanSpots(first.spots) : [],
        placesLabel: null,
        state: "todo",
        title: `Catch ${first?.form.name ?? comparison.plannedName}`,
      };
  const evolveSteps = evolve.map(({ condition, form }, index): TeamPlanStep => {
    /* A later stage the game has too: catch it and skip to here. */
    const already = member
      ? undefined
      : catchSpots.find((stage) => stage.form.id === form.id);

    return {
      form: pictureOf(form),
      key: `evolve-${index}`,
      /* The next evolution says how far yours is from its level. */
      note: index === 0 ? withLevelsToGo(condition, member?.level) : condition,
      places: already ? foldTeamPlanSpots(already.spots) : [],
      placesLabel: already ? "Or catch one" : null,
      state: "todo",
      title: `Evolve into ${form.name}`,
    };
  });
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
      placesLabel: null,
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
