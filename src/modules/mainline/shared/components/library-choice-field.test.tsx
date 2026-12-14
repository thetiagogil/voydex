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
        <BundleTip choices={rules} keptIds={[]} name="Nuzlocke" noun="rule" />,
      ),
    );

    expect(text).toMatch(/Nuzlocke\s+2 rules/);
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
      <BundleTip
        choices={rules}
        keptIds={["nickname"]}
        name="Nuzlocke"
        noun="rule"
      />,
    );

    expect(markup.match(/Added/g)).toHaveLength(1);
    expect(toText(markup)).toMatch(/a nickname\.\s+Added/);
  });

  it("counts one rule as one", () => {
    expect(
      toText(
        renderToStaticMarkup(
          <BundleTip
            choices={rules.slice(0, 1)}
            keptIds={[]}
            name="Solo"
            noun="rule"
          />,
        ),
      ),
    ).toMatch(/Solo\s+1 rule\s/);
  });
});
