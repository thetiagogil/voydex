import { describe, expect, it } from "vitest";

import {
  findSearchWord,
  getSearchSlips,
  joinSearchRanges,
  matchSearchText,
  prepareSearchQuery,
  prepareSearchText,
} from "@/shared/utils/search-match";

const match = (name: string, typed: string) =>
  matchSearchText(prepareSearchText(name), prepareSearchQuery(typed));

/* The letters a hit marks, as the name shows them. */
const marked = (name: string, typed: string) =>
  match(name, typed)?.ranges.map(([start, end]) => name.slice(start, end));

const slips = (name: string, typed: string) =>
  getSearchSlips(prepareSearchText(name), prepareSearchQuery(typed));

describe("prepareSearchText", () => {
  it("reads a name without case, accents or signs", () => {
    expect(prepareSearchText("Flabébé").folded).toBe("flabebe");
    expect(prepareSearchText("Farfetch'd").folded).toBe("farfetchd");
    expect(prepareSearchText("Mr. Mime").folded).toBe("mr mime");
    expect(prepareSearchText("Ho-Oh").folded).toBe("ho oh");
    expect(prepareSearchText("Type: Null").folded).toBe("type null");
    expect(prepareSearchText("Nidoran♀").folded).toBe("nidoran");
    expect(prepareSearchText("Sword / Shield").folded).toBe("sword shield");
    expect(prepareSearchText("  Pikachu (Original Cap) ").folded).toBe(
      "pikachu original cap",
    );
  });

  it("reads what was typed as its words", () => {
    expect(prepareSearchQuery("  Mr.  mime ").words).toEqual(["mr", "mime"]);
    expect(prepareSearchQuery(" ?! ").words).toEqual([]);
  });
});

describe("matchSearchText", () => {
  it("grades the whole name, its start, a word's start and inside a word", () => {
    expect(match("Mew", "mew")?.grade).toBe(0);
    expect(match("Mewtwo", "mew")?.grade).toBe(1);
    expect(match("Sword / Shield", "shield")?.grade).toBe(2);
    expect(match("Charizard", "zard")?.grade).toBe(3);
  });

  it("needs every typed word, in any order", () => {
    expect(match("Sword nuzlocke", "nuz sw")?.grade).toBe(2);
    expect(match("Sword nuzlocke", "sword shield")).toBeNull();
  });

  it("finds nothing for an empty search", () => {
    expect(match("Mew", "  ")).toBeNull();
  });

  it("leaves one or two letters inside a word alone", () => {
    expect(match("Charizard", "za")).toBeNull();
    expect(match("Zapdos", "za")?.grade).toBe(1);
  });

  it("marks the name's own letters, signs and accents included", () => {
    expect(marked("Farfetch'd", "farfetchd")).toEqual(["Farfetch'd"]);
    expect(marked("Flabébé", "flabe")).toEqual(["Flabé"]);
    expect(marked("Mr. Mime", "mime mr")).toEqual(["Mr", "Mime"]);
    expect(marked("Ho-Oh", "ho oh")).toEqual(["Ho-Oh"]);
    expect(marked("Charizard", "zard")).toEqual(["zard"]);
  });
});

describe("findSearchWord", () => {
  it("prefers the start of a word to the inside of an earlier one", () => {
    const found = findSearchWord(prepareSearchText("Alolan Lanturn"), "lan");

    expect(found).toEqual({ atWordStart: true, range: [7, 10] });
  });
});

describe("joinSearchRanges", () => {
  it("sorts ranges and joins the ones that touch", () => {
    expect(
      joinSearchRanges([
        [6, 9],
        [0, 3],
        [3, 5],
      ]),
    ).toEqual([
      [0, 5],
      [6, 9],
    ]);
  });
});

describe("getSearchSlips", () => {
  it("counts a wrong, missing, extra or swapped letter as one slip", () => {
    expect(slips("Charizard", "charzard")).toBe(1);
    expect(slips("Pikachu", "pikahcu")).toBe(1);
    expect(slips("Pikachu", "pikachoo")).toBe(2);
    expect(slips("Bulbasaur", "bulbasuar")).toBe(1);
  });

  it("reads a slip in a name's start or in one of its words", () => {
    expect(slips("Charizard", "charzar")).toBe(1);
    expect(slips("Sword / Shield", "sheild")).toBe(1);
  });

  it("allows none under four letters, one under eight, two from there", () => {
    expect(slips("Mew", "mww")).toBeNull();
    expect(slips("Eevee", "eevie")).toBe(1);
    expect(slips("Pikachu", "pikaxxu")).toBeNull();
    expect(slips("Charizard", "charxxard")).toBe(2);
  });

  it("never takes a different first letter for a slip", () => {
    expect(slips("Charizard", "sharizard")).toBeNull();
  });
});
