import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryMilestone } from "../../types";
import { StoryMilestoneMemento } from "./story-milestone-memento";
import { StoryRouteStop } from "./story-route-stop";

const member = (position: number, speciesName: string) => ({
  formId: null,
  formName: null,
  imageUrl: `/${speciesName}.webp`,
  isShiny: false,
  position,
  speciesName,
  typeSlugs: [],
});

const milestone = (overrides: Partial<StoryMilestone>) =>
  ({
    decisionOptions: [],
    selectedDecisionId: null,
    selectedDecisionLabel: null,
    snapshotMembers: [],
    ...overrides,
  }) as StoryMilestone;

const chosen = {
  decisionOptions: [
    {
      id: 7,
      imageUrl: "/charmander.webp",
      label: "Charmander",
      speciesName: "Charmander",
      typeSlugs: ["fire"],
    },
  ],
  selectedDecisionId: 7,
  selectedDecisionLabel: "Charmander",
} as unknown as Partial<StoryMilestone>;
const team = [member(1, "Charmeleon"), member(2, "Pidgeotto")];

const render = (overrides: Partial<StoryMilestone>, teamHidden = false) =>
  renderToStaticMarkup(
    <StoryMilestoneMemento
      milestone={milestone(overrides)}
      teamHidden={teamHidden}
    />,
  );

describe("StoryMilestoneMemento", () => {
  it("shows nothing when neither a choice nor a team was recorded", () => {
    expect(render({})).toBe("");
  });

  it("leaves the team out of the narrow list beside the map", () => {
    const markup = render({ ...chosen, snapshotMembers: team }, true);

    expect(markup).toContain('alt="Charmander"');
    expect(markup).not.toContain("Your team then");
    /* A team alone leaves nothing to show there. */
    expect(render({ snapshotMembers: team }, true)).toBe("");
  });

  it("keeps the team off a phone, where it made the row taller", () => {
    const markup = render({ ...chosen, snapshotMembers: team });

    expect(markup).toContain('alt="Charmander"');
    expect(markup).toContain("Your team then: Charmeleon, Pidgeotto");
    expect(markup).toContain("-space-x-1 max-sm:hidden");
    /* The Pokémon you chose still shows there. */
    expect(markup).not.toContain("data-team-only");
  });

  it("says when the team is all it holds, so a phone's stop leaves it out", () => {
    expect(render({ snapshotMembers: team })).toContain('data-team-only=""');

    const stop = renderToStaticMarkup(
      <StoryRouteStop
        id="stop"
        marker={null}
        memento={
          <StoryMilestoneMemento
            milestone={milestone({ snapshotMembers: team })}
          />
        }
        name="Boulder Badge"
        onSelect={() => {}}
        opensSheet={false}
        place="Pewter Gym"
        selected={false}
        state="done"
        status={null}
      />,
    );

    /* On the row's right, never wrapped under its words. */
    expect(stop).toContain("max-sm:has-[&gt;[data-team-only]]:hidden");
    expect(stop).not.toContain("basis-full");
  });
});
