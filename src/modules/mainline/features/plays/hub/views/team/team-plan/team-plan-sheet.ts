import type {
  MainlinePlayTeamPlanMemberComparison,
  TeamPlanGuideForm,
} from "@/modules/mainline/features/plays/hub/types";
import {
  getPlayTeamMemberImageUrl,
  getPlayTeamMemberName,
} from "@/modules/mainline/features/plays/shared/utils/play-team-member-display";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import { getPokemonFormImageUrl } from "@/modules/reference/features/pokemon/data/pokemon-images";

import { getTeamPlanDetailRows } from "./team-plan-model";

/* A Pokémon drawn small in the sheet: one to catch, one on the line. */
export type TeamPlanSheetPokemon = {
  imageUrl: string | null;
  name: string;
  typeSlugs: readonly string[];
};

/* One stage on the way, and what it takes to reach it ("Level 16"). */
export type TeamPlanChainLink = {
  condition: string | null;
  pokemon: TeamPlanSheetPokemon;
};

/* A Pokémon this game has to catch, and the places it is found. */
export type TeamPlanFind = {
  places: string[];
  pokemon: TeamPlanSheetPokemon;
};

/*
 * The evolution line to the target, once: where it starts (the earliest
 * stage you can catch, or yours) and each stage after with what it takes.
 */
export type TeamPlanEvolution = {
  links: TeamPlanChainLink[];
  start: TeamPlanSheetPokemon;
};

/* One thing the Plan sets: matches, still to do, or done otherwise. */
export type TeamPlanCheck = {
  key: string;
  note: string | null;
  state: "differs" | "done" | "todo";
  title: string;
};

/*
 * The sheet's parts, each only when it has something to say: where to find
 * the target or a stage before it (`finds`, or `findsNote` when this game's
 * places don't list it), its evolution line, and what the Plan sets.
 */
export type TeamPlanSheet = {
  checks: TeamPlanCheck[];
  evolution: TeamPlanEvolution | null;
  finds: TeamPlanFind[];
  findsNote: string | null;
};

const pictureOf = (
  form: Pick<TeamPlanGuideForm, "name" | "slug" | "typeSlugs">,
): TeamPlanSheetPokemon => ({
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

/*
 * The sheet for one target. Not caught: where this game has it or a stage
 * before it, earliest first, each place once, then the evolution line from
 * the earliest of them. Caught and on its way: the evolution line from
 * yours. A match, another branch, or a retired or replaced one has neither:
 * the verdict says how it stands. A retired or replaced one checks nothing
 * either.
 */
/* Whether the sheet has any part to show under the two Pokémon. */
export const hasTeamPlanSheetBody = ({
  checks,
  evolution,
  finds,
  findsNote,
}: TeamPlanSheet) =>
  finds.length > 0 ||
  findsNote !== null ||
  evolution !== null ||
  checks.length > 0;

export const getTeamPlanSheet = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
): TeamPlanSheet => {
  const empty: TeamPlanSheet = {
    checks: [],
    evolution: null,
    finds: [],
    findsNote: null,
  };

  if (comparison.status === "retired" || comparison.status === "replaced") {
    return empty;
  }

  const member = comparison.playMember;
  const { catchSpots, evolve, placesKnown } = comparison.guide;
  /* Earliest stage first: the order you'd meet them evolving. */
  const finds: TeamPlanFind[] = member
    ? []
    : [...catchSpots].reverse().map(({ form, spots }) => ({
        places: [...new Set(spots.map((spot) => spot.place))],
        pokemon: pictureOf(form),
      }));
  const start = member
    ? {
        imageUrl: getPlayTeamMemberImageUrl(member),
        name: getPlayTeamMemberName(member),
        typeSlugs: [
          member.primaryType?.slug,
          member.secondaryType?.slug,
        ].filter((slug) => slug != null),
      }
    : finds[0]?.pokemon;
  const evolution =
    start && evolve.length ? { links: evolve.map(toLink), start } : null;
  const checks = getTeamPlanDetailRows(comparison, mechanics).map(
    (row, index): TeamPlanCheck => ({
      key: `${row.kind}-${index}`,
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

  return {
    checks,
    evolution,
    finds,
    /* Only when the places were read: a failed read says nothing. */
    findsNote:
      member || catchSpots.length || !placesKnown
        ? null
        : "This game's places don't list it",
  };
};
