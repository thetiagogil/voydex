import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { BundleTip } from "./library-choice-field";

const rules = [
  {
    description: "Catch only the first Pokémon you meet in each area.",
    id: "first-catch",
    name: "First catch per area",
  },
  {
    description: "Give every Pokémon you catch a nickname.",
    id: "nickname",
    name: "Nickname everything",
  },
];

const toText = (markup: string) => markup.replace(/<[^>]+>/g, " ");

describe("BundleTip", () => {
  it("lists a preset's rules, each with what it does", () => {
    const text = toText(
      renderToStaticMarkup(
        <BundleTip choices={rules} keptIds={[]} name="Nuzlocke" />,
      ),
    );

    /* The row beside it has the count: the card doesn't say it again. */
    expect(text).toContain("Nuzlocke");
    expect(text).not.toMatch(/\d rules?/);
    expect(text).toMatch(
      /First catch per area\s+Catch only the first Pokémon you meet in each area\./,
    );
    expect(text).toMatch(
      /Nickname everything\s+Give every Pokémon you catch a nickname\./,
    );
    expect(text).not.toContain("Added");
  });

  it("marks the rules the Play already keeps", () => {
    const markup = renderToStaticMarkup(
      <BundleTip choices={rules} keptIds={["nickname"]} name="Nuzlocke" />,
    );

    expect(markup.match(/Added/g)).toHaveLength(1);
    expect(toText(markup)).toMatch(/a nickname\.\s+Added/);
  });

  it("names the rest of a preset too long for the card on its last row", () => {
    const many = Array.from({ length: 12 }, (_, index) => ({
      description: `What rule ${index + 1} asks.`,
      id: `rule-${index + 1}`,
      name: `Rule ${index + 1}`,
    }));
    const markup = renderToStaticMarkup(
      <BundleTip choices={many} keptIds={[]} name="Everything" />,
    );
    const text = toText(markup);

    expect(markup.match(/<li/g)).toHaveLength(8);
    expect(text).toContain("What rule 7 asks.");
    expect(text).not.toContain("What rule 8 asks.");
    expect(text).toMatch(
      /And 5 more\s+Rule 8, Rule 9, Rule 10, Rule 11, Rule 12/,
    );
  });

  it("lists every rule of a preset that fits", () => {
    const eight = Array.from({ length: 8 }, (_, index) => ({
      description: `What rule ${index + 1} asks.`,
      id: `rule-${index + 1}`,
      name: `Rule ${index + 1}`,
    }));
    const text = toText(
      renderToStaticMarkup(
        <BundleTip choices={eight} keptIds={[]} name="Eight" />,
      ),
    );

    expect(text).toContain("What rule 8 asks.");
    expect(text).not.toContain("more");
  });
});
