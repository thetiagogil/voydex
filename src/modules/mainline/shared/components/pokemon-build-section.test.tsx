import type { ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  hasPokemonBuild,
  PokemonBuildSection,
  type PokemonBuildValues,
} from "./pokemon-build-section";

const empty: PokemonBuildValues = {
  abilityId: "",
  gender: "any",
  heldItemId: "",
  moveIds: ["", "", "", ""],
  natureId: "",
};

const allOffered = {
  ability: true,
  gender: true,
  heldItem: true,
  nature: true,
};

const ready = {
  choices: {
    abilities: [{ label: "Blaze", value: "66" }],
    heldItems: [{ label: "Charcoal", value: "249" }],
    moves: [{ label: "Ember", value: "52" }],
    movesOnDevice: true,
    natures: [{ label: "Adamant", value: "3" }],
  },
  status: "ready" as const,
};

const render = (
  props: Partial<ComponentProps<typeof PokemonBuildSection>> = {},
) =>
  renderToStaticMarkup(
    <PokemonBuildSection
      choices={ready}
      emptyLabel="Any"
      emptyMoveLabel="Any move"
      gameName="Sword / Shield"
      id="build"
      offers={allOffered}
      onChange={() => {}}
      onOpen={() => {}}
      onRemove={() => {}}
      open={false}
      values={empty}
      {...props}
    />,
  );

describe("hasPokemonBuild", () => {
  it("is empty until a field or a move is picked", () => {
    expect(hasPokemonBuild(empty)).toBe(false);
    expect(hasPokemonBuild({ ...empty, natureId: "3" })).toBe(true);
    expect(hasPokemonBuild({ ...empty, gender: "female" })).toBe(true);
    expect(hasPokemonBuild({ ...empty, moveIds: ["", "", "52", ""] })).toBe(
      true,
    );
  });
});

describe("PokemonBuildSection", () => {
  it("folds an empty build into one row naming what the game offers", () => {
    const html = render({
      offers: { ability: true, gender: false, heldItem: true, nature: false },
    });

    expect(html).toContain("Add build details");
    expect(html).toContain("Optional: ability, held item and moves");
    expect(html).not.toContain("Build</h3>");
    expect(html).not.toContain('aria-label="Ability"');
  });

  it("opens in place with the game's fields and four moves", () => {
    const html = render({ open: true });

    expect(html).toContain("Build</h3>");
    expect(html).toContain("What Sword / Shield lets you choose");
    expect(html).not.toContain("Add build details");

    for (const label of ["Ability", "Nature", "Gender", "Held item"]) {
      expect(html).toContain(`aria-label="${label}"`);
    }

    for (const slot of [1, 2, 3, 4]) {
      expect(html).toContain(`aria-label="Move ${slot}: Any move"`);
    }

    /* Nothing picked yet, so nothing to remove. */
    expect(html).not.toContain("Remove build");
  });

  it("leaves out what the game doesn't have, and says so", () => {
    const html = render({
      gameName: "Red / Blue",
      offers: { ability: false, gender: false, heldItem: false, nature: false },
      open: true,
    });

    expect(html).not.toMatch(/aria-label="(Ability|Nature|Gender|Held item)"/);
    expect(html).toContain('aria-label="Move 1: Any move"');
    expect(html).toContain(
      "abilities, natures and held items don&#x27;t exist in Red / Blue",
    );
  });

  it("stays open with Remove build once anything is picked", () => {
    const html = render({ values: { ...empty, abilityId: "66" } });

    expect(html).toContain("Build</h3>");
    expect(html).toContain("Remove build");
  });

  it("reads in a Play's words: Not recorded and empty move slots", () => {
    const html = render({
      emptyLabel: "Not recorded",
      emptyMoveLabel: "Empty move slot",
      open: true,
    });

    expect(html).toContain("Not recorded");
    expect(html).toContain('aria-label="Move 1: Empty move slot"');
  });

  it("shows a loading mark, then a load error, in place of the fields", () => {
    expect(render({ choices: { status: "loading" }, open: true })).toContain(
      "Loading what it can have",
    );
    expect(
      render({
        choices: { message: "That Pokémon isn't here.", status: "error" },
        open: true,
      }),
    ).toContain("That Pokémon isn");
  });

  it("offers nothing to open on a locked Plan with no build", () => {
    expect(render({ readOnly: true })).toBe("");
    expect(
      render({ readOnly: true, values: { ...empty, natureId: "3" } }),
    ).not.toContain("Remove build");
  });

  it("shows abilities and natures it already knows while the rest loads, or fails", () => {
    const known = {
      abilities: [{ label: "Blaze", value: "66" }],
      natures: [{ label: "Adamant", value: "3" }],
    };

    for (const choices of [
      { status: "loading" as const },
      { message: "That game isn't here yet.", status: "error" as const },
    ]) {
      const html = render({
        choices,
        known,
        open: true,
        values: { ...empty, abilityId: "66" },
      });

      expect(html).toContain('aria-label="Ability"');
      expect(html).toContain('aria-label="Nature"');
      expect(html).toContain('aria-label="Gender"');
      expect(html).toContain("Blaze");
      expect(html).not.toContain('aria-label="Held item"');
      expect(html).not.toContain('aria-label="Move 1');
    }
  });

  it("waits for abilities and natures that load with the rest", () => {
    const html = render({
      choices: { status: "loading" },
      offers: { ...allOffered, gender: false },
      open: true,
    });

    expect(html).toContain("Loading what it can have");
    expect(html).not.toContain('aria-label="Ability"');
  });
});
