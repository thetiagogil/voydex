import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";

import { PokemonFields } from "./pokemon-fields";

const choices = {
  abilities: [{ label: "Blaze", value: "66" }],
  balls: [{ label: "Ultra Ball", value: "2" }],
  heldItems: [{ label: "Charcoal", value: "249" }],
  moves: [{ label: "Ember", value: "52" }],
  movesOnDevice: true,
  natures: [{ label: "Adamant", value: "3" }],
  teraTypes: [{ label: "Fire", value: "10" }],
};

const planOffers = {
  abilityId: true,
  gender: true,
  heldItemId: true,
  moveIds: true,
  natureId: true,
  notes: true,
};

const render = (props: Partial<ComponentProps<typeof PokemonFields>> = {}) =>
  renderToStaticMarkup(
    <PokemonFields
      change={() => {}}
      id="fields"
      offers={planOffers}
      state={{ choices, status: "ready" }}
      values={emptyPokemonFieldValues}
      {...props}
    />,
  );

/* The section titles and field labels, in the order they are drawn. */
const words = (html: string) =>
  [...html.matchAll(/<(?:h3|label)[^>]*>(.*?)<\/(?:h3|label)>/g)].map(
    ([, inside]) => inside.replace(/<[^>]*>/g, ""),
  );

describe("PokemonFields", () => {
  it("draws only what a Plan keeps, with no section left empty", () => {
    expect(words(render())).toEqual([
      "Moves",
      "Details",
      "Ability",
      "Nature",
      "Gender",
      "Held item",
      "Notes",
    ]);
  });

  it("draws what a first-generation game records", () => {
    expect(
      words(
        render({
          offers: {
            ballItemId: true,
            isShiny: true,
            level: true,
            metLevel: true,
            metLocation: true,
            moveIds: true,
            nickname: true,
            notes: true,
          },
        }),
      ),
    ).toEqual([
      "Who",
      "Nickname",
      "Level",
      "Shiny",
      "Moves",
      "Details",
      "Poké Ball",
      "Met location",
      "Met level",
      "Notes",
    ]);
  });

  it("leaves Details out when nothing in it is kept", () => {
    expect(words(render({ offers: { moveIds: true, notes: true } }))).toEqual([
      "Moves",
      "Notes",
    ]);
  });

  it("says once that lists load, beside what is already known", () => {
    const html = render({
      state: {
        choices: { abilities: choices.abilities, natures: choices.natures },
        status: "loading",
      },
    });

    expect(html.match(/Loading what it can have/g)).toHaveLength(1);
    expect(words(html)).toEqual([
      "Moves",
      "Details",
      "Ability",
      "Nature",
      "Gender",
      "Notes",
    ]);
  });

  it("says why the lists didn't load", () => {
    expect(
      render({
        state: {
          choices: {},
          message: "That game isn't here yet.",
          status: "error",
        },
      }),
    ).toContain("That game isn&#x27;t here yet.");
  });

  it("reads an empty choice as the place says it", () => {
    expect(render({ emptyLabel: "Any" })).toContain("Any");
    expect(render()).toContain("Not recorded");
  });
});
