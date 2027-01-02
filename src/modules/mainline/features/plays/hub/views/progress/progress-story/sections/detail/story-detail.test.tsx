import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryScope } from "../../types";
import { StoryDetail, type StoryDetailTarget } from "./story-detail";
import { storyAccessBackId } from "./story-place-detail";

const scope = {
  nextMilestone: null,
  placePokemon: new Map(),
} as unknown as StoryScope;

const place: StoryDetailTarget = {
  battleIds: [],
  key: "place-7",
  kind: "place",
  note: "A side trip to the mansion.",
  place: { id: 7, name: "Old Mansion" },
  toward: null,
};

const render = (
  props: Partial<Parameters<typeof StoryDetail>[0]>,
  target = place,
) =>
  renderToStaticMarkup(
    <StoryDetail
      battles={[]}
      layout="panel"
      onAction={() => {}}
      open
      returnsFocus
      scope={scope}
      target={target}
      {...props}
    />,
  );

/* The head, up to the body's first words. */
const head = (markup: string) => markup.split("A side trip")[0]!;
const pin = 'data-drawn-icon="LocationIcon"';

describe("StoryDetail's head (#725)", () => {
  it("gives a place the map opened the pin, and no tick", () => {
    const markup = head(render({}));

    expect(markup).toContain(pin);
    expect(markup).not.toContain("passed");
  });

  it("gives a place step its tick where the pin would be", () => {
    const markup = head(
      render({
        tick: {
          reached: false,
          tick: { onToggle: () => {}, ticked: false },
        },
      }),
    );

    expect(markup).toContain('aria-label="Old Mansion passed"');
    expect(markup).toContain('aria-pressed="false"');
    expect(markup).not.toContain(pin);
  });

  it("says a step its milestone holds passed is passed, with nothing to press", () => {
    const markup = head(
      render({
        tick: { reached: true, tick: { onToggle: null, ticked: false } },
      }),
    );

    expect(markup).toContain("Passed");
    expect(markup).not.toContain("aria-pressed");
  });

  it("says the town a step is in as plain words", () => {
    const markup = head(render({ where: { label: "In Second City" } }));

    expect(markup).toContain("In Second City");
    expect(markup).not.toMatch(/<button[^>]*>In Second City/);
  });

  it("links a step the map draws to the map", () => {
    const markup = head(
      render({ where: { label: "See on the map", onSelect: () => {} } }),
    );

    expect(markup).toMatch(/<button[^>]*>See on the map/);
  });

  it("gives what a place's list opened the way back to that place", () => {
    const markup = head(
      render({
        back: { name: "Second City", onSelect: () => {} },
        where: { label: "In Second City" },
      }),
    );

    expect(markup).toContain("In Second City");
    /* Its way back stands where its mark would. */
    expect(markup).toContain(`id="${storyAccessBackId}"`);
    expect(markup).toContain('aria-label="Back to Second City"');
    expect(markup).not.toContain(pin);
  });

  it("says the routes an Underground Path joins, never as a link", () => {
    const markup = head(
      render(
        { where: { label: "See on the map", onSelect: () => {} } },
        {
          ...place,
          place: { id: 8, name: "Underground Path (Routes 7 and 8)" },
        },
      ),
    );

    expect(markup).toContain("In Routes 7 and 8");
    expect(markup).not.toContain("See on the map");
  });
});
