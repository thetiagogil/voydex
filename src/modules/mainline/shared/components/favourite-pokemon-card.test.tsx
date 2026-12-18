import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { FavouritePokemon } from "@/modules/mainline/shared/data/favourite-pokemon-model";
import type { TrainerPokemonEntry } from "@/modules/mainline/shared/data/trainer-pokemon-model";

import { FavouritePokemonCard } from "./favourite-pokemon-card";

const owned = {
  playIds: ["a", "b", "c"],
  speciesId: 445,
} as TrainerPokemonEntry;

const favourite = (
  given: Partial<FavouritePokemon> = {},
): FavouritePokemon => ({
  codexHref: "/app/codex/pokemon/garchomp",
  evolutionFamilyId: 340,
  favouritedAt: "2026-11-01T00:00:00Z",
  formId: 445,
  imageUrl: null,
  name: "Garchomp",
  nationalNumber: 445,
  owned: null,
  speciesId: 445,
  speciesSlug: "garchomp",
  types: [{ name: "Dragon", slug: "dragon" }],
  ...given,
});

describe("FavouritePokemonCard", () => {
  it("is the card of yours, in its type's colour with its Plays, once it joined a team", () => {
    const markup = renderToStaticMarkup(
      <FavouritePokemonCard
        favourite={favourite({ owned })}
        onOpen={() => undefined}
      />,
    );

    expect(markup).toContain("card-frame");
    expect(markup).not.toContain("plain-card");
    expect(markup).toContain("card-tilt");
    expect(markup).toContain("3 Plays");
    /* It opens its Plays in place. */
    expect(markup).toMatch(/^<button/);
  });

  it("is the same card in white while it was never on a team, opening the same sheet", () => {
    let opened: TrainerPokemonEntry | null = null;
    const element = FavouritePokemonCard({
      favourite: favourite(),
      onOpen: (entry) => {
        opened = entry;
      },
    });
    const markup = renderToStaticMarkup(element);

    expect(markup).toContain("plain-card");
    expect(markup).not.toContain("card-frame");
    expect(markup).toContain("0 Plays");
    /* One kind of card does one thing: it opens its sheet, never the Codex. */
    expect(markup).toMatch(/^<button/);
    expect(markup).not.toContain("href=");
    /* Only a card of yours tilts toward the pointer. */
    expect(markup).not.toContain("card-tilt");

    element.props.onClick();
    expect(opened).toMatchObject({
      name: "Garchomp",
      playIds: [],
      speciesSlug: "garchomp",
    });
  });

  it("opens its sheet on every page, the small card on Home too", () => {
    let opened: TrainerPokemonEntry | null = null;
    const element = FavouritePokemonCard({
      favourite: favourite({ owned }),
      onOpen: (entry) => {
        opened = entry;
      },
      size: "sm",
    });
    const markup = renderToStaticMarkup(element);

    expect(markup).toMatch(/^<button/);
    expect(markup).not.toContain('href="/app/codex/pokemon/garchomp"');
    expect(markup).toContain("card-frame");
    /* A small card's top line holds its Plays alone. */
    expect(markup).toContain("3 Plays");
    expect(markup).not.toContain("#445");

    element.props.onClick();
    expect(opened).toBe(owned);
  });
});
