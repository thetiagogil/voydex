import type {
  StoryMilestone,
  StoryPlace,
  StoryScope,
  StorySection,
} from "../types";

/*
 * Story as one route: the scope's chapters in order on one line, a sign where
 * each begins, from the start through the League into the Post Game. Side
 * content never counts, so each piece sits on the route right after the beat
 * that opens it (`opensAfter`), joined by a quieter line; side content open
 * from the start closes the route under its own sign. Chapters played in any
 * order (Scarlet and Violet's three stories) are each a short route of their
 * own, side by side, before the route carries on.
 *
 * Where the game has a roadmap (`scope.steps`, from its walkthrough), the
 * route is that roadmap: its places and milestones in the walkthrough's
 * order, places as quiet stops (a place the story comes back to shows again),
 * side content where the walkthrough meets it, and a chapter's sign where
 * its first step comes. A battle fought on the way has a step of its own
 * right after its place (Red and Blue's rival on Route 22), so it shows on
 * that visit of the place and no other. A battle step that doesn't follow
 * its place is a stop at that place of its own (Petrel at the Radio Tower,
 * before Silver in the Underground). A place you ticked as passed (#725)
 * is walked too, whatever the milestone it leads to: the tick is the place
 * step's own, so a battle's own stop has none.
 */

export type StoryRouteEntry =
  | {
      key: string;
      kind: "sign";
      name: string;
      /* Side content, reached by a quieter line. */
      optional: boolean;
      /* Every milestone before the sign on its route is recorded. */
      reached: boolean;
      /* The chapter it opens; null for the side content open from the start. */
      sectionId: number | null;
    }
  | {
      key: string;
      kind: "stop";
      milestone: StoryMilestone;
      /* Not needed to finish the Story: reached by a quieter line. */
      optional: boolean;
    }
  | {
      key: string;
      /*
       * The first time the way to that milestone passes this place: where
       * its battles fought here show, not again when the story comes back.
       */
      firstPass: boolean;
      /* The first time the route comes to this place at all (#322). */
      firstVisit: boolean;
      /* The battles fought on the way at this visit, in route order. */
      battleIds: number[];
      kind: "place";
      /* What happens there, in a line; null where nothing does. */
      note: string | null;
      optional: false;
      place: StoryPlace;
      /* You've walked it: the milestone it leads to is recorded, or you ticked it. */
      reached: boolean;
      /* Its place step on the roadmap, which a tick is saved for; null for a battle's own stop. */
      stepId: number | null;
      /* You ticked it as passed yourself. */
      ticked: boolean;
      /* The milestone it leads to: the next required one, else the next of any kind. */
      toward: StoryMilestone;
    };

export type StoryRouteBlock =
  | { entries: StoryRouteEntry[]; key: string; kind: "route" }
  | { key: string; kind: "anyOrder"; routes: StoryRouteEntry[][] };

const isSideContent = (section: StorySection) =>
  section.chapterKind === "side-content";

/* Required milestones recorded, or all of them where none is required. */
/* A shared step's note as one game of its version group has it. */
export type StoryStepGameNote = {
  game_id: number;
  note: string;
  sort_order: number;
  version_group_id: number;
};

/*
 * The roadmap steps a Play walks: every shared step, plus the steps of a place
 * found only in the Play's own game (Ruby's Team Magma Hideout, not
 * Sapphire's Team Aqua Hideout). A shared step takes its note in the Play's
 * game where the two games differ, so it never names the other game (#542).
 */
export const getStoryStepsForGame = <
  Step extends {
    game_id: number | null;
    note: string | null;
    sort_order: number;
    version_group_id: number;
  },
>(
  steps: Step[],
  gameId: number | null,
  gameNotes: readonly StoryStepGameNote[] = [],
) => {
  const noteByStep = new Map(
    gameNotes
      .filter((gameNote) => gameNote.game_id === gameId)
      .map((gameNote) => [
        `${gameNote.version_group_id}/${gameNote.sort_order}`,
        gameNote.note,
      ]),
  );

  return steps
    .filter((step) => step.game_id === null || step.game_id === gameId)
    .map((step) => {
      const note = noteByStep.get(
        `${step.version_group_id}/${step.sort_order}`,
      );

      return note === undefined ? step : { ...step, note };
    });
};

/* Every required milestone recorded, or every milestone where none is required. */
export const isStoryFinished = (milestones: StoryMilestone[]) => {
  const required = milestones.filter(
    (milestone) => milestone.sequence !== null,
  );
  const counted = required.length ? required : milestones;

  return (
    counted.length > 0 && counted.every((milestone) => milestone.isCompleted)
  );
};

const isFinished = isStoryFinished;

export const buildStoryRoute = (scope: StoryScope): StoryRouteBlock[] =>
  scope.steps.length ? buildRoadmapRoute(scope) : buildChapterRoute(scope);

const stop = (milestone: StoryMilestone, optional: boolean) => ({
  key: `stop-${milestone.id}`,
  kind: "stop" as const,
  milestone,
  optional,
});

const sign = (section: StorySection, reached: boolean): StoryRouteEntry => ({
  key: `sign-${section.id}`,
  kind: "sign",
  name: section.name,
  optional: false,
  reached,
  sectionId: section.id,
});

