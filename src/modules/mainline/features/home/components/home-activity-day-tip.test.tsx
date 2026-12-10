import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { HomeActivityDay } from "@/modules/mainline/features/home/data/home-activity-model";
import type { HomeMoment } from "@/modules/mainline/features/home/types";
import type { MainlinePlayTimelineEvent } from "@/modules/mainline/features/plays/shared/types";

import {
  describeHomeActivityCount,
  HomeActivityDayTip,
} from "./home-activity-day-tip";

const plays = {
  blue: { gameName: "Pokémon Blue", playName: "Blue Nuzlocke" },
  red: { gameName: "Pokémon Red", playName: "Red run" },
};

const moment = (
  id: string,
  playId: keyof typeof plays,
  time: string,
  fields: Partial<Record<string, unknown>>,
): HomeMoment => ({
  coverImageUrl: null,
  event: {
    body: null,
    created_at: `2026-11-18T${time}:00Z`,
    event_id: id,
    event_type_name: null,
    happened_at: null,
    milestone_id: null,
    play_id: playId,
    pokemon_refs: [],
    timeline_order: 0,
    title: null,
    ...fields,
  } as unknown as MainlinePlayTimelineEvent,
  gameSlug: null,
  ...plays[playId],
});

const caught = moment("caught", "red", "09:00", {
  event_type_slug: "pokemon_added",
  pokemon_refs: [
    {
      form_id: 25,
      image_url: "https://assets.test/pikachu.webp",
      role: "subject",
      slug: "pikachu",
      species_name: "Pikachu",
    },
  ],
});
const badge = moment("badge", "red", "11:00", {
  event_type_slug: "story_milestone",
  milestone_id: 3,
  milestone_name: "Boulder Badge",
  title: "Boulder Badge",
});
const note = moment("note", "blue", "10:00", {
  event_type_slug: "journal_note",
  title: "Lost Rattata to a crit",
});

const day = (moments: HomeMoment[]): HomeActivityDay => ({
  count: moments.length,
  day: "2026-11-18",
  future: false,
  level: 2,
  moments,
});

describe("describeHomeActivityCount", () => {
  it("names how many moments, and in how many Plays only when more than one", () => {
    expect(describeHomeActivityCount(day([caught]))).toBe("1 moment");
    expect(describeHomeActivityCount(day([badge, caught]))).toBe("2 moments");
    expect(describeHomeActivityCount(day([badge, note, caught]))).toBe(
      "3 moments in 2 Plays",
    );
  });
});

/* What Red run knows: Brock's badge and Pikachu's type. */
const contextByPlayId = {
  red: {
    badgeByMilestoneId: [
      [
        3,
        {
          imageUrl: "https://assets.test/badges/boulder-badge.webp",
          type: "rock",
        },
      ],
    ],
    trophyMilestoneIds: [],
    typeSlugsByFormId: [[25, ["electric"]]],
  },
} satisfies Parameters<typeof HomeActivityDayTip>[0]["contextByPlayId"];

describe("HomeActivityDayTip", () => {
  const markup = renderToStaticMarkup(
    <HomeActivityDayTip
      contextByPlayId={contextByPlayId}
      day={day([badge, note, caught])}
    />,
  );

  it("heads the card with the day in full and how many moments", () => {
    expect(markup).toContain("Wed, Nov 18, 2026");
    expect(markup).toContain("3 moments in 2 Plays");
    /* The day in the app's blue: it is about no one type. */
    expect(markup).not.toContain("data-tint");
  });

  it("names every moment as its card does, under its Play, latest Play first", () => {
    const order = [
      "Red run",
      "Boulder Badge",
      "Pikachu was added to the team.",
      "Blue Nuzlocke",
      "“Lost Rattata to a crit”",
    ].map((text) => markup.indexOf(text));

    for (const index of order) expect(index).toBeGreaterThan(-1);
    expect(order).toEqual([...order].sort((left, right) => left - right));
    /* A line between the two Plays, and nothing left out. */
    expect(markup.match(/class="bg-line h-px"/g)).toHaveLength(1);
    expect(markup).not.toMatch(/\d+ more/);
  });

  it("draws each moment's medallion with what its Play knows, as History does", () => {
    expect(markup.match(/moment-ring-small/g)).toHaveLength(3);
    /* A gym's badge picture, a Pokémon on its type's tint. */
    expect(markup).toContain("https://assets.test/badges/boulder-badge.webp");
    expect(markup).toContain("https://assets.test/pikachu.webp");
    expect(markup).toContain("--type-electric");
    /* Inside a tip, the Pokémon opens no tip of its own. */
    expect(markup).not.toContain("tooltip-trigger");
  });

  it("draws a Play it knows nothing about with plain medallions", () => {
    const plain = renderToStaticMarkup(
      <HomeActivityDayTip contextByPlayId={{}} day={day([badge, caught])} />,
    );

    expect(plain).toContain("Boulder Badge");
    expect(plain).not.toContain("boulder-badge.webp");
    expect(plain).not.toContain("--type-electric");
  });

  it("scrolls inside the card when it runs long", () => {
    expect(markup).toContain('data-slot="tip-scroll"');
  });
});

describe("HomeActivityDayTip on a busy day", () => {
  /* Six moments in Red run on top of the three: nine in all. */
  const more = Array.from({ length: 6 }, (_, index) =>
    moment(`more-${index}`, "red", `0${index}:30`, {
      event_type_slug: "pokemon_evolved",
      pokemon_refs: [
        { form_id: 26, role: "from", slug: "pichu", species_name: "Pichu" },
        { form_id: 25, role: "to", slug: "pikachu", species_name: "Pikachu" },
      ],
    }),
  );
  const busy = renderToStaticMarkup(
    <HomeActivityDayTip
      contextByPlayId={contextByPlayId}
      day={day([badge, note, caught, ...more])}
    />,
  );

  it("gives each Play one row, its moments counted by kind, instead of listing them", () => {
    expect(busy).toContain("9 moments in 2 Plays");
    expect(busy).toContain("Red run");
    expect(busy).toContain("Story 1 · Team 7");
    expect(busy).toContain("Blue Nuzlocke");
    expect(busy).toContain("Notes 1");
    /* Each Play's own count, on a quiet chip. */
    expect(busy.match(/data-slot="tip-chip"[^>]*>(\d+)</g)).toEqual([
      expect.stringMatching(/>8<$/),
      expect.stringMatching(/>1<$/),
    ]);
    expect(busy).not.toContain("evolved from");
    expect(busy).not.toContain("moment-ring-small");
  });

  it("lists every moment one by one up to six", () => {
    const six = renderToStaticMarkup(
      <HomeActivityDayTip
        contextByPlayId={contextByPlayId}
        day={day([badge, note, caught, ...more.slice(0, 3)])}
      />,
    );

    expect(six.match(/moment-ring-small/g)).toHaveLength(6);
    expect(six).not.toContain("Team 4");
  });
});
