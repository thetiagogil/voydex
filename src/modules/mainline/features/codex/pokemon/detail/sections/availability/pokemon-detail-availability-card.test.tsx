import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { kantoGen1Map } from "@/modules/reference/features/maps/data/kanto-gen-1-map";
import { Accordion } from "@/shared/components/ui/accordion";

import { PokemonDetailAvailabilityCard } from "./pokemon-detail-availability-card";
import type { PokemonDetailWhereToFindRow } from "./pokemon-detail-availability-display";

const wild = {
  detail: "Found in the wild in this game.",
  note: null,
  key: "Wild",
  label: "Native Encounter",
  saidByPlaces: true,
};

const places = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    finds: [
      {
        facts: [`Lv ${index + 2}`],
        key: "tall-grass:all",
        name: "Tall grass",
        order: 1,
        slug: "tall-grass",
      },
    ],
    key: `place-${index + 1}`,
    label: `Route ${index + 1}`,
    slug: `kanto-route-${index + 1}`,
    ways: [{ label: `Tall grass, Lv ${index + 2}`, slug: "tall-grass" }],
  }));

const row = (
  label: string,
  options: Partial<PokemonDetailWhereToFindRow> = {},
): PokemonDetailWhereToFindRow => ({
  cover: {
    coverImageUrl: null,
    gameName: `Pokémon ${label}`,
    gameSlug: label.toLowerCase().replaceAll(" ", "-"),
  },
  href: `/games/${label.toLowerCase().replaceAll(" ", "-")}`,
  key: `game-${label}`,
  label,
  map: null,
  missingLabel: "Not in this game",
  places: [],
  ways: [wild],
  ...options,
});

const swsh = {
  isOpen: true,
  rows: [
    row("Sword", { places: places(7) }),
    row("Shield", { places: places(7) }),
    row("The Isle of Armor", { cover: null, href: null, places: places(3) }),
  ],
};
const bdsp = {
  isOpen: false,
  rows: [
    row("Brilliant Diamond", { ways: [] }),
    row("Shining Pearl", { ways: [] }),
  ],
};

const render = (
  props: Partial<Parameters<typeof PokemonDetailAvailabilityCard>[0]> = {},
) =>
  renderToStaticMarkup(
    <PokemonDetailAvailabilityCard
      groups={[swsh, bdsp]}
      pokemon={{ imageUrl: null, name: "Abra", typeSlug: "psychic" }}
      scopeName="Generation VIII"
      {...props}
    />,
  ).replace(/<!-- -->/g, "");

/* The part of the card before the fold of the generation's other games. */
const beforeFold = (markup: string) =>
  markup.slice(0, markup.indexOf('id="where-to-find-other-games"'));

