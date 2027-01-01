import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  getMapRoads,
  joinMapDrawings,
  mapRoadWidth,
} from "../data/region-map-drawing";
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

    /* The Names button is the only one: its icon for a phone, its word past it. */
    expect(markup.match(/<button/g)).toHaveLength(2);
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

  it("marks both roads a place with two ways in is entered from", () => {
    const markup = render({
      map: {
        ...map,
        places: {
          ...map.places,
          path: { alsoInside: "route-2", inside: "route-1", kind: "inside" },
        },
      },
      selectedSlug: "path",
    });

    expect(markup).toContain('data-picked="route-1"');
    expect(markup).toContain('data-picked="route-2"');
  });

  it("marks a name that stands over its road, to move it clear of the map's buttons", () => {
    const tag = (slug: string) =>
      render({ selectedSlug: slug }).match(
        new RegExp(`<span[^>]*data-map-tag="${slug}"[^>]*>`),
      )?.[0];

    /* Route 1 runs across, Route 2 down, with its name beside it. */
    expect(tag("route-1")).toContain('data-map-tag-over=""');
    expect(tag("route-1")).toContain("data-under:translate-y-2.5");
    expect(tag("route-2")).not.toContain("data-map-tag-over");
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

  /* The look every map moves to (#690). */
  describe("a charted map", () => {
    const charted: RegionMapData = {
      ...map,
      land: [
        [
          [0, 0],
          [9, 0],
          [9, 9],
        ],
      ],
      look: "charted",
      places: {
        ...map.places,
        city: { at: [5, 8], kind: "town", name: "Far City" },
        sea: {
          dots: true,
          kind: "route",
          name: "Route 3",
          roads: [
            [
              [5, 8],
              [8, 8],
            ],
          ],
        },
        wood: {
          at: [3, 5],
          ground: { at: [2.5, 5], size: [1, 1], trees: [[2.4, 5]] },
          kind: "spot",
          name: "Wood",
        },
      },
    };
    const shown: RegionMapPlaceView[] = [
      { name: "First Town", slug: "town", walked: true },
      { name: "Far City", slug: "city", walked: false },
      { name: "Route 1", slug: "route-1", walked: true },
      { name: "Route 3", slug: "sea", walked: false },
      { name: "Wood", slug: "wood", walked: false },
    ];
    const townBlock = (markup: string, slug: string) =>
      markup.match(
        new RegExp(
          `<span data-map-town="${slug}" class="([^"]*)" style="([^"]*)"`,
        ),
      );

    it("draws a town as a block, big for a city, blue once you've been there", () => {
      const markup = render({ map: charted }, shown);
      const [, townClasses, townStyle] = townBlock(markup, "town") ?? [];
      const [, cityClasses, cityStyle] = townBlock(markup, "city") ?? [];

      expect(townClasses).toContain("bg-progress");
      expect(cityClasses).toContain("bg-surface");
      /* A square is a tenth of the sheet: a town is 0.82 of one across, a city 1.36. */
      expect(townStyle).toContain("width:8.2cqw");
      expect(cityStyle).toContain("width:13.6cqw");
    });

    /* A see-through block showed the roads that end under it. */
    it("keeps a town's block solid while other places are lit", () => {
      const markup = render(
        { litSlugs: new Set(["route-1"]), map: charted },
        shown,
      );
      const [, classes] = townBlock(markup, "city") ?? [];

      expect(classes).toContain("grayscale");
      expect(classes).not.toContain("opacity-55");
    });

    it("draws a road grey until you walk it, and with no shore band round the land", () => {
      const markup = render({ map: charted }, shown);

      expect(markup).toContain("stroke-map-road");
      expect(markup).toContain('data-walked="route-1"');
      expect(markup).not.toContain("stroke-map-shore");
      expect(render({ map: { ...charted, look: undefined } }, shown)).toContain(
        "stroke-map-shore",
      );
    });

    it("draws high ground on the land, cut at its shore", () => {
      const markup = render(
        {
          map: {
            ...charted,
            uplands: [
              [
                [1, 0],
                [8, 0],
                [8, 4],
              ],
            ],
          },
        },
        shown,
      );
      const [, clip] = markup.match(/<g clip-path="url\(#([^)]+)\)">/) ?? [];

      expect(clip).toBeTruthy();
      expect(markup).toContain(`<clipPath id="${clip}">`);
      expect(markup.match(/fill-map-upland/g)).toHaveLength(1);
      expect(render({ map: charted }, shown)).not.toContain("fill-map-upland");
    });

    it("draws a forest's ground under its dot", () => {
      const markup = render({ map: charted }, shown);

      expect(markup).toContain('data-map-ground="wood"');
    });

    /* Viridian Forest's name lay on its trees. */
    it("stands a name past its place's ground, not on it", () => {
      const markup = render(
        {
          map: {
            ...charted,
            places: {
              ...charted.places,
              wood: {
                at: [3, 5],
                ground: { at: [2.5, 5], size: [1, 1], trees: [] },
                kind: "spot",
                label: "left",
                name: "Wood",
              },
            },
          },
        },
        shown,
      );

      /* The ground runs a square left of the dot: a tenth of the sheet. */
      expect(markup).toMatch(
        /style="margin-right:max\(1px, calc\(10cqw - 0\.625rem\)\)"><span[^>]*>Wood/,
      );
    });

    it("gives the League a town's block with a crown, and an open road a round end", () => {
      const markup = render(
        {
          map: {
            ...charted,
            places: {
              ...charted.places,
              league: {
                at: [1, 8],
                kind: "town",
                league: true,
                name: "High Plateau",
              },
              open: {
                kind: "route",
                name: "Route 4",
                roads: [
                  [
                    [5, 8],
                    [5, 9.5],
                  ],
                ],
              },
            },
          },
        },
        [
          ...shown,
          { name: "High Plateau", slug: "league", walked: false },
          { name: "Route 4", slug: "open", walked: false },
        ],
      );
      const [, , style] = townBlock(markup, "league") ?? [];

      expect(style).toContain("width:8.2cqw");
      expect(markup).toMatch(
        /data-map-town="league"[^>]*><svg[^>]*lucide-crown/,
      );
      expect(markup.match(/data-map-road-end="open"/g)).toHaveLength(1);
    });

    it("draws a charted map's open road as the road itself in red, with nothing round it", () => {
      const getPicked = (drawing: RegionMapData) =>
        render({ map: drawing, selectedSlug: "route-2" }, shown).match(
          /<g data-picked="route-2".*?<\/svg>/,
        )?.[0];
      const road = getMapRoads(charted).find(({ slug }) => slug === "route-2");

      expect(getPicked(map)).toContain('stroke-linecap="round"');
      expect(getPicked(map)).toContain('opacity="0.18"');
      /* Square ends, flush with what it meets: the same path as the road under it. */
      expect(getPicked(charted)).not.toContain('stroke-linecap="round"');
      expect(getPicked(charted)).toContain(
        `<path d="${road?.path}" class="stroke-action fill-none"`,
      );
      /* No glow and no white edge of its own. */
      expect(getPicked(charted)).not.toContain("opacity=");
      expect(getPicked(charted)).not.toContain("stroke-surface");
    });

    /* Route 22's light ran past its corner and over Route 23. */
    it("lights a charted map's road as the road itself, never past its ends", () => {
      const getLit = (drawing: RegionMapData, slug: string) =>
        render({ litSlugs: new Set([slug]), map: drawing }, shown).match(
          new RegExp(`<g data-lit="${slug}".*?</g>`),
        )?.[0];
      const getRoad = (slug: string) =>
        getMapRoads(charted).find((road) => road.slug === slug);

      expect(getLit(charted, "route-2")).toBe(
        `<g data-lit="route-2"><path d="${getRoad("route-2")?.path}" class="stroke-action-lit fill-none" stroke-width="${mapRoadWidth}"></path></g>`,
      );
      /* A way over the water stays dots. */
      expect(getLit(charted, "sea")).toContain(
        `d="${getRoad("sea")?.dotsPath}"`,
      );
      /* The first look keeps its soft edge. */
      expect(getLit(map, "route-2")).toContain('stroke-linecap="round"');
    });

    /* Route 9 into Route 10 showed a hairline where the two roads touched. */
    it("draws a charted map's roads as one shape, so no line shows where two touch", () => {
      const markup = render({ map: charted }, shown);
      const solid = getMapRoads(charted).filter((road) => !road.dots);
      const [, grey] =
        markup.match(/<path data-map-roads="" d="([^"]*)"/) ?? [];

      expect(solid.length).toBeGreaterThan(1);
      expect(grey).toBe(solid.map((road) => road.path).join(""));
      expect(markup).toContain(
        `<path d="${solid.map((road) => road.bedPath).join("")}" class="stroke-surface fill-none"`,
      );
      expect(markup.match(/class="stroke-map-road fill-none"/g)).toHaveLength(
        1,
      );
    });

    /* The open road was a little wider than the grey one it met, so the two looked out of line. */
    it("keeps a charted road one width, grey, walked or open", () => {
      const markup = render({ map: charted, selectedSlug: "route-2" }, shown);
      const widths = [
        ...markup.matchAll(
          /class="stroke-(?:map-road|progress|action) fill-none" stroke-width="([^"]*)"/g,
        ),
      ].map(([, width]) => width);

      expect(widths.length).toBeGreaterThanOrEqual(3);
      expect(new Set(widths).size).toBe(1);
    });

    it("stands you in the town you are in, in its picture's place", () => {
      const markup = render(
        {
          here: { label: "you are here", node: <i>you</i>, slug: "city" },
          map: {
            ...charted,
            places: {
              ...charted.places,
              city: {
                at: [5, 8],
                kind: "town",
                label: "above",
                name: "Far City",
              },
            },
          },
        },
        shown,
      );
      const [block] =
        markup.match(/data-map-town="city"[^>]*>.*?<\/span>/) ?? [];

      expect(block).toBeDefined();
      expect(block).not.toContain("<svg");
      expect(markup).toContain('data-map-here="city"');
      expect(markup.match(/data-map-here/g)).toHaveLength(1);
      expect(markup).toMatch(/bottom-full[^"]*"><span[^>]*>Far City/);
    });

    it("puts a picture on a town's corner until its marks are shown", () => {
      const places = [
        {
          corner: { label: "your next badge", node: <i>badge</i> },
          marks: [
            {
              key: "1",
              label: "Badge",
              node: <i>mark</i>,
              onSelect: () => {},
              selected: false,
            },
          ],
          name: "Far City",
          slug: "city",
          walked: false,
        },
      ];
      const markup = render({ map: charted, marksName: "Milestones" }, places);
      const withMarks = render({ map: charted }, places);

      expect(markup).toContain('data-map-corner="city"');
      expect(markup).toMatch(/your next badge/);
      expect(withMarks).not.toContain("data-map-corner");
      expect(withMarks).not.toMatch(/your next badge/);
    });

    it("stands a charted map's marks on the map itself, with no white tray", () => {
      const tray =
        /class="[^"]*\bbubble\b[^"]*"><button[^>]*aria-label="First Badge, recorded"/;

      expect(render({ map: charted })).toContain(
        'aria-label="First Badge, recorded"',
      );
      expect(render({ map: charted })).not.toMatch(tray);
      expect(render()).toMatch(tray);
    });

    it("joins a place's marks in one capsule, grey ahead and blue once you've been there", () => {
      const mark = (key: string) => ({
        key,
        label: key,
        node: <i>{key}</i>,
        onSelect: () => {},
        selected: false,
      });
      const group = (marks: string[], walked: boolean) =>
        render({ map: charted }, [
          { marks: marks.map(mark), name: "Far City", slug: "city", walked },
        ]).match(/<span data-map-marks="city" class="([^"]*)"/)?.[1];

      expect(group(["gym", "tower"], false)).toContain("bg-map-road");
      expect(group(["gym", "tower"], true)).toContain("bg-progress");
      expect(group(["gym", "tower"], true)).toContain("rounded-full");
      /* One mark stands alone: nothing to join. */
      expect(group(["gym"], true)).not.toContain("bg-progress");
      expect(group(["gym"], false)).not.toContain("bg-map-road");
    });

    it("opens a cave without its way there, and joins one's two mouths", () => {
      const cave = (more: object): RegionMapData => ({
        ...charted,
        places: {
          ...charted.places,
          wood: { at: [2, 2], kind: "spot", name: "Cave", ...more },
        },
      });
      const open = (more: object) =>
        render({ map: cave(more), selectedSlug: "wood" }, shown);
      const way = [
        [
          [2, 2],
          [4, 2],
        ],
      ];

      expect(open({ dots: true, roads: way })).not.toContain("data-picked");
      expect(open({ doors: [[4, 2]], dots: true, roads: way })).toContain(
        'data-picked="wood"',
      );
      expect(open({ doors: [[4, 4]] })).toContain(
        'data-map-underground="wood"',
      );
      expect(render({ map: cave({ doors: [[4, 4]] }) }, shown)).not.toContain(
        "data-map-underground",
      );
    });

    it("stands you on a place that is no town, in red once it is open", () => {
      const props = {
        here: { label: "you are here", node: <i>you</i>, slug: "wood" },
        map: charted,
      };
      const you = /data-map-here="wood" class="[^"]*outline-action/;

      expect(render(props, shown)).toContain('data-map-here="wood"');
      expect(render(props, shown)).not.toMatch(you);
      expect(render({ ...props, selectedSlug: "wood" }, shown)).toMatch(you);
    });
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

  it("lays a short road's spot over the towns' reach and under their names and pictures", () => {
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
        west: { at: [5, 5], kind: "town", name: "West" },
      },
    };
    const getClassNames = (markup: string) =>
      [...markup.matchAll(/class="([^"]*)"/g)].map(([, value]) => value);
    const html = render({ map: close }, [
      { name: "West", slug: "west", walked: false },
      { name: "Lane", slug: "lane", walked: false },
    ]);
    const [, town] = html.split('data-map-place="west"');
    const toName = town.split('data-map-name="west"')[0];
    const [box, inner, button] = getClassNames(toName);
    const picture = toName.split('data-map-town="west"')[1];

    /* A layer on the box would hold the reach and the name together. */
    for (const className of [box, inner]) {
      expect(className).not.toMatch(/(^|\s)-?(z|translate|scale)-/);
    }

    expect(button).toContain("after:z-1 ");
    /* It would lift the reach too, while the town has the focus. */
    expect(button).not.toContain("focus-ring");
    expect(
      getClassNames(html.split('data-map-road-spot="lane"')[1])[0],
    ).toMatch(/\bz-5\b/);
    expect(getClassNames(picture)[0]).toMatch(/\bz-10\b/);
    expect(getClassNames(toName).at(-1)).toMatch(/\bz-10\b/);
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

  it("gives Names and the marks an icon button each for a phone's width", () => {
    const markup = render({ marksName: "Milestones" });

    expect(markup).toMatch(/<button[^>]*aria-label="Names"[^>]*>\s*<svg/);
    expect(markup).toMatch(/<button[^>]*aria-label="Milestones"[^>]*>\s*<svg/);
    expect(markup).toContain(">Names</button>");
    expect(markup).toContain(">Milestones</button>");
  });

  it("names what is inside a town on a tag under it", () => {
    expect(
      render({}, [
        {
          ...places[0],
          tags: [{ key: "tower", label: "Old Tower" }],
        },
      ]),
    ).toContain("Old Tower</span>");
  });
});
