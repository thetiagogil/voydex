import { describe, expect, it } from "vitest";

import { catalogue } from "./catalogue";

const entries = catalogue.flatMap((family) => family.entries);

describe("catalogue", () => {
  it("gives every row its own address, apart from the families' own", () => {
    const ids = [
      ...catalogue.map((family) => family.id),
      ...entries.map((entry) => entry.id),
    ];

    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  it("names, in words, every component a row is about", () => {
    const unnamed = entries.filter(
      ({ names, use }) =>
        (!use && !names.length) ||
        (use && names.some((name) => !use.includes(`\`${name}\``))),
    );

    expect(unnamed.map((entry) => entry.id)).toEqual([]);
  });

  it("says what each piece offers, what a phone changes and what never to use", () => {
    const empty = entries.filter(
      ({ job, never, options, phone }) =>
        !job || !phone || !options.length || !never.length,
    );

    expect(empty.map((entry) => entry.id)).toEqual([]);
  });
});