describe("PokemonDetailAvailabilityCard", () => {
  it("puts each way's icon beside its words, silent for a screen reader", () => {
    expect(render()).toMatch(
      /<svg[^>]*data-drawn-icon="TallGrassWayIcon"[^>]*aria-hidden="true"[^>]*>.*?<\/svg><\/span>Tall grass, Lv 2/,
    );
  });

  it("from 768px gives games that read the same one row, and names the games without it last", () => {
    const markup = render();
    const text = markup.replace(/<[^>]+>/g, "");

    expect(markup).toContain(">Sword</a> and <a");
    expect(markup).toContain(">The Isle of Armor<");
    expect(markup.match(/Route 7/g)).toHaveLength(1);
    expect(text).toContain("Not in Brilliant Diamond or Shining Pearl");
    expect(markup).not.toContain("Other Generation VIII games");
    expect(markup).not.toContain("inert");
  });

  it("from 768px leaves a wild encounter to its places, and never explains a way in general", () => {
    const markup = render();

    expect(markup).not.toContain("Native Encounter");
    expect(markup).not.toContain("Found in the wild in this game.");

    const noPlaces = render({
      groups: [{ isOpen: true, rows: [row("Sword")] }],
    });

    expect(noPlaces).toContain("Native Encounter");
    expect(noPlaces).not.toContain("Found in the wild in this game.");
  });

  it("from 768px keeps a game's own note on a way its places don't cover", () => {
    const gift = {
      detail: "Received after becoming Champion.",
      key: "Gift",
      label: "Gift",
      note: "Received after becoming Champion.",
      saidByPlaces: false,
    };

    for (const count of [0, 1]) {
      expect(
        render({
          groups: [
            {
              isOpen: true,
              rows: [row("Sword", { places: places(count), ways: [gift] })],
            },
          ],
        }),
      ).toContain("Received after becoming Champion.");
    }
  });

  it("from 768px keeps the games over an expansion that alone has it", () => {
    const text = render({
      groups: [
        {
          isOpen: true,
          rows: [
            row("Sword", { missingLabel: "Not in the base game", ways: [] }),
            row("Shield", { missingLabel: "Not in the base game", ways: [] }),
            row("The Isle of Armor", {
              cover: null,
              href: null,
              places: places(1),
            }),
          ],
        },
        bdsp,
      ],
    }).replace(/<[^>]+>/g, "");

    expect(text).toContain("Sword and ShieldNot in the base game");
    expect(text).toContain("The Isle of Armor");
    expect(text).toContain("Not in Brilliant Diamond or Shining Pearl");
    expect(text).not.toContain("Not in Sword");
  });

  it("from 768px lists a row's first eight places with Show all, and a row of nine whole", () => {
    const withPlaces = (count: number) =>
      render({
        groups: [
          { isOpen: true, rows: [row("Sword", { places: places(count) })] },
        ],
      });

    expect(withPlaces(9)).toContain("Route 9<");
    expect(withPlaces(9)).not.toContain("Show all");
    expect(withPlaces(10)).toContain("Route 8<");
    expect(withPlaces(10)).not.toContain("Route 9<");
    expect(withPlaces(10)).toContain(
      'Show all 10 places<span class="sr-only"> in Sword</span>',
    );
  });

  it("offers a game's map where it has one, named for a screen reader", () => {
    for (const compact of [false, true]) {
      const markup = render({
        compact,
        groups: [
          {
            isOpen: true,
            rows: [
              row("Yellow", { map: kantoGen1Map, places: places(2) }),
              row("Sword", { places: places(3) }),
            ],
          },
        ],
      });

      expect(markup.match(/See on the map/g)).toHaveLength(1);
      expect(markup.replace(/<[^>]+>/g, "")).toContain(
        "See on the map where it is found in Yellow",
      );
    }
  });

  it("says so when nothing is recorded", () => {
    for (const compact of [false, true]) {
      expect(
        render({ compact, groups: [{ isOpen: true, rows: [] }] }),
      ).toContain(
        "Where to find it in Generation VIII isn&#x27;t recorded yet.",
      );
    }
  });
});

