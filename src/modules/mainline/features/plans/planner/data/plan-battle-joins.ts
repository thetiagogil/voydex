import type { PlanBattleRoute } from "./plan-battle-route";

/* One way to get a Pokémon in the Plan's version. */
export type PlanEncounter = {
  condition: string | null;
  formId: number;
  locationId: number;
  locationName: string;
  speciesId: number;
  wayName: string;
  waySlug: string;
};

/* A form of a species on the team's evolution lines. */
export type PlanLineForm = {
  id: number;
  isDefault: boolean;
  /* A regional form or another variant: caught as itself, never changed into. */
  isVariant: boolean;
  speciesId: number;
};

export type PlanLineEdge = {
  fromFormId: number;
  /* Null for an evolution no level decides: an item, a trade, friendship. */
  minimumLevel: number | null;
  toFormId: number;
};

/* A Pokémon the story hands over at a milestone. */
export type PlanHandover = {
  formId: number | null;
  milestoneId: number;
  speciesId: number;
};

/* Where and when you first get a Pokémon. */
export type PlanJoin = {
  /* Its place on the roadmap: a battle at or after it can have the Pokémon. */
  at: number;
  formId: number;
  /*
   * False where Voydex can't tell when you have what it needs, so it may
   * join later than this.
   */
  isSure: boolean;
  /* What it takes beyond walking there: "Surfing", "After you beat Arceus". */
  needs: string | null;
};

type EncounterTiming = "after-story" | "extra" | "never" | "ordinary";

const neverConditions =
  /^event only|\bthe event\b|\bGBA slot\b|\bsave on your\b|Memory Link/i;
const afterStoryConditions =
  /(^|, )(after|once)\b[^.]*(National Pokédex|Champion|Hall of Fame|the story\b)|^After The Way Home|^At the end of the story|\bafter the credits\b/i;
/* "Night" and "Only in fog" only ask you to wait; these ask for something else. */
const extraConditions = /(^|, )(after|for|if|once|with)\b/i;

/* Ways that need more than being there: gear, luck or another machine. */
const extraWays = new Set([
  "diving",
  "fishing-rod",
  "good-rod",
  "headbutt",
  "honey-tree",
  "old-rod",
  "poke-radar",
  "radio",
  "raid",
  "rock-smash",
  "super-rod",
  "surfing",
  "swarm",
]);

/* Handed over once, by the story or someone in it. */
const oneOffWays = new Set(["fossil", "gift", "special", "starter"]);

export const getEncounterTiming = ({
  condition,
  waySlug,
}: Pick<PlanEncounter, "condition" | "waySlug">): EncounterTiming =>
  waySlug === "dual-slot" || neverConditions.test(condition ?? "")
    ? "never"
    : afterStoryConditions.test(condition ?? "")
      ? "after-story"
      : extraWays.has(waySlug) || extraConditions.test(condition ?? "")
        ? "extra"
        : "ordinary";

/*
 * When and where each form of the team's lines first joins. Ways that need
 * something more than walking there (Surf, a rod, a swarm) count from when
 * the roadmap hands that over; where it doesn't say, they count only for a
 * Pokémon with no simpler way.
 */
export const createPlanJoins = ({
  encounters,
  forms,
  handovers,
  route,
}: {
  encounters: readonly PlanEncounter[];
  forms: readonly PlanLineForm[];
  handovers: readonly PlanHandover[];
  route: PlanBattleRoute;
}) => {
  const formById = new Map(forms.map((form) => [form.id, form]));
  const joinByForm = new Map<number, PlanJoin | null>();

  /* The story's own handovers aren't there before their milestone. */
  const getHandoverStop = (encounter: PlanEncounter) => {
    const stops = handovers.flatMap((handover) =>
      (
        handover.formId === null
          ? handover.speciesId === encounter.speciesId
          : handover.formId === encounter.formId
      )
        ? (route.milestone(handover.milestoneId) ?? [])
        : [],
    );

    return oneOffWays.has(encounter.waySlug) && stops.length
      ? Math.min(...stops)
      : null;
  };

  const toJoin = (
    encounter: PlanEncounter,
  ): (PlanJoin & { visit: number }) | null => {
    const timing = getEncounterTiming(encounter);
    const handover = getHandoverStop(encounter);
    const visit =
      route.firstVisit(encounter.locationId, handover ?? 0) ?? handover;

    if (timing === "never" || visit === null) return null;

    const gear = extraWays.has(encounter.waySlug)
      ? route.gear(encounter.waySlug)
      : null;
    const needsMore = extraConditions.test(encounter.condition ?? "");

    return {
      at:
        timing === "after-story"
          ? Math.max(visit, route.storyEnd)
          : Math.max(visit, gear ?? 0),
      formId: encounter.formId,
      isSure: timing !== "extra" || (gear !== null && !needsMore),
      needs:
        timing === "ordinary"
          ? null
          : timing === "extra" && !needsMore
            ? encounter.wayName
            : /* Without the level it has later on: ". Lv. 70 after …". */
              (encounter.condition?.replace(/\. Lv\. .*$/, "") ?? null),
      visit,
    };
  };

  const pickJoin = (rows: readonly PlanEncounter[]): PlanJoin | null => {
    const joins = rows
      .flatMap((row) => toJoin(row) ?? [])
      /* Of places as early as each other, the one you reached last is nearest. */
      .toSorted(
        (left, right) => left.at - right.at || right.visit - left.visit,
      );
    const pick = joins.find((join) => join.isSure) ?? joins[0];

    return pick
      ? {
          at: pick.at,
          formId: pick.formId,
          isSure: pick.isSure,
          needs: pick.needs,
        }
      : null;
  };

  /* A form with no place of its own is changed into from its species' others. */
  return (formId: number): PlanJoin | null => {
    const known = joinByForm.get(formId);

    if (known !== undefined) return known;

    const own = encounters.filter((row) => row.formId === formId);
    const form = formById.get(formId);
    const rows =
      own.length || !form || form.isVariant
        ? own
        : encounters.filter(
            (row) =>
              row.speciesId === form.speciesId &&
              !formById.get(row.formId)?.isVariant,
          );
    const join = pickJoin(rows);

    joinByForm.set(formId, join);

    return join;
  };
};

