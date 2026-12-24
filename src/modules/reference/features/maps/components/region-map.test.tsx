import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { RegionMap as RegionMapData } from "../types";
import { RegionMap, type RegionMapPlaceView } from "./region-map";

const map: RegionMapData = {
  frame: [0, 0, 10, 10],
  hills: [],
  land: [],
  name: "Test",
  places: {
    cave: { at: [8, 8], kind: "spot", name: "Cave" },
    "route-1": {
      kind: "route",
      name: "Route 1",
      roads: [
        [
          [1, 1],
          [5, 1],
        ],
      ],
    },
    "route-2": {
      kind: "route",
      name: "Route 2",
      roads: [
        [
          [5, 1],
          [5, 8],
        ],
      ],
    },
    town: { at: [1, 1], kind: "town", name: "Town" },
    tunnel: {
      kind: "tunnel",
      name: "Tunnel",
      roads: [
        [
          [1, 1],
          [1, 8],
        ],
      ],
    },
  },
  slug: "test",
  trees: [],
  versionGroupSlugs: [],
  waves: [],
};

const places: RegionMapPlaceView[] = [
  {
    id: "place-town",
    marks: [
      {
        key: "badge",
        label: "First Badge, recorded",
        node: <i>badge</i>,
        onSelect: () => {},
        selected: false,
      },
    ],
    name: "First Town",
    slug: "town",
    walked: true,
  },
  { name: "Route 1", slug: "route-1", walked: true },
  { name: "Route 2", slug: "route-2", walked: false },
  { name: "Far Cave", slug: "cave", walked: false },
];

const render = (
  props: Partial<Parameters<typeof RegionMap>[0]> = {},
  shown = places,
) =>
  renderToStaticMarkup(
    <RegionMap
      label="Test map"
      map={map}
      onPlaceSelect={() => {}}
      places={shown}
      selectedSlug={null}
      {...props}
    />,
  );

describe("RegionMap", () => {
  it("names the map and makes each place of the story a button", () => {
    const markup = render();

    expect(markup).toContain('aria-label="Test map"');
    expect(markup).toContain('aria-label="Route 1, passed"');
    expect(markup).toContain('aria-label="Route 2"');
    expect(markup).toContain('aria-label="First Badge, recorded"');
    expect(markup).toContain("Far Cave");
  });

  it("draws the roads you've walked in blue and leaves the rest white", () => {
    const markup = render();

    expect(markup).toContain('data-walked="route-1"');
    expect(markup).not.toContain('data-walked="route-2"');
  });

  it("draws a plain place with its name and no button", () => {
    const markup = render(
      {},
      places.map(({ id, name, slug, walked }) => ({
        id,
        name,
        plain: true,
        slug,
        walked,
      })),
    );

    expect(markup).not.toContain("<button");
    expect(markup).toContain("First Town");
    expect(markup).toContain("Far Cave");
  });

  it("leaves a place the story doesn't name without a button", () => {
    expect(render()).not.toContain('data-map-place="tunnel"');
  });

  it("marks the open road and wears its name", () => {
    const markup = render({ selectedSlug: "route-2" });

    expect(markup).toContain('data-picked="route-2"');
    expect(markup).toContain('data-map-tag="route-2"');
    expect(markup).not.toContain('data-map-tag="route-1"');
  });

  it("lights a Pokémon's places and names the lit roads", () => {
    const markup = render({ litSlugs: new Set(["route-1", "cave"]) });

    expect(markup).toContain('data-lit="route-1"');
    expect(markup).toContain('data-lit="cave"');
    expect(markup).not.toContain('data-lit="route-2"');
    expect(markup).toContain('data-map-tag="route-1"');
  });

  it("drops the lit roads' names once they would crowd", () => {
    const many = Array.from({ length: 9 }, (_, index) => `road-${index}`);
    const crowded: RegionMapData = {
      ...map,
      places: Object.fromEntries(
        many.map((slug, index) => [
          slug,
          {
            kind: "route" as const,
            name: slug,
            roads: [
              [
                [1, index + 0.5],
                [9, index + 0.5],
              ],
            ],
          },
        ]),
      ),
    };

    expect(
      render(
        { litSlugs: new Set(many), map: crowded },
        many.map((slug) => ({ name: slug, slug, walked: false })),
      ),
    ).not.toContain("data-map-tag");
  });

  it("stands you over the place you are at and says so on it", () => {
    const markup = render({
      here: { label: "you are here", node: <i>you</i>, slug: "cave" },
    });

    expect(markup).toContain('data-map-here="cave"');
    expect(markup).toContain("Far Cave<span");
    expect(markup).toContain(", you are here");
  });

  describe("with a second page", () => {
    const twoPages: RegionMapData = {
      ...map,
      more: [
        {
          ...map,
          name: "Next",
          places: { harbour: { at: [3, 3], kind: "town", name: "Harbour" } },
        },
      ],
    };
    const both: RegionMapPlaceView[] = [
      ...places,
      { name: "Harbour", slug: "harbour", walked: false },
    ];

    it("opens on the first page, with a switch between the two", () => {
      const markup = render({ map: twoPages }, both);

      expect(markup).toContain('aria-label="Test map, Test"');
      expect(markup).toContain('aria-label="Test map, its regions"');
      expect(markup).toContain('data-map-place="town"');
      expect(markup).not.toContain('data-map-place="harbour"');
    });

    it("gives a map of one page no switch", () => {
      expect(render()).not.toContain("its regions");
    });

    it("opens on the page you are on, and stands you on that page only", () => {
      const here = { label: "you are here", node: <i>you</i>, slug: "harbour" };
      const markup = render({ here, map: twoPages }, both);

      expect(markup).toContain('aria-label="Test map, Next"');
      expect(markup).toContain('data-map-here="harbour"');
      expect(markup).not.toContain('data-map-place="town"');
      expect(
        render({ here: { ...here, slug: "cave" }, map: twoPages }, both),
      ).not.toContain('data-map-place="harbour"');
    });

    it("opens on the open place's page before yours", () => {
      expect(
        render(
          {
            here: { label: "you are here", node: <i>you</i>, slug: "cave" },
            map: twoPages,
            selectedSlug: "harbour",
          },
          both,
        ),
      ).toContain('aria-label="Test map, Next"');
    });

    it("opens on the first page with a lit place and counts them on the switch", () => {
      const markup = render(
        { litSlugs: new Set(["harbour"]), map: twoPages },
        both,
      );

      expect(markup).toContain('aria-label="Test map, Next"');
      expect(markup).toMatch(/Test<[^>]*>0</);
      expect(markup).toMatch(/Next<[^>]*>1</);
    });

    it("never turns the page for a place only pointed at", () => {
      const markup = render({ map: twoPages, pointedSlug: "harbour" }, both);

      expect(markup).toContain('aria-label="Test map, Test"');
      expect(markup).not.toContain("data-picked");
      expect(render({ map: twoPages, pointedSlug: "route-1" }, both)).toContain(
        'data-picked="route-1"',
      );
    });
  });

  it("opens what is inside a town from its tags", () => {
    expect(
      render({}, [
        {
          ...places[0],
          tags: [{ key: "tower", label: "Old Tower", onSelect: () => {} }],
        },
      ]),
    ).toContain("Old Tower</button>");
  });
});