/* Side content open from the start (or with nothing placing it), under its own sign. */
const anyTimeEntries = (
  milestones: StoryMilestone[],
  name: string,
  reached: boolean,
): StoryRouteEntry[] =>
  milestones.length
    ? [
        {
          key: `sign-any-time`,
          kind: "sign",
          name,
          optional: true,
          reached,
          sectionId: null,
        },
        ...milestones.map((milestone) => stop(milestone, true)),
      ]
    : [];

/*
 * A game with a roadmap: its steps in order. Each step belongs to the chapter
 * of the next story milestone at or after it, so the places on the way to a
 * chapter's first milestone come after its sign.
 */
const buildRoadmapRoute = (scope: StoryScope): StoryRouteBlock[] => {
  const sectionOf = new Map<number, StorySection>();
  const milestoneById = new Map<number, StoryMilestone>();

  for (const section of scope.sections) {
    for (const milestone of section.milestones) {
      sectionOf.set(milestone.id, section);
      milestoneById.set(milestone.id, milestone);
    }
  }

  type RoadmapStep = {
    battleIds: number[];
    id: number;
    milestone: StoryMilestone | null;
    note: string | null;
    passed: boolean;
    place: StoryPlace | null;
    /* A place step of its own, which can be ticked. */
    tickable: boolean;
  };

  /* A battle step joins the place step it follows, or stands as that place on its own. */
  const steps: RoadmapStep[] = [];

  for (const step of scope.steps) {
    const milestone =
      step.milestoneId === null ? null : milestoneById.get(step.milestoneId);
    const previous = steps.at(-1);

    if (milestone) {
      steps.push({
        battleIds: [],
        id: step.id,
        milestone,
        note: null,
        passed: false,
        place: null,
        tickable: false,
      });
    } else if (step.place && step.battleId !== null) {
      if (previous?.place?.id === step.place.id) {
        previous.battleIds.push(step.battleId);
      } else {
        steps.push({
          battleIds: [step.battleId],
          id: step.id,
          milestone: null,
          note: null,
          passed: false,
          place: step.place,
          tickable: false,
        });
      }
    } else if (step.place) {
      steps.push({
        battleIds: [],
        id: step.id,
        milestone: null,
        note: step.note,
        passed: step.passed,
        place: step.place,
        tickable: true,
      });
    }
  }
  const isStoryStep = (step: RoadmapStep) =>
    step.milestone !== null &&
    !isSideContent(sectionOf.get(step.milestone.id) as StorySection);
  /*
   * The chapter each step belongs to, and the milestone each place leads to:
   * the next required one, or past the last of them (the Post Game's places)
   * the next milestone of any kind, as a battle fought there counts toward.
   */
  const chapterAt: (StorySection | null)[] = [];
  const towardAt: (StoryMilestone | null)[] = [];
  let chapter: StorySection | null = null;
  let toward: StoryMilestone | null = null;
  let next: StoryMilestone | null = null;

  for (let index = steps.length - 1; index >= 0; index -= 1) {
    const step = steps[index];

    if (isStoryStep(step) && step.milestone) {
      chapter = sectionOf.get(step.milestone.id) ?? chapter;
    }

    if (step.milestone && step.milestone.sequence !== null) {
      toward = step.milestone;
    }

    next = step.milestone ?? next;
    chapterAt[index] = chapter;
    towardAt[index] = toward ?? next;
  }

  const entries: StoryRouteEntry[] = [];
  const placed = new Set<number>();
  /* Each place already passed on the way to each milestone. */
  const passed = new Set<string>();
  /* Each place the route has come to at all. */
  const visited = new Set<number>();
  let shownChapter: StorySection | null = null;
  /* Every required milestone so far is recorded. */
  let walked = true;

  steps.forEach((step, index) => {
    const stepChapter = chapterAt[index];

    if (stepChapter && stepChapter !== shownChapter) {
      entries.push(sign(stepChapter, walked));
      shownChapter = stepChapter;
    }

    if (step.milestone) {
      placed.add(step.milestone.id);
      entries.push(stop(step.milestone, step.milestone.sequence === null));

      if (step.milestone.sequence !== null) {
        walked = walked && step.milestone.isCompleted;
      }

      return;
    }

    const leadsTo = towardAt[index];

    if (step.place && leadsTo) {
      const pass = `${step.place.id}-${leadsTo.id}`;
      const firstPass = !passed.has(pass);
      const firstVisit = !visited.has(step.place.id);

      passed.add(pass);
      visited.add(step.place.id);
      entries.push({
        battleIds: step.battleIds,
        firstPass,
        firstVisit,
        key: `place-${step.id}`,
        kind: "place",
        note: step.note,
        optional: false,
        place: step.place,
        /* Walked once the milestone it leads to is recorded, or once you tick it. */
        reached: leadsTo.isCompleted || step.passed,
        stepId: step.tickable ? step.id : null,
        ticked: step.passed,
        toward: leadsTo,
      });
    }
  });

  /* Anything the roadmap leaves out still shows, at its chapter's end or under Side Content. */
  for (const section of scope.sections) {
    const missing = section.milestones.filter(
      (milestone) => !placed.has(milestone.id),
    );

    if (!missing.length || isSideContent(section)) {
      continue;
    }

    entries.push(
      sign(section, walked),
      ...missing.map((milestone) =>
        stop(milestone, milestone.sequence === null),
      ),
    );
  }

  const side = scope.sections.filter(isSideContent);

  entries.push(
    ...anyTimeEntries(
      side
        .flatMap((section) => section.milestones)
        .filter((milestone) => !placed.has(milestone.id)),
      side[0]?.name ?? "Side Content",
      walked,
    ),
  );

  return entries.length
    ? [{ entries, key: entries[0].key, kind: "route" }]
    : [];
};