export type PlanJoinFinder = ReturnType<typeof createPlanJoins>;

/*
 * A place to simply catch one of these forms that the roadmap never goes to,
 * so the Pokémon may join sooner than Voydex can tell. Null when there's none.
 */
export const findUnplacedPlace = (
  encounters: readonly PlanEncounter[],
  formIds: readonly number[],
  route: PlanBattleRoute,
) =>
  encounters.find(
    (encounter) =>
      formIds.includes(encounter.formId) &&
      getEncounterTiming(encounter) === "ordinary" &&
      route.firstVisit(encounter.locationId) === null,
  )?.locationName ?? null;

/* The evolutions into a form, or into its species' default where it has none. */
const getEdgesInto = (
  formId: number,
  edges: readonly PlanLineEdge[],
  forms: readonly PlanLineForm[],
) => {
  const own = edges.filter((edge) => edge.toFormId === formId);
  const form = forms.find((candidate) => candidate.id === formId);

  if (own.length || !form || form.isVariant || form.isDefault) return own;

  const base = forms.find(
    (candidate) =>
      candidate.isDefault && candidate.speciesId === form.speciesId,
  );

  return base ? edges.filter((edge) => edge.toFormId === base.id) : [];
};

/* A form it has been, and the level it became that one at the earliest; 1 as caught. */
export type PlanStage = { formId: number; fromLevel: number };

/* Evolving by an item or a trade: any level, but past what it starts with. */
const anyEvolvingLevel = 2;

/*
 * One planned Pokémon through the story: where it joins, and which stage of
 * its line it is at a stop and level.
 */
export const createPlanLine = ({
  edges,
  formId,
  forms,
  getJoin,
}: {
  edges: readonly PlanLineEdge[];
  formId: number;
  forms: readonly PlanLineForm[];
  getJoin: PlanJoinFinder;
}) => {
  /* From the planned form back to where its line starts, nearest first. */
  const stages: { from: PlanLineEdge[]; formId: number }[] = [];
  const queue = [formId];

  for (const stage of queue) {
    const from = getEdgesInto(stage, edges, forms);

    stages.push({ formId: stage, from });
    queue.push(
      ...from
        .map((edge) => edge.fromFormId)
        .filter(
          (id, index, ids) => !queue.includes(id) && ids.indexOf(id) === index,
        ),
    );
  }

  const edgesInto = new Map(stages.map((stage) => [stage.formId, stage.from]));

  /*
   * The lowest level a stage is reached at by growing from one you can get.
   * A wild Dragonite in the sky at the start of a game is far too strong to
   * have there, so one caught evolved counts from the level its line evolves
   * at. One only ever caught evolved is yours from the start.
   */
  const getGrownLevel = (
    stage: number,
    seen: readonly number[] = [],
  ): number | null => {
    const levels = (edgesInto.get(stage) ?? [])
      .filter((edge) => !seen.includes(edge.fromFormId))
      .flatMap((edge) => {
        const from = getGrownLevel(edge.fromFormId, [...seen, stage]);

        return from === null && !getJoin(edge.fromFormId)
          ? []
          : [Math.max(edge.minimumLevel ?? 1, from ?? 1)];
      });

    return levels.length ? Math.min(...levels) : null;
  };
  const grownLevels = new Map(
    stages.map((stage) => [stage.formId, getGrownLevel(stage.formId) ?? 1]),
  );

  /* The forms it has been on the way to a stage, first to last; null while it can't be one. */
  const getPath = (
    stage: number,
    at: number,
    level: number,
    seen: readonly number[] = [],
  ): PlanStage[] | null => {
    const join = getJoin(stage);

    if (join && join.at <= at && (grownLevels.get(stage) ?? 1) <= level) {
      return [{ formId: stage, fromLevel: 1 }];
    }

    for (const edge of edgesInto.get(stage) ?? []) {
      if (seen.includes(edge.fromFormId) || (edge.minimumLevel ?? 0) > level) {
        continue;
      }

      const path = getPath(edge.fromFormId, at, level, [...seen, stage]);

      if (path) {
        return [
          ...path,
          { formId: stage, fromLevel: edge.minimumLevel ?? anyEvolvingLevel },
        ];
      }
    }

    return null;
  };

  return {
    /* The first of its line you get, wherever that is; null when Voydex can't tell. */
    join: stages
      .flatMap((stage) => getJoin(stage.formId) ?? [])
      .reduce<PlanJoin | null>(
        (first, join) => (first && first.at <= join.at ? first : join),
        null,
      ),
    /* The furthest stage it can be, with the forms before it. */
    getStage: (at: number, level: number): PlanStage[] | null => {
      for (const stage of stages) {
        const path = getPath(stage.formId, at, level);

        if (path) return path;
      }

      return null;
    },
    /* Every form its line passes through, for what it could have learned. */
    formIds: stages.map((stage) => stage.formId),
  };
};

export type PlanLine = ReturnType<typeof createPlanLine>;
