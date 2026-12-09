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

/*
 * One way of catching a form ("Tall grass"), the levels it is found at
 * across them, and every place it is found that way.
 */
export type TeamPlanCatchGroup = {
  levels: string | null;
  places: string[];
  way: string;
  waySlug: string;
};

/* A Pokémon drawn small in the sheet: a way's own, one in a chain. */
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

/*
 * One way to get a Plan's target: a Pokémon (one to catch, or yours), how
 * and where this game has it, then the evolutions it still needs (none for
 * the target itself). Every way looks the same, however many there are.
 */
export type TeamPlanWay = {
  catchBy: TeamPlanCatchGroup[];
  chain: TeamPlanChainLink[];
  pokemon: TeamPlanSheetPokemon;
  /* Yours, already caught: nothing to catch, only what is left. */
  yours: boolean;
};

/* One thing the Plan sets: matches, still to do, or done otherwise. */
export type TeamPlanCheck = {
  key: string;
  note: string | null;
  state: "differs" | "done" | "todo";
  title: string;
};

/*
 * The sheet's two parts, each only when it has something to say: how to get
 * the target (`ways`, or `waysNote` when this game's places don't list it)
 * and what the Plan sets (`checks`).
 */
export type TeamPlanSheet = {
  checks: TeamPlanCheck[];
  ways: TeamPlanWay[];
  waysNote: string | null;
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

/*
 * A form's spots by how they are caught, in the game's order of ways: each
 * way with its levels across its places, and each place once, in the order
 * they came. A place with two ways (an Old Rod and a Good Rod) is under both.
 */
export const groupTeamPlanSpots = (
  spots: readonly TeamPlanCatchSpot[],
): TeamPlanCatchGroup[] => {
  const byWay = new Map<string, TeamPlanCatchSpot[]>();

  for (const spot of [...spots].sort(
    (left, right) => left.waySortOrder - right.waySortOrder,
  )) {
    byWay.set(spot.way, [...(byWay.get(spot.way) ?? []), spot]);
  }

  return [...byWay].map(([way, here]) => ({
    levels: levelsOf(here),
    places: [...new Set(here.map((spot) => spot.place))],
    way,
    waySlug: here[0]!.waySlug,
  }));
};

/*
 * The sheet for one target. Not caught, a way per stage this game has,
 * earliest first, each with the evolutions it still needs. Caught and on its
 * way, one way: yours, with the evolutions left. A match, another branch, or
 * a retired or replaced one has no way to show: the verdict says how it
 * stands. A retired or replaced one checks nothing either.
 */
export const getTeamPlanSheet = (
  comparison: MainlinePlayTeamPlanMemberComparison,
  mechanics: GameMechanicsProfile,
): TeamPlanSheet => {
  const empty: TeamPlanSheet = { checks: [], ways: [], waysNote: null };

  if (comparison.status === "retired" || comparison.status === "replaced") {
    return empty;
  }

  const member = comparison.playMember;
  const { catchSpots, evolve, placesKnown } = comparison.guide;
  const yours: TeamPlanWay[] =
    member && evolve.length
      ? [
          {
            chain: evolve.map(toLink),
            catchBy: [],
            yours: true,
            pokemon: {
              imageUrl: getPlayTeamMemberImageUrl(member),
              name: getPlayTeamMemberName(member),
              typeSlugs: [
                member.primaryType?.slug,
                member.secondaryType?.slug,
              ].filter((slug) => slug != null),
            },
          },
        ]
      : [];
  /* Earliest stage first: the order you'd meet them evolving. */
  const toCatch: TeamPlanWay[] = member
    ? []
    : [...catchSpots].reverse().map(({ form, spots }) => ({
        /* The evolutions after this stage: all of them from the earliest. */
        chain: evolve
          .slice(evolve.findIndex((link) => link.form.id === form.id) + 1)
          .map(toLink),
        catchBy: groupTeamPlanSpots(spots),
        pokemon: pictureOf(form),
        yours: false,
      }));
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
    ways: [...yours, ...toCatch],
    /* Only when the places were read: a failed read says nothing. */
    waysNote:
      member || catchSpots.length || !placesKnown
        ? null
        : "This game's places don't list it",
  };
};
