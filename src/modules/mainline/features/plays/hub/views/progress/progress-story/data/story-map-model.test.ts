import { describe, expect, it } from "vitest";

import { regionMaps } from "@/modules/reference/features/maps/data/region-maps";
import type { RegionMap } from "@/modules/reference/features/maps/types";

import type {
  StoryMilestone,
  StoryPlace,
  StoryScope,
  StorySection,
} from "../types";
import {
  buildStoryMap,
  getStoryMapAccess,
  getStoryPlaceVisits,
  isStoryMapFirst,
} from "./story-map-model";
import type { StoryPlacePokemonGroup } from "./story-place-pokemon";

const town: StoryPlace = { id: 1, name: "First Town" };
const road: StoryPlace = { id: 2, name: "Route 1" };
const city: StoryPlace = { id: 3, name: "Second City" };
const gym: StoryPlace = { id: 4, name: "Second Gym" };
const tower: StoryPlace = { id: 5, name: "Old Tower" };
const cave: StoryPlace = { id: 6, name: "Far Cave" };
const tunnel: StoryPlace = { id: 7, name: "Tunnel" };

const slugs = new Map([
  [town.id, "first-town"],
  [road.id, "route-1"],
  [city.id, "second-city"],
  [gym.id, "second-gym"],
  [tower.id, "old-tower"],
  [cave.id, "far-cave"],
]);

const map: RegionMap = {
  frame: [0, 0, 10, 10],
  hills: [],
  land: [],
  name: "Test",
  places: {
    "far-cave": { at: [8, 8], kind: "spot", name: "Far Cave" },
    "first-town": { at: [1, 1], kind: "town", name: "First Town" },
    "old-tower": { inside: "second-city", kind: "inside" },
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
    "second-city": { at: [5, 1], kind: "town", name: "Second City" },
    "second-gym": { inside: "second-city", kind: "inside" },
  },
  slug: "test",
  trees: [],
  versionGroupSlugs: [],
  waves: [],
};

const milestone = (
  id: number,
  overrides: Partial<StoryMilestone> = {},
): StoryMilestone =>
  ({
    badge: null,
    id,
    isCompleted: false,
    name: `Milestone ${id}`,
    opensAfter: null,
    place: null,
    prerequisites: [],
    sequence: id,
    typeSlug: "story",
    ...overrides,
  }) as StoryMilestone;

const group = (formId: number): StoryPlacePokemonGroup => ({
  pokemon: [
    {
      formId,
      handover: null,
      levels: null,
      name: `Pokémon ${formId}`,
      slug: `pokemon-${formId}`,
      typeSlugs: [],
    },
  ],
  way: "Tall grass",
  waySlug: "tall-grass",
});

/* A story: leave the town, walk the road, win the gym in the city. */
const scope = ({
  milestones,
  placePokemon = [],
  steps = [town, road, city],
}: {
  milestones: StoryMilestone[];
  placePokemon?: [number, StoryPlacePokemonGroup[]][];
  steps?: StoryPlace[];
}): StoryScope => {
  const section: StorySection = {
    chapterKind: "main-story",
    completedCount: 0,
    id: 1,
    milestones,
    name: "Main Story",
    playsInAnyOrder: false,
    slug: "main-story",
    totalCount: milestones.length,
  };
  const last = milestones.at(-1)?.id ?? null;

  return {
    nextMilestone: milestones.find((item) => !item.isCompleted) ?? null,
    placePokemon: new Map(placePokemon),
    sections: [section],
    steps: steps.map((place, index) => ({
      battleId: null,
      id: index + 1,
      /* The road and the towns lead to the last milestone. */
      milestoneId: index === steps.length - 1 ? last : null,
      note: null,
      passed: false,
      place,
    })),
  } as unknown as StoryScope;
};

