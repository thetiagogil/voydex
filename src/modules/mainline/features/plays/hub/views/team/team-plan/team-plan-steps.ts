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

/* A Pokémon in a step, drawn small: a stage to catch, one in a chain. */
export type TeamPlanStepPokemon = {
  imageUrl: string | null;
  name: string;
  typeSlugs: readonly string[];
};

/* One stage on the way, and what it takes to reach it ("Level 16"). */
export type TeamPlanChainLink = {
  condition: string | null;
  pokemon: TeamPlanStepPokemon;
};

/*
 * One thing to do to reach a Plan's target, in the order you'd do them:
 * catch it, evolve it, then each thing the Plan sets. Every one is a step
 * you take whichever stage you catch. Done, to do, or done differently from
 * the Plan (`differs`).
 */
export type TeamPlanStep = {
  /*
   * Once caught, the evolutions left: yours first, then each later stage
   * with what it takes to reach it.
   */
  chain: TeamPlanChainLink[];
  /*
   * Not caught, each stage this game has, earliest first: its places, then
   * its own road to the target (none for the target itself), so every way
   * to get there is spelled out and no step is one you might skip.
   */
  catchOptions: {
    chain: TeamPlanChainLink[];
    places: TeamPlanStepSpot[];
    pokemon: TeamPlanStepPokemon;
  }[];
  key: string;
  note: string | null;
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

const toLink = ({
  condition,
  form,
}: {
  condition: string | null;
  form: TeamPlanGuideForm;
}): TeamPlanChainLink => ({ condition, pokemon: pictureOf(form) });

const noPictures = { catchOptions: [], chain: [] };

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

/*
 * The steps from where this Play stands to the Plan's target. A retired or
 * replaced match has none: the verdict says what happened. Not caught, the
 * first step is to catch one, listing every stage this game has, each with
 * the evolutions it still needs. Caught and on its way, an evolve step
 * follows with the chain from yours. A Pokémon on another branch or past
 * the target can't get there by evolving, so after its catch come only the
 * things the Plan sets.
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
  const yours: TeamPlanStepPokemon | null = member
    ? {
        imageUrl: getPlayTeamMemberImageUrl(member),
        name: getPlayTeamMemberName(member),
        typeSlugs: [
          member.primaryType?.slug,
          member.secondaryType?.slug,
        ].filter((slug) => slug != null),
      }
    : null;
  /* Earliest stage first: the order you'd meet them evolving. */
  const stages = [...catchSpots].reverse();
  const caughtStep: TeamPlanStep = yours
    ? {
        ...noPictures,
        key: "catch",
        note: null,
        state: "done",
        title: `Catch ${yours.name}`,
      }
    : {
        ...noPictures,
        catchOptions: stages.map(({ form, spots }) => ({
          /* The evolutions after this stage: all of them from the earliest. */
          chain: evolve
            .slice(evolve.findIndex((link) => link.form.id === form.id) + 1)
            .map(toLink),
          places: foldTeamPlanSpots(spots),
          pokemon: pictureOf(form),
        })),
        key: "catch",
        /* Only when the places were read: a failed read says nothing. */
        note:
          stages.length || !placesKnown
            ? null
            : "This game's places don't list it",
        state: "todo",
        title:
          stages.length > 1
            ? "Catch one"
            : `Catch ${stages[0]?.form.name ?? comparison.plannedName}`,
      };
  const target = evolve.at(-1);
  const evolveSteps: TeamPlanStep[] =
    yours && target
      ? [
          {
            ...noPictures,
            chain: [{ condition: null, pokemon: yours }, ...evolve.map(toLink)],
            key: "evolve",
            note: null,
            state: "todo",
            title: `Evolve into ${target.form.name}`,
          },
        ]
      : [];
  const planSteps = getTeamPlanDetailRows(comparison, mechanics).map(
    (row, index): TeamPlanStep => ({
      ...noPictures,
      key: `plan-${index}`,
      note:
        !member || row.state === "ok"
          ? null
          : row.state === "differs"
            ? `Yours: ${row.recorded ?? "not recorded"}`
            : row.kind === "move"
              ? "Not learned yet"
              : "Not recorded yet",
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
