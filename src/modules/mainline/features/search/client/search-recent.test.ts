import { describe, expect, it } from "vitest";

import { parseSearchRecent, withSearchRecent } from "./search-recent";

describe("parseSearchRecent", () => {
  it("reads the stored keys", () => {
    expect(parseSearchRecent('["pokemon:mew","play:1"]')).toEqual([
      "pokemon:mew",
      "play:1",
    ]);
  });

  it("reads nothing from an empty or broken store", () => {
    expect(parseSearchRecent(null)).toEqual([]);
    expect(parseSearchRecent("{")).toEqual([]);
    expect(parseSearchRecent('{"a":1}')).toEqual([]);
    expect(parseSearchRecent('["a",2,null]')).toEqual(["a"]);
  });
});

describe("withSearchRecent", () => {
  it("puts what was opened first, once", () => {
    expect(withSearchRecent(["a", "b", "c"], "b")).toEqual(["b", "a", "c"]);
  });

  it("keeps only the last few", () => {
    expect(withSearchRecent(["a", "b", "c", "d", "e", "f"], "g")).toEqual([
      "g",
      "a",
      "b",
      "c",
      "d",
      "e",
    ]);
  });
});