describe("buildStoryMap", () => {
  it("gives no map when a place of the story is not on any", () => {
    expect(
      buildStoryMap(
        scope({ milestones: [milestone(1, { place: gym })] }),
        new Map([...slugs, [town.id, "somewhere-else"]]),
        [map],
      ),
    ).toBeNull();
  });

  it("gathers a milestone inside a town onto the town", () => {
    const storyMap = buildStoryMap(
      scope({ milestones: [milestone(1, { place: gym })] }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places.map((place) => [
        place.slug,
        place.milestones.map((item) => item.id),
      ]),
    ).toEqual([
      ["first-town", []],
      ["route-1", []],
      ["second-city", [1]],
    ]);
    expect(storyMap?.slugsByPlaceId.get(gym.id)).toEqual(["second-city"]);
  });

  it("keeps a choice and a legendary off the map", () => {
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, { place: town, typeSlug: "decision" }),
          milestone(2, { place: gym, typeSlug: "legendary" }),
          milestone(3, { place: gym, typeSlug: "gym" }),
        ],
      }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places.flatMap((place) =>
        place.milestones.map((item) => item.id),
      ),
    ).toEqual([3]);
  });

  it("marks a place walked once a milestone there is recorded", () => {
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, { isCompleted: true, place: town }),
          milestone(2, { place: gym }),
        ],
      }),
      slugs,
      [map],
    );

    expect(storyMap?.places.map((place) => [place.slug, place.walked])).toEqual(
      [
        ["first-town", true],
        ["route-1", false],
        ["second-city", false],
      ],
    );
  });

  it("stands you at your next objective's place", () => {
    expect(
      buildStoryMap(
        scope({
          milestones: [
            milestone(1, { isCompleted: true, place: town }),
            milestone(2, { place: gym }),
          ],
        }),
        slugs,
        [map],
      )?.hereSlug,
    ).toBe("second-city");
  });

  it("stands you at the last recorded place once the story is done", () => {
    expect(
      buildStoryMap(
        scope({
          milestones: [
            milestone(1, { isCompleted: true, place: town }),
            milestone(2, { isCompleted: true, place: gym }),
          ],
        }),
        slugs,
        [map],
      )?.hereSlug,
    ).toBe("second-city");
  });

  it("opens a place with the visit the route has for it", () => {
    const storyMap = buildStoryMap(
      scope({ milestones: [milestone(1, { place: gym })] }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places.find((place) => place.slug === "route-1")?.entry?.place,
    ).toEqual(road);
  });

  it("draws a place only a milestone names, with no visit of its own", () => {
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, { place: gym }),
          milestone(2, { place: cave }),
        ],
      }),
      slugs,
      [map],
    );
    const drawn = storyMap?.places.find((place) => place.slug === "far-cave");

    expect(drawn?.entry).toBeNull();
    expect(drawn?.milestones.map((item) => item.id)).toEqual([2]);
  });

  it("lists a place inside a town that has Pokémon of its own", () => {
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, {
            badge: {
              name: "First Badge",
            } as unknown as StoryMilestone["badge"],
            place: gym,
          }),
          milestone(2, { place: tower }),
        ],
        placePokemon: [[tower.id, [group(92)]]],
      }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places
        .find((place) => place.slug === "second-city")
        ?.inner.map(({ place }) => place.name),
    ).toEqual(["Old Tower"]);
  });

  /* The S.S. Anne was missing from Vermilion City: only its captain is there. */
  it("lists a place inside a town for the milestone that happens there, but not a Gym", () => {
    const captain = milestone(2, { place: tower });
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, {
            badge: {
              name: "First Badge",
            } as unknown as StoryMilestone["badge"],
            place: gym,
          }),
          captain,
        ],
      }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places.find((place) => place.slug === "second-city")?.inner,
    ).toEqual([{ entry: null, milestone: captain, place: tower }]);
  });

  it("lists no place whose only moment is one you may skip", () => {
    const storyMap = buildStoryMap(
      scope({
        milestones: [
          milestone(1, { place: city }),
          milestone(2, { place: tower, typeSlug: "legendary" }),
        ],
      }),
      slugs,
      [map],
    );

    expect(
      storyMap?.places.find((place) => place.slug === "second-city")?.inner,
    ).toEqual([]);
  });
});