/*
 * A game without a roadmap: each chapter's milestones in order, side content
 * after the beat that opens it, chapters played in any order side by side.
 */
const buildChapterRoute = (scope: StoryScope): StoryRouteBlock[] => {
  const story = scope.sections.filter((section) => !isSideContent(section));
  const side = scope.sections.filter(isSideContent);
  const storyMilestoneIds = new Set(
    story.flatMap((section) =>
      section.milestones.map((milestone) => milestone.id),
    ),
  );
  /* Side content placed after the beat that opens it; the rest closes the route. */
  const sideByOpener = new Map<number, StoryMilestone[]>();
  const sideAnyTime: StoryMilestone[] = [];

  for (const milestone of side.flatMap((section) => section.milestones)) {
    const opener = milestone.opensAfter;

    if (opener && storyMilestoneIds.has(opener.id)) {
      sideByOpener.set(opener.id, [
        ...(sideByOpener.get(opener.id) ?? []),
        milestone,
      ]);
    } else {
      sideAnyTime.push(milestone);
    }
  }

  /* A chapter on the route: its sign, its milestones and what each opens. */
  const chapterEntries = (section: StorySection, reached: boolean) => [
    sign(section, reached),
    ...section.milestones.flatMap((milestone) => [
      stop(milestone, milestone.sequence === null),
      ...(sideByOpener.get(milestone.id) ?? []).map((opened) =>
        stop(opened, true),
      ),
    ]),
  ];

  const blocks: StoryRouteBlock[] = [];
  let route: StoryRouteEntry[] = [];
  let anyOrder: StorySection[] = [];
  /* Everything required before this point on the route is recorded. */
  let reached = true;
  const closeRoute = () => {
    if (route.length) {
      blocks.push({ entries: route, key: route[0].key, kind: "route" });
      route = [];
    }
  };
  const closeAnyOrder = () => {
    if (anyOrder.length) {
      blocks.push({
        key: `any-${anyOrder[0].id}`,
        kind: "anyOrder",
        routes: anyOrder.map((section) => chapterEntries(section, reached)),
      });
      reached = reached && anyOrder.every((s) => isFinished(s.milestones));
      anyOrder = [];
    }
  };

  for (const section of story) {
    if (section.playsInAnyOrder) {
      closeRoute();
      anyOrder.push(section);
      continue;
    }

    closeAnyOrder();
    route.push(...chapterEntries(section, reached));
    reached =
      reached &&
      section.milestones.every(
        (milestone) => milestone.isCompleted || milestone.sequence === null,
      );
  }

  closeAnyOrder();
  route.push(
    ...anyTimeEntries(sideAnyTime, side[0]?.name ?? "Side Content", reached),
  );
  closeRoute();

  return blocks;
};

/*
 * Every milestone of the scope once, in the order the route meets them: a
 * choice or a legendary you may skip stands where the list has it.
 */
export const getStoryRouteMilestones = (
  scope: StoryScope,
): StoryMilestone[] => [
  ...new Map(
    buildStoryRoute(scope)
      .flatMap((block) =>
        block.kind === "route" ? block.entries : block.routes.flat(),
      )
      .flatMap((entry) =>
        entry.kind === "stop"
          ? [[entry.milestone.id, entry.milestone] as const]
          : [],
      ),
  ).values(),
];

/* A stop is behind you once recorded; a sign or place once all before it is. */
export const isStoryRouteEntryDone = (entry: StoryRouteEntry) =>
  entry.kind === "stop" ? entry.milestone.isCompleted : entry.reached;

/*
 * What rolls up when you come to a chapter's list: its first rows, as far as
 * they were behind you when you came (`doneOnArrival`, by key) and still
 * are, so the list opens on the first one still to do and what you record on
 * this visit stays where it is. Null when no milestone is among them, and
 * when nothing is left to do: a finished chapter shows whole.
 */
export const getStoryRouteRoll = (
  entries: readonly StoryRouteEntry[],
  doneOnArrival: ReadonlySet<string>,
): { rows: number; stops: number } | null => {
  const rows = Math.max(
    entries.findIndex(
      (entry) =>
        !(doneOnArrival.has(entry.key) && isStoryRouteEntryDone(entry)),
    ),
    0,
  );
  const stops = entries
    .slice(0, rows)
    .filter((entry) => entry.kind === "stop").length;

  return stops ? { rows, stops } : null;
};
