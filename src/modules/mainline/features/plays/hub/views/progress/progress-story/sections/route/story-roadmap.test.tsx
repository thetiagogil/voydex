import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { createStampOrder } from "@/modules/mainline/features/plays/shared/data/play-stamps";

import { buildStoryProgressModel } from "../../data/story-progress-model";
import type { StoryMilestoneSource } from "../../types";
import { StoryRoadmap } from "./story-roadmap";

/* Story's Hide recorded, as the test sets it. */
const hiding = vi.hoisted(() => ({ on: false }));

vi.mock("./use-story-hides-recorded", () => ({
  useStoryHidesRecorded: () => [hiding.on, () => {}] as const,
}));

const milestone = (
  overrides: Partial<StoryMilestoneSource>,
): StoryMilestoneSource => ({
  badge_refs: [],
  category_id: 1,
  category_name: "Main Story",
  category_slug: "main-story",
  completed_at: "2026-10-19T12:00:00Z",
  completion_event_id: null,
  completion_event_team_snapshot_count: 0,
  decision_options: [],
  description: null,
  is_completed: true,
  is_required_for_completion: true,
  location_id: null,
  location_name: null,
  milestone_id: 1,
  milestone_name: "Boulder Badge",
  milestone_type_name: "Gym",
  milestone_type_slug: "gym",
  pokemon_refs: [],
  prerequisites: [],
  progress_notes: null,
  selected_decision_option_id: null,
  selected_decision_option_label: null,
  snapshot_policy_slug: "none",
  sort_order: 1,
  version_group_id: 6,
  ...overrides,
});

const scope = buildStoryProgressModel({
  badgeTypes: [],
  categories: [
    {
      category_id: 1,
      category_name: "Main Story",
      category_slug: "main-story",
      category_sort_order: 1,
      completed_required_milestone_count: 2,
      content_scope_sort_order: 1,
      chapter_kind: "main-story",
      is_open_world: false,
      plays_in_any_order: false,
      milestone_count: 3,
      required_milestone_count: 3,
      version_group_id: 6,
      version_group_name: "FireRed / LeafGreen",
    },
  ],
  placePokemon: [],
  placeSlugs: [],
  steps: [],
  decisionForms: [],
  formTypeSlugs: {},
  milestones: [
    milestone({}),
    milestone({
      milestone_id: 2,
      milestone_name: "Cascade Badge",
      sort_order: 2,
    }),
    milestone({
      completed_at: null,
      is_completed: false,
      milestone_id: 3,
      milestone_name: "Thunder Badge",
      sort_order: 3,
    }),
  ],
  snapshotEvents: [],
  subjects: [],
}).scopes[0]!;

/* Every milestone recorded, so nothing is next and no chapter starts open. */
const done = {
  ...scope,
  nextMilestone: null,
  sections: scope.sections.map((section) => ({
    ...section,
    milestones: section.milestones.map((milestone) => ({
      ...milestone,
      completedAt: "2026-10-19T12:00:00Z",
      isCompleted: true,
    })),
  })),
};

const render = (
  waiting: number[],
  selected: number | null = null,
  {
    stamped = [1, 2],
    storyScope = scope,
  }: { stamped?: number[]; storyScope?: typeof scope } = {},
) =>
  renderToStaticMarkup(
    <StoryRoadmap
      fadingMilestoneIds={new Set()}
      getPlaceBattleCount={() => 0}
      onMilestoneSelect={() => {}}
      onMotionEnd={() => {}}
      onPlaceSelect={() => {}}
      opensSheet
      scope={storyScope}
      selectedKey={selected === null ? null : `stop-${selected}`}
      stampOrder={createStampOrder(stamped)}
      waitingMilestoneIds={new Set(waiting)}
    />,
  );

/* The markup of one stop, by the milestone's name. */
const stop = (markup: string, name: string) =>
  markup.split("<li").find((part) => part.includes(name)) ?? "";

