import { describe, expect, it } from "vitest";

import { catalogue } from "../data/catalogue";
import { searchCatalogue } from "./search-catalogue";

const find = (query: string) =>
  searchCatalogue(catalogue, query).map(({ entry }) => entry.id);

describe("searchCatalogue", () => {
  it.each([
    ["pick one of a few", "segmented-control"],
    ["remove a card", "corner-remove-button"],
    ["choose a date", "date-picker"],
    ["type a password", "password-input"],
    ["a list's search", "search-control"],
    ["a text field", "input"],
    ["empty list", "empty-state"],
    ["tabs", "segmented-control"],
    ["toggle", "switch"],
    ["modal", "overlay-dialog"],
    ["a toast notification", "toaster"],
    ["dropdown select", "select-control"],
  ])("finds the piece for a job: %s", (query, id) => {
    expect(find(query)[0]).toBe(id);
  });

  it("finds a component by its name, whole or in words", () => {
    expect(find("TextLink")[0]).toBe("text-link");
    expect(find("text link")[0]).toBe("text-link");
    expect(find("a button").slice(0, 3)).toEqual([
      "main-button",
      "button",
      "button-link",
    ]);
    /* One of the parts a row names. */
    expect(find("TipRow")[0]).toBe("tip-card");
  });

  it("finds a component by an option", () => {
    expect(find("aria-pressed")).toContain("button");
    expect(find("quiet-tabs")).toContain("segmented-control");
  });

  it("puts a part after the piece that draws it", () => {
    const sheets = find("sheet");

    expect(sheets[0]).toBe("overlay-sheet");
    expect(sheets.indexOf("sheet")).toBeGreaterThan(0);
    expect(find("a list's toolbar")[0]).toBe("filter-toolbar");
  });

  it("reads Pokémon with or without its accent", () => {
    expect(find("pokemon card")).toEqual(find("Pokémon card"));
  });

  it("finds nothing for words no row holds, or for none", () => {
    expect(find("zebra")).toEqual([]);
    expect(find("the of a")).toEqual([]);
    expect(find("  ")).toEqual([]);
  });
});
