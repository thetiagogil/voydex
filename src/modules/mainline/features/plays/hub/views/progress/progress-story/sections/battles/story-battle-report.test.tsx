import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Type } from "@/modules/reference/types";

import { TypeNames } from "./story-battle-report";

const types = (...names: string[]) =>
  names.map(
    (name, index) =>
      ({ id: index + 1, name, slug: name.toLowerCase() }) as Type,
  );

/* The words a reader meets, tags and pictures aside. */
const wordsOf = (html: string) =>
  html
    .replace(/<svg.*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

describe("TypeNames", () => {
  it("names up to four types, the last after or", () => {
    const html = renderToStaticMarkup(
      <TypeNames types={types("Fire", "Ice", "Rock")} />,
    );

    expect(wordsOf(html)).toBe("Fire, Ice or Rock");
    expect(html).not.toContain("more");
  });

  it("names four, then a count that opens the rest, never dropping one", () => {
    const html = renderToStaticMarkup(
      <TypeNames
        types={types("Fire", "Ice", "Rock", "Ground", "Fighting", "Steel")}
      />,
    );

    expect(wordsOf(html)).toBe("Fire, Ice, Rock, Ground or 2 more");
    const more = html.match(/<button[^>]*>2 more<\/button>/)?.[0] ?? "";
    expect(more).toContain('aria-label="2 more types"');
    expect(more).toContain('aria-haspopup="dialog"');
  });
});
