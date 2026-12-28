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
      ],
      within: null,
    });

    expect(html).toContain("Access to");
    expect(html).toContain(`id="${getStoryAccessRowId(5)}"`);
    expect(html).toContain("Old Tower");
    expect(html).toContain("3 Pokémon");
    expect(html).toContain("No wild Pokémon");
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

describe("StoryAccessBack", () => {
  it("names the place it goes back to", () => {
    const html = renderToStaticMarkup(
      <StoryAccessBack name="Second City" onSelect={() => {}} />,
    );

    expect(html).toContain(`id="${storyAccessBackId}"`);
    expect(html).toContain('aria-label="Back to Second City"');
  });
});
