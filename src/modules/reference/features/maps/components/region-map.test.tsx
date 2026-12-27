import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { joinMapDrawings } from "../data/region-map-drawing";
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

    /* The Names button is the only one. */
    expect(markup.match(/<button/g)).toHaveLength(1);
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

  describe("names", () => {
    it("are off at first, and still read to a screen reader", () => {
      const markup = render();

      expect(markup).toMatch(/aria-pressed="false"[^>]*>Names</);
      expect(markup).toMatch(/class="sr-only[^"]*">Far Cave</);
      expect(markup).toMatch(/class="sr-only[^"]*">First Town</);
    });

    it("show for where you are, the open place and the lit ones", () => {
      expect(
        render({
          here: { label: "you are here", node: <i>you</i>, slug: "cave" },
        }),
      ).not.toMatch(/class="sr-only[^"]*">Far Cave</);
      expect(render({ selectedSlug: "town" })).not.toMatch(
        /class="sr-only[^"]*">First Town</,
      );
      expect(render({ litSlugs: new Set(["cave"]) })).not.toMatch(
        /class="sr-only[^"]*">Far Cave</,
      );
    });
  });

  describe("towns and marks", () => {
    const towns: RegionMapData = {
      ...map,
      places: {
        city: { at: [2, 2], kind: "town", name: "Big City" },
        town: { at: [6, 6], kind: "town", name: "Small Town" },
      },
    };
    const views: RegionMapPlaceView[] = [
      { name: "Big City", slug: "city", walked: false },
      { name: "Small Town", slug: "town", walked: true },
    ];

    it("draws a city as buildings and a town as houses", () => {
      const markup = render({ map: towns }, views);

      expect(markup).toMatch(/data-map-town="city"[^>]*>\s*<svg[^>]*building/);
      expect(markup).toMatch(/data-map-town="town"[^>]*>\s*<svg[^>]*houses/);
    });

    it("shows a place's marks with no button for them", () => {
      const markup = render();

      expect(markup).toContain('aria-label="First Badge, recorded"');
      expect(markup).not.toContain("data-map-town");
      expect(markup).not.toContain(">Milestones<");
    });

    it("keeps the marks off the map until their button is on", () => {
      const markup = render({ marksName: "Milestones" });

      expect(markup).not.toContain('aria-label="First Badge, recorded"');
      expect(markup).toContain('data-map-town="town"');
      expect(markup).toMatch(/aria-pressed="false"[^>]*>Milestones</);
    });
  });

  it("gives a short road between two towns a spot of its own to tap", () => {
    const close: RegionMapData = {
      ...map,
      places: {
        east: { at: [5.9, 5], kind: "town", name: "East" },
        lane: {
          kind: "route",
          name: "Lane",
          roads: [
            [
              [5, 5],
              [5.9, 5],
            ],
          ],
        },
        "route-1": map.places["route-1"],
        town: map.places.town,
        west: { at: [5, 5], kind: "town", name: "West" },
      },
    };
    const html = render({ map: close }, [
      { name: "Lane", slug: "lane", walked: false },
      { name: "Route 1", slug: "route-1", walked: false },
    ]);

    expect(html).toContain('data-map-road-spot="lane"');
    expect(html).not.toContain('data-map-road-spot="route-1"');
  });

  it("keeps a place with a tip a button", () => {
    const markup = render({}, [
      { ...places[0], tip: <b>About the town</b> },
      { ...places[1], tip: <b>About the road</b> },
    ]);

    expect(markup).toContain('id="place-town"');
    expect(markup).toContain('aria-label="Route 1, passed"');
    expect(markup).not.toContain("About the");
  });

  describe("with two regions side by side", () => {
    const twoRegions: RegionMapData = {
      ...joinMapDrawings(map, {
        ...map,
        name: "Next",
        places: { harbour: { at: [3, 3], kind: "town", name: "Harbour" } },
      }),
      slug: "test",
      versionGroupSlugs: [],
    };
    const both: RegionMapPlaceView[] = [
      ...places,
      { name: "Harbour", slug: "harbour", walked: false },
    ];

    it("draws both, with a switch that slides from one to the other", () => {
      const markup = render({ map: twoRegions }, both);

      expect(markup).toContain('aria-label="Test map"');
      expect(markup).toContain('aria-label="Test map, its regions"');
      expect(markup).toContain('data-map-place="town"');
      expect(markup).toContain('data-map-place="harbour"');
      /* Each region as wide as the window, at least. */
      expect(markup).toContain("max(200%");
    });

    it("gives a map of one region no switch", () => {
      const markup = render();

      expect(markup).not.toContain("its regions");
      expect(markup).toContain("max(100%");
    });

    it("stands you once, on the region you are in", () => {
      const markup = render(
        {
          here: { label: "you are here", node: <i>you</i>, slug: "harbour" },
          map: twoRegions,
        },
        both,
      );

      expect(markup.match(/data-map-here=/g)).toHaveLength(1);
      expect(markup).toContain('data-map-here="harbour"');
    });

    it("counts each region's lit places on the switch", () => {
      const markup = render(
        { litSlugs: new Set(["harbour"]), map: twoRegions },
        both,
      );

      expect(markup).toMatch(/Test<[^>]*>0</);
      expect(markup).toMatch(/Next<[^>]*>1</);
    });

    it("shows a place only pointed at as open, in either region", () => {
      expect(
        render({ map: twoRegions, pointedSlug: "route-1" }, both),
      ).toContain('data-picked="route-1"');
      expect(
        render({ map: twoRegions, pointedSlug: "harbour" }, both),
      ).not.toMatch(/class="sr-only[^"]*">Harbour</);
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