/* The Underground Path between Routes 5 and 6 opened from Route 5 only. */
describe("a place with two ways in", () => {
  const storyMap = buildStoryMap(
    scope({
      milestones: [milestone(1, { place: city })],
      steps: [town, tunnel, road, city],
    }),
    new Map([...slugs, [tunnel.id, "tunnel"]]),
    [
      {
        ...map,
        places: {
          ...map.places,
          tunnel: {
            alsoInside: "route-1",
            inside: "first-town",
            kind: "inside",
          },
        },
      },
    ],
  )!;

  it("is listed at both", () => {
    for (const place of [town, road]) {
      expect(
        getStoryMapAccess(storyMap, place.id)?.inner.map(
          (inner) => inner.place.name,
        ),
      ).toEqual(["Tunnel"]);
    }
  });

  it("goes back to the one you came from, else the first", () => {
    const getBack = (fromId?: number) =>
      getStoryMapAccess(storyMap, tunnel.id, fromId)?.within?.place;

    expect(getBack(road.id)).toEqual(road);
    expect(getBack(town.id)).toEqual(town);
    expect(getBack()).toEqual(town);
  });
});

describe("getStoryMapAccess", () => {
  const storyMap = buildStoryMap(
    scope({
      milestones: [
        milestone(1, { place: city }),
        milestone(2, { place: tower }),
      ],
      placePokemon: [[tower.id, [group(92)]]],
    }),
    slugs,
    [map],
  )!;

  it("lists what a town gives access to", () => {
    const access = getStoryMapAccess(storyMap, city.id);

    expect(access?.inner.map(({ place }) => place.name)).toEqual(["Old Tower"]);
    expect(access?.within).toBeNull();
  });

  it("gives a place inside a town the way back to it", () => {
    const access = getStoryMapAccess(storyMap, tower.id);

    expect(access?.inner).toEqual([]);
    expect(access?.within?.place.name).toBe("Second City");
  });

  it("gives nothing for a place the map does not have", () => {
    expect(getStoryMapAccess(storyMap, 99)).toBeNull();
  });
});

/* Route 1 opened from the map showed one of its visits as if it were the place. */
describe("getStoryPlaceVisits", () => {
  const build = (isCompleted: boolean) =>
    buildStoryMap(
      scope({
        milestones: [milestone(1, { isCompleted, place: gym })],
        steps: [town, road, town, road, city],
      }),
      slugs,
      [map],
    );

  it("lists every time the story comes to a place, the next one marked", () => {
    const storyMap = build(false);
    const found = storyMap ? getStoryPlaceVisits(storyMap, road.id) : null;

    expect(found?.visits.map((visit) => visit.state)).toEqual([
      "next",
      "later",
    ]);
    expect(new Set(found?.visits.map((visit) => visit.key)).size).toBe(2);
  });

  it("says a visit is passed once the milestone it leads to is recorded", () => {
    const storyMap = build(true);
    const found = storyMap ? getStoryPlaceVisits(storyMap, road.id) : null;

    expect(found?.visits.map((visit) => visit.state)).toEqual([
      "passed",
      "passed",
    ]);
  });

  it("gives nothing for a place the story comes to once, which opens as that visit", () => {
    const storyMap = build(false);

    expect(
      storyMap ? getStoryPlaceVisits(storyMap, city.id) : "none",
    ).toBeNull();
  });
});

describe("isStoryMapFirst", () => {
  const build = (drawing: RegionMap) =>
    buildStoryMap(
      scope({ milestones: [milestone(1, { place: city })] }),
      slugs,
      [drawing],
    );

  it("opens Story on a map drawn for its own generation", () => {
    expect(isStoryMapFirst(build({ ...map, look: "charted" }))).toBe(true);
  });

  it("keeps the list first on an older map, and with no map", () => {
    expect(isStoryMapFirst(build(map))).toBe(false);
    expect(isStoryMapFirst(null)).toBe(false);
  });

  it("is only Red, Blue and Yellow's Kanto so far", () => {
    expect(
      regionMaps
        .filter(({ look }) => look === "charted")
        .flatMap(({ versionGroupSlugs }) => versionGroupSlugs),
    ).toEqual(["rb", "yellow"]);
  });
});
