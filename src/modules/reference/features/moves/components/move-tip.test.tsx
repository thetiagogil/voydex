import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MoveTip } from "./move-tip";

describe("MoveTip", () => {
  it("shows a move's type as its mark, its category, its figures, then what it does", () => {
    const markup = renderToStaticMarkup(
      <MoveTip
        move={{
          accuracy: 100,
          category: "physical",
          effect: "May make the target flinch.",
          name: "Snore",
          power: 40,
          pp: 15,
          typeName: "Normal",
          typeSlug: "normal",
        }}
      />,
    );

    expect(markup).toContain("--t:var(--type-normal)");
    /* Each fact once. The type is the mark, named for a screen reader only. */
    expect(markup.match(/Normal/g)).toHaveLength(1);
    expect(markup).toContain('<span class="sr-only">, Normal</span>');
    /* The category is its word: no icon repeats it. */
    expect(markup.match(/Physical/g)).toHaveLength(1);
    expect(markup.indexOf("Power")).toBeLessThan(markup.indexOf("Accuracy"));
    expect(markup.indexOf("PP")).toBeLessThan(
      markup.indexOf("May make the target flinch."),
    );
  });

  it("dashes a figure the move doesn't have", () => {
    const markup = renderToStaticMarkup(
      <MoveTip
        move={{
          accuracy: null,
          category: "status",
          effect: "Raises the user's Defense by one stage.",
          name: "Defense Curl",
          power: null,
          pp: 40,
          typeName: "Normal",
          typeSlug: "normal",
        }}
      />,
    );

    expect(markup.match(/–/g)).toHaveLength(2);
    expect(markup).toContain("40");
  });

  it("leaves out a figure its game doesn't have", () => {
    const markup = renderToStaticMarkup(
      <MoveTip
        move={{
          category: "special",
          effect: "May paralyze the target.",
          name: "Thunderbolt",
          power: 90,
        }}
      />,
    );

    expect(markup).toContain("Power");
    expect(markup).not.toContain("Accuracy");
    expect(markup).not.toContain("PP");
    expect(markup).not.toContain("–");
  });

  it("leaves the figures out where none is known, and the inside with them", () => {
    const withEffect = renderToStaticMarkup(
      <MoveTip move={{ effect: "A Z-Move.", name: "Inferno Overdrive" }} />,
    );
    const bare = renderToStaticMarkup(
      <MoveTip move={{ name: "Inferno Overdrive" }} />,
    );

    expect(withEffect).not.toContain("Power");
    expect(withEffect).toContain("A Z-Move.");
    expect(bare).not.toContain("tip-body");
  });

  it("falls back to the pale blue frame for a type it doesn't know, and names it", () => {
    const markup = renderToStaticMarkup(
      <MoveTip
        move={{ name: "Mystery", typeName: "Shadow", typeSlug: "shadow" }}
      />,
    );

    expect(markup).not.toContain("data-tint");
    expect(markup).not.toContain("sr-only");
    expect(markup.replace(/<[^>]+>/g, " ")).toContain("Shadow");
  });
});