describe("PokemonDetailAvailabilityCard on a phone", () => {
  it("leads with the game the entry is read in, its two versions as one row", () => {
    const shown = beforeFold(render({ compact: true }));

    expect(shown).toContain(">Sword</a> and <a");
    expect(shown).toContain(">Shield</a>");
    expect(shown).toContain(">The Isle of Armor<");
    expect(shown).not.toContain("Brilliant Diamond");
    /* The places say how it is met: a way met there goes unnamed. */
    expect(shown).not.toContain("Native Encounter");
  });

  it("lists each place on one line with how it is met, an expansion inside its games' block", () => {
    const shown = beforeFold(render({ compact: true }));

    expect(shown.replace(/<[^>]+>/g, "")).toContain(
      "Route 1, Tall grass, Lv 2",
    );
    expect(shown).toContain('<span class="font-bold">Route 1</span>');
    expect(shown).toContain('<div class="divide-line divide-y"><dl');
    /* No line between Sword and Shield and The Isle of Armor: one block. */
    expect(shown.match(/<dl /g)).toHaveLength(1);
    expect(shown).toMatch(
      /<dl class="py-4[^"]*">(?:(?!<\/dl>).)*>Shield<(?:(?!<\/dl>).)*>The Isle of Armor</,
    );
  });

  it("as a row is a card of its own that says its answer while closed", () => {
    const markup = renderToStaticMarkup(
      <Accordion>
        <PokemonDetailAvailabilityCard
          compact
          layout="row"
          groups={[swsh, bdsp]}
          pokemon={{ imageUrl: null, name: "Abra", typeSlug: "psychic" }}
          scopeName="Generation VIII"
        />
      </Accordion>,
    ).replace(/<!-- -->/g, "");

    expect(markup).toContain('data-slot="accordion-item"');
    expect(markup).toContain('id="where-to-find"');
    expect(markup.replace(/<[^>]+>/g, "")).toContain(
      "Sword and Shield, 7 places",
    );
    expect(markup.match(/data-slot="card"/g)).toHaveLength(1);
    /* Closed, its content isn't drawn. */
    expect(markup).not.toContain("Route 1<");
  });

  it("folds the generation's other games under one button", () => {
    const markup = render({ compact: true });

    expect(markup).toMatch(
      /<button[^>]*aria-expanded="false"[^>]*aria-controls="where-to-find-other-games"[^>]*>Other Generation VIII games/,
    );
    expect(markup).toMatch(/id="where-to-find-other-games" inert=""/);
    expect(
      markup.slice(markup.indexOf('id="where-to-find-other-games"')),
    ).toContain(">Brilliant Diamond</a> and <a");
  });

  it("lists a row's first two places with Show all, and a row of three whole", () => {
    const shown = beforeFold(render({ compact: true }));

    /* Sword and Shield: 7 places, cut. The Isle of Armor: 3, whole. */
    expect(shown.match(/Route 1</g)).toHaveLength(2);
    expect(shown.match(/Route 2</g)).toHaveLength(2);
    expect(shown.match(/Route 3</g)).toHaveLength(1);
    expect(shown).not.toContain("Route 4<");
    expect(shown.match(/Show all/g)).toHaveLength(1);
    expect(shown).toContain(
      'Show all 7 places<span class="sr-only"> in Sword and Shield</span>',
    );
  });

  it("leaves a way's line to the places, and keeps it for a way with none", () => {
    const shown = beforeFold(
      render({
        compact: true,
        groups: [
          {
            isOpen: true,
            rows: [
              row("Sword", { places: places(1) }),
              row("Shield", {
                ways: [
                  {
                    detail: "Trade it from Sword.",
                    note: null,
                    key: "Trade",
                    label: "Trade",
                    saidByPlaces: false,
                  },
                ],
              }),
            ],
          },
        ],
      }),
    );

    expect(shown).not.toContain("Found in the wild in this game.");
    expect(shown).toContain("Trade it from Sword.");
  });

  it("keeps a game's own note beside its places on a phone", () => {
    const markup = render({
      compact: true,
      groups: [
        {
          isOpen: true,
          rows: [
            row("Sword", {
              places: places(1),
              ways: [
                {
                  detail: "Received after becoming Champion.",
                  note: "Received after becoming Champion.",
                  key: "Gift",
                  label: "Gift",
                  saidByPlaces: false,
                },
                wild,
              ],
            }),
          ],
        },
      ],
    });

    expect(markup).toContain("Received after becoming Champion.");
    expect(markup).not.toContain("Found in the wild in this game.");
  });

  it("shows every game when the open one has no row to lead with", () => {
    const markup = render({
      compact: true,
      groups: [{ isOpen: true, rows: [] }, bdsp],
    });

    expect(markup).toContain(">Brilliant Diamond</a> and <a");
    expect(markup).not.toContain("Other Generation VIII games");
    expect(markup).not.toContain("inert");
  });

  it("says a game doesn't have it, stepped back", () => {
    const markup = render({
      compact: true,
      groups: [{ isOpen: true, rows: bdsp.rows }],
    });

    expect(markup).toContain("Not in this game");
    expect(markup).toContain("step-back");
  });
});
