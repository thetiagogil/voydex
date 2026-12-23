import type { PlanMoveSlots } from "@/modules/mainline/features/plans/types";

export type MyPlanMember = {
  /* Its form and moves, for the Plan's share link. */
  formId: number;
  imageUrl: string | null;
  moveIds: PlanMoveSlots;
  name: string;
  slot: number;
  /* Every type it has, as the Plan's game has them. */
  typeSlugs: readonly string[];
};

export type MyPlan = {
  gameId: number;
  /* The version the Plan is for: its full name, short name ("Blue") and slug. */
  gameName: string;
  gameShortName: string;
  gameSlug: string | null;
  id: string;
  isArchived: boolean;
  linkedPlayCount: number;
  memberCount: number;
  members: MyPlanMember[];
  name: string;
  updatedAt: string | null;
  versionGroupName: string;
  versionGroupSlug: string;
};

export type MyPlansFilters = {
  /* A version's slug, or "" for every game. */
  game: string;
  /* Matches a Plan's name, its game or one of its Pokémon. */
  query: string;
  sort: MyPlansSort;
};

export type MyPlansSort = "game" | "name" | "updated";

export const defaultMyPlansFilters: MyPlansFilters = {
  game: "",
  query: "",
  sort: "updated",
};

/* Whether a filter narrows the list (the order alone doesn't). */
export const hasActiveMyPlansFilters = (filters: MyPlansFilters) =>
  filters.query.trim() !== "" || filters.game !== "";

export const myPlansSortLabels: Record<MyPlansSort, string> = {
  game: "Game",
  name: "Plan name",
  updated: "Recently updated",
};

const sorters: Record<MyPlansSort, (left: MyPlan, right: MyPlan) => number> = {
  game: (left, right) =>
    left.gameName.localeCompare(right.gameName) || sorters.updated(left, right),
  name: (left, right) => left.name.localeCompare(right.name),
  updated: (left, right) =>
    (right.updatedAt ?? "").localeCompare(left.updatedAt ?? ""),
};

const matchesQuery = (plan: MyPlan, query: string) =>
  [
    plan.name,
    plan.gameName,
    plan.versionGroupName,
    ...plan.members.map((member) => member.name),
  ].some((text) => text.toLocaleLowerCase().includes(query));

export const filterAndSortMyPlans = (
  plans: MyPlan[],
  filters: MyPlansFilters,
) => {
  const query = filters.query.trim().toLocaleLowerCase();

  return plans
    .filter((plan) => !query || matchesQuery(plan, query))
    .filter((plan) => !filters.game || plan.gameSlug === filters.game)
    .toSorted(sorters[filters.sort]);
};

/*
 * Plans shows the Plans you're keeping; archived ones wait in their own
 * list (`?view=archived`) until restored, as archived Plays do.
 */
export const splitMyPlans = (plans: MyPlan[]) => ({
  active: plans.filter((plan) => !plan.isArchived),
  archived: plans.filter((plan) => plan.isArchived),
});

/*
 * The versions your Plans are for, as Plays' game filter lists them: each by
 * name with how many Plans it has.
 */
export const getMyPlansGames = (plans: MyPlan[]) => {
  const games = new Map<string, { count: number; label: string }>();

  for (const plan of plans) {
    if (!plan.gameSlug) continue;

    games.set(plan.gameSlug, {
      count: (games.get(plan.gameSlug)?.count ?? 0) + 1,
      label: plan.gameName,
    });
  }

  return [...games]
    .map(([value, { count, label }]) => ({
      description: `${count} ${count === 1 ? "Plan" : "Plans"}`,
      label,
      value,
    }))
    .toSorted((left, right) => left.label.localeCompare(right.label));
};

/*
 * The Plays that follow the Plan, as its card counts them after "Used by":
 * "2 Plays", or null when none does.
 */
export const getMyPlanPlays = (plan: Pick<MyPlan, "linkedPlayCount">) =>
  plan.linkedPlayCount
    ? `${plan.linkedPlayCount} ${plan.linkedPlayCount === 1 ? "Play" : "Plays"}`
    : null;
