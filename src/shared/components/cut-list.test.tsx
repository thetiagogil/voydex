import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CutList } from "./cut-list";

const list = (...names: string[]) =>
  names.map((name) => ({ key: name, node: name }));

/* The words a reader meets. */
const wordsOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

describe("CutList", () => {
  it("says a short list whole, the last item after its join word", () => {
    expect(
      wordsOf(
        renderToStaticMarkup(
          <CutList items={list("A", "B", "C")} noun="places" shown={3} />,
        ),
      ),
    ).toBe("A, B and C");
  });

  it("never cuts one item: it shows as itself", () => {
    const html = renderToStaticMarkup(
      <CutList items={list("A", "B", "C", "D")} noun="places" shown={3} />,
    );

    expect(wordsOf(html)).toBe("A, B, C and D");
    expect(html).not.toContain("<button");
  });

  it("cuts a long list to a link that names what it opens", () => {
    const html = renderToStaticMarkup(
      <CutList
        items={list("A", "B", "C", "D", "E")}
        join="or"
        noun="types"
        shown={2}
      />,
    );

    expect(wordsOf(html)).toBe("A, B or 3 more");
    expect(html).toMatch(
      /<button type="button" aria-label="3 more types"[^>]*>3 more<\/button>$/,
    );
    expect(html).toContain("text-link");
    expect(html).not.toContain(">C<");
  });
});
