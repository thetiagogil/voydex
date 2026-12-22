import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { FactRow } from "./fact-row";

const words = (markup: string) => markup.replace(/<[^>]+>/g, "");

describe("FactRow", () => {
  it("sets facts apart by space, never a dot, and a screen reader hears a comma", () => {
    const markup = renderToStaticMarkup(
      <FactRow facts={["Skeledirge", "Lv. 80", null, false, ""]} />,
    );

    expect(markup).toContain("gap-x-4");
    expect(markup).toContain("flex-wrap");
    expect(words(markup)).toBe("Skeledirge, Lv. 80");
    expect(markup.match(/class="sr-only"/g)).toHaveLength(1);
    expect(markup).not.toContain("·");
  });

  it("puts a thin line before each name of a list, hidden from screen readers", () => {
    const markup = renderToStaticMarkup(
      <FactRow divide="line" facts={["Water Absorb", "Damp"]} />,
    );

    expect(words(markup)).toBe("Water Absorb, Damp");
    expect(markup.match(/aria-hidden="true" class="h-3.5 w-px/g)).toHaveLength(
      2,
    );
    /* The row sits a line's width left of its clip, so no line starts with one. */
    expect(markup).toContain("overflow-hidden");
    expect(markup).toContain("-ml-2.25");
  });

  it("keeps to one line when asked, the last fact giving way", () => {
    const markup = renderToStaticMarkup(
      <FactRow wrap={false} facts={["Catch rate 45", "Medium Slow"]} />,
    );

    expect(markup).not.toContain("flex-wrap");
    expect(markup).toContain('<span class="shrink-0">Catch rate 45</span>');
    expect(markup).toContain(
      '<span class="min-w-0 truncate">Medium Slow</span>',
    );
  });

  it("draws nothing when no fact is left", () => {
    expect(renderToStaticMarkup(<FactRow facts={[null, ""]} />)).toBe("");
  });
});
