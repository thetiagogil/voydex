import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  getStoryAccessRowId,
  StoryAccessBack,
  storyAccessBackId,
  StoryPlaceDetail,
  type StoryPlaceAccess,
} from "./story-place-detail";

const render = (access: StoryPlaceAccess | null) =>
  renderToStaticMarkup(
    <StoryPlaceDetail
      access={access}
      battles={[]}
      compact
      note={null}
      onBattleSelect={() => {}}
      place={{ id: 1, name: "Second City" }}
      pokemon={[]}
    />,
  );

describe("StoryPlaceDetail", () => {
  it("lists the places a town gives access to, each with its Pokémon", () => {
    const html = render({
      places: [
        { id: 5, name: "Old Tower", pokemon: 3 },
        { id: 7, name: "Harbour Ship", pokemon: 0 },
        { id: 8, isMilestone: true, name: "Captain's Ship", pokemon: 0 },
      ],
      within: null,
    });

    expect(html).toContain("Access to");
    expect(html).toContain(`id="${getStoryAccessRowId(5)}"`);
    expect(html).toContain("Old Tower");
    expect(html).toContain("3 Pokémon");
    expect(html).toContain("No wild Pokémon");
    expect(html).toContain("Milestone");
    expect(html).not.toContain(storyAccessBackId);
  });

  it("lists nothing for a place inside a town", () => {
    expect(
      render({ places: [], within: { id: 1, name: "Second City" } }),
    ).not.toContain("Access to");
  });

  it("says nothing of access for a place opened from the list", () => {
    expect(render(null)).not.toContain("Access to");
  });
});

/* Route 1 opened from the map showed its second visit alone, as if it were the place. */
describe("a place the story comes to more than once, opened from the map", () => {
  const html = renderToStaticMarkup(
    <StoryPlaceDetail
      battles={[]}
      compact
      note="North again."
      onBattleSelect={() => {}}
      place={{ id: 2, name: "Route 1" }}
      pokemon={[]}
      visits={[
        { key: "place-3", note: "The first route out.", state: "passed" },
        { key: "place-5", note: "Back south.", state: "next" },
        { key: "place-8", note: null, state: "later" },
      ]}
    />,
  );

  it("lists every visit in order, numbered", () => {
    expect(html).toContain("Visits");
    expect(html.indexOf("The first route out.")).toBeLessThan(
      html.indexOf("Back south."),
    );
    expect(html.indexOf("Back south.")).toBeLessThan(
      html.indexOf("Passing through."),
    );
    expect(html.match(/data-slot="step-number"/g)).toHaveLength(3);
    /* Not the one visit's note on its own. */
    expect(html).not.toContain("North again.");
  });

  it("marks the next visit, and says which are behind you", () => {
    const [, next] =
      html.match(/<li aria-current="step"[^>]*>(.*?)<\/li>/) ?? [];

    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(next).toContain("Next");
    expect(next).toContain("Back south.");
    expect(html).toContain("Visit 1, passed:");
    expect(html).not.toContain("Visit 2, passed:");
  });

  it("keeps the one note for a place opened from the list", () => {
    const one = renderToStaticMarkup(
      <StoryPlaceDetail
        battles={[]}
        compact
        note="North again."
        onBattleSelect={() => {}}
        place={{ id: 2, name: "Route 1" }}
        pokemon={[]}
      />,
    );

    expect(one).toContain("North again.");
    expect(one).not.toContain("Visits");
  });
});

describe("StoryAccessBack", () => {
  it("names the place it goes back to", () => {
    const html = renderToStaticMarkup(
      <StoryAccessBack name="Second City" onSelect={() => {}} />,
    );

    expect(html).toContain(`id="${storyAccessBackId}"`);
    expect(html).toContain('aria-label="Back to Second City"');
  });
});
