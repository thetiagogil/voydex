import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  badge,
  caught,
  contextByPlayId,
  day,
  moment,
  note,
} from "./home-activity-test-fixtures";

import {
  describeHomeActivityCount,
  HomeActivityDayTip,
} from "./home-activity-day-tip";

describe("describeHomeActivityCount", () => {
  it("names how many moments, and in how many Plays only when more than one", () => {
    expect(describeHomeActivityCount(day([caught]))).toBe("1 moment");
    expect(describeHomeActivityCount(day([badge, caught]))).toBe("2 moments");
    expect(describeHomeActivityCount(day([badge, note, caught]))).toBe(
      "3 moments in 2 Plays",
    );
  });
});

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

  it("never scrolls: a day it lists fits the tip", () => {
    expect(markup).not.toContain("tip-scroll");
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
    expect(busy.replace(/<[^>]+>/g, "")).toContain("Story 1, Team 7");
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

describe("HomeActivityDayTip on a day in many Plays", () => {
  /* Eight Plays with a moment each: five named, three counted. */
  const ids = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const many = renderToStaticMarkup(
    <HomeActivityDayTip
      contextByPlayId={{}}
      day={day(
        ids.map((id, index) => ({
          ...moment(`m-${id}`, "red", `1${index}:00`, {
            event_type_slug: "journal_note",
            play_id: id,
            title: "A note",
          }),
          playName: `Play ${id.toUpperCase()}`,
        })),
      )}
    />,
  );

  it("names the five Plays with the latest moments, then how many more", () => {
    for (const name of ["Play H", "Play G", "Play F", "Play E", "Play D"]) {
      expect(many).toContain(name);
    }
    for (const name of ["Play C", "Play B", "Play A"]) {
      expect(many).not.toContain(name);
    }
    expect(many).toContain("and 3 more Plays");
    expect(many).toContain("8 moments in 8 Plays");
  });
});