describe("StoryRoadmap cascade", () => {
  it("shows a stop still waiting its turn as it was", () => {
    const cascade = stop(render([2]), "Cascade Badge");

    expect(cascade).toContain("Not recorded");
    /* A stop still ahead sinks back. */
    expect(cascade).toContain("bg-surface-2");
    expect(cascade).not.toContain("animate-stamp-slap");
  });

  it("stamps a stop's medallion down once its turn comes", () => {
    const markup = render([]);

    expect(stop(markup, "Boulder Badge")).toContain("animate-stamp-slap");
    expect(stop(markup, "Cascade Badge")).toContain("animate-stamp-slap");
  });

  it("leaves stops outside the cascade still", () => {
    expect(stop(render([]), "Thunder Badge")).not.toContain("animate-");
  });
});

describe("StoryRoadmap", () => {
  it("opens the route with its first chapter's sign and count", () => {
    const markup = render([]);

    expect(markup).toContain("Main Story");
    expect(markup).toContain("2 of 3");
  });

  it("says where each stop stands in one quiet line", () => {
    const markup = render([]);

    expect(stop(markup, "Boulder Badge")).toContain("Recorded");
    expect(stop(markup, "Thunder Badge")).toContain("Next objective");
    /* The next one and those recorded stay at full strength. */
    expect(stop(markup, "Thunder Badge")).not.toContain("bg-surface-2");
    expect(stop(markup, "Boulder Badge")).not.toContain("bg-surface-2");
  });

  it("opens a stop's milestone as a dialog and rings the one open", () => {
    const markup = render([], 3);

    expect(stop(markup, "Thunder Badge")).toContain('aria-haspopup="dialog"');
    expect(stop(markup, "Thunder Badge")).toContain("ring-select-ink");
    expect(stop(markup, "Boulder Badge")).not.toContain("ring-select-ink");
  });
});

describe("StoryRoadmap with Hide recorded on", () => {
  afterEach(() => {
    hiding.on = false;
  });

  it("leaves recorded stops out and counts what's left", () => {
    hiding.on = true;
    const markup = render([], null, { stamped: [] });

    expect(markup).not.toContain("Boulder Badge");
    expect(markup).not.toContain("Cascade Badge");
    expect(markup).toContain("Thunder Badge");
    expect(markup).toContain("1 left");
    expect(markup).not.toContain("2 of 3");
  });

  it("says only optional ones are left when every required one is recorded", () => {
    hiding.on = true;
    const optionalLeft = {
      ...done,
      sections: done.sections.map((section) => ({
        ...section,
        milestones: section.milestones.map((milestone) =>
          milestone.id === 3
            ? {
                ...milestone,
                completedAt: null,
                isCompleted: false,
                sequence: null,
              }
            : milestone,
        ),
      })),
    };
    const markup = render([], null, { stamped: [], storyScope: optionalLeft });

    expect(markup).toContain("1 optional left");
    /* The recorded count under the bar is what's hidden: it goes too. */
    expect(markup).not.toContain("optional recorded");
  });

  it("hides a recorded stop even while it's open in the detail", () => {
    hiding.on = true;

    expect(render([], 1, { stamped: [] })).not.toContain("Boulder Badge");
  });

  it("keeps a stop recorded a moment ago until its stamp lands", () => {
    hiding.on = true;
    const markup = render([], null, { stamped: [2] });

    expect(stop(markup, "Cascade Badge")).toContain("animate-stamp-slap");
    expect(markup).not.toContain("Boulder Badge");
  });

  it("says everything is recorded, with the way back, when nothing is left", () => {
    hiding.on = true;
    const markup = render([], null, { stamped: [], storyScope: done });

    expect(markup).not.toContain("Main Story");
    expect(markup).toContain("Everything is recorded");
    expect(markup).toContain("Show recorded");
  });

  it("hides a stop still stamping in a folded chapter, which never draws the stamp", () => {
    hiding.on = true;
    /* Nothing left to do: no chapter starts open. */
    const markup = render([], null, { stamped: [2], storyScope: done });

    expect(markup).not.toContain("Cascade Badge");
    expect(markup).toContain("Everything is recorded");
  });
});
