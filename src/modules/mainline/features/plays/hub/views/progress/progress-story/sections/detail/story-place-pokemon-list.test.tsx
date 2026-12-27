import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { StoryHandover } from "../../data/story-place-pokemon";
import {
  getStoryHandoverSource,
  getStoryPokemonSets,
  StoryPokemonByWay,
} from "./story-place-pokemon-list";

const handover = (overrides: Partial<StoryHandover>): StoryHandover => ({
  condition: null,
  giver: null,
  heldItem: null,
  nickname: null,
  price: null,
  tradeFor: null,
  ...overrides,
});

describe("getStoryHandoverSource", () => {
  it("says who hands it over, the way it's handed over", () => {
    expect(
      getStoryHandoverSource("gift", handover({ giver: "Professor Oak" })),
    ).toBe("From Professor Oak");
    expect(
      getStoryHandoverSource(
        "fossil",
        handover({ giver: "A Cinnabar Lab scientist" }),
      ),
    ).toBe("Revived by a Cinnabar Lab scientist");
    expect(
      getStoryHandoverSource(
        "bought",
        handover({ giver: "The Magikarp salesman" }),
      ),
    ).toBe("Sold by the Magikarp salesman");
  });

  it("names a trade's ask, with the trader when there is one", () => {
    const abra = { name: "Abra", slug: "abra", typeSlugs: ["psychic"] };

    expect(
      getStoryHandoverSource(
        "trade",
        handover({ giver: "A boy in the trade house", tradeFor: abra }),
      ),
    ).toBe("Trade your Abra with a boy in the trade house");
    expect(getStoryHandoverSource("trade", handover({ tradeFor: abra }))).toBe(
      "Trade your Abra",
    );
    expect(getStoryHandoverSource("trade", handover({}))).toBeNull();
  });

  it("says nothing when nobody hands it over", () => {
    expect(getStoryHandoverSource("gift", handover({}))).toBeNull();
  });
});

const pokemon = (
  formId: number,
  name: string,
  overrides: Partial<StoryHandover> | null = null,
) => ({
  formId,
  handover: overrides ? handover(overrides) : null,
  levels: "Lv. 5",
  name,
  slug: name.toLowerCase(),
  typeSlugs: ["grass"],
});

describe("getStoryPokemonSets", () => {
  it("says who and when once for the Pokémon that share them", () => {
    const zinnia = {
      condition: "After you enter the Hall of Fame and meet Zinnia, pick one",
      giver: "Professor Birch",
    };

    expect(
      getStoryPokemonSets({
        pokemon: [
          pokemon(152, "Chikorita", zinnia),
          pokemon(155, "Cyndaquil", zinnia),
          pokemon(387, "Turtwig", {
            condition: "After the Delta Episode, pick one",
            giver: "Professor Birch",
          }),
        ],
        way: "Gift",
        waySlug: "gift",
      }).map((set) => [set.caption, set.pokemon.map((entry) => entry.name)]),
    ).toEqual([
      [
        "From Professor Birch. After you enter the Hall of Fame and meet Zinnia, pick one",
        ["Chikorita", "Cyndaquil"],
      ],
      ["From Professor Birch. After the Delta Episode, pick one", ["Turtwig"]],
    ]);
  });

  it("keeps a way met in the wild as one set without words", () => {
    expect(
      getStoryPokemonSets({
        pokemon: [pokemon(261, "Poochyena"), pokemon(263, "Zigzagoon")],
        way: "Tall grass",
        waySlug: "tall-grass",
      }).map((set) => [set.caption, set.pokemon.length]),
    ).toEqual([[null, 2]]);
  });
});

describe("StoryPokemonByWay", () => {
  it("shows a trade's nickname, held item, trader and when it's offered", () => {
    const html = renderToStaticMarkup(
      <StoryPokemonByWay
        groups={[
          {
            pokemon: [
              {
                formId: 8200,
                handover: handover({
                  condition: "After you beat Team Rocket",
                  giver: "Forest",
                  heldItem: "Metal Coat",
                  nickname: "MAGGIE",
                  tradeFor: {
                    name: "Dugtrio",
                    slug: "dugtrio",
                    typeSlugs: ["ground"],
                  },
                }),
                levels: null,
                name: "Magneton",
                slug: "magneton",
                typeSlugs: ["electric"],
              },
            ],
            way: "In-game trade",
            waySlug: "trade",
          },
        ]}
      />,
    );

    for (const text of [
      "In-game trade",
      "Magneton",
      "“MAGGIE”",
      "Holds Metal Coat",
      "Trade your Dugtrio with Forest. After you beat Team Rocket",
    ]) {
      expect(html).toContain(`>${text}<`);
    }
  });

  it("says a prize's cost before its level, as it belongs to the way", () => {
    const html = renderToStaticMarkup(
      <StoryPokemonByWay
        groups={[
          {
            pokemon: [
              {
                formId: 6300,
                handover: handover({
                  giver: "The Game Corner prize counter",
                  price: "230 coins",
                }),
                levels: "Lv. 15",
                name: "Abra",
                slug: "abra",
                typeSlugs: ["psychic"],
              },
            ],
            way: "Game Corner prize",
            waySlug: "prize",
          },
        ]}
      />,
    );

    expect(html.indexOf(">230 coins<")).toBeGreaterThan(-1);
    expect(html.indexOf(">230 coins<")).toBeLessThan(html.indexOf(">Lv. 15<"));
  });
});
