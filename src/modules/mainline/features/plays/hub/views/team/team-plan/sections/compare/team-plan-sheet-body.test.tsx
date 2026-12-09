import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TeamPlanSheet } from "../../team-plan-sheet";
import { TeamPlanSheetBody } from "./team-plan-sheet-body";

const pokemon = (name: string) => ({
  imageUrl: `/${name.toLowerCase()}.webp`,
  name,
  typeSlugs: ["bug"],
});
const grass = (count: number) => [
  {
    levels: "Lv. 3",
    places: Array.from({ length: count }, (_, index) => `Route ${index + 1}`),
    way: "Tall grass",
    waySlug: "tall-grass",
  },
];
const sheet = (overrides: Partial<TeamPlanSheet>): TeamPlanSheet => ({
  checks: [],
  ways: [],
  waysNote: null,
  ...overrides,
});
const render = (overrides: Partial<TeamPlanSheet>) =>
  renderToStaticMarkup(<TeamPlanSheetBody sheet={sheet(overrides)} />);

/* What a screen reader meets, in order. */
const wordsOf = (html: string) =>
  html
    .replace(/<svg.*?<\/svg>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

describe("TeamPlanSheetBody", () => {
  it("draws nothing when there is nothing to say", () => {
    expect(render({})).toBe("");
  });

  it("draws every way the same, one or many: what to catch and where, then an arrow down to each stage with what it takes", () => {
    const html = render({
      ways: [
        {
          chain: [
            { condition: "Level 7", pokemon: pokemon("Metapod") },
            { condition: "Level 10", pokemon: pokemon("Butterfree") },
          ],
          catchBy: grass(1),
          pokemon: pokemon("Caterpie"),
          yours: false,
        },
        {
          chain: [{ condition: "Level 10", pokemon: pokemon("Butterfree") }],
          catchBy: grass(1),
          pokemon: pokemon("Metapod"),
          yours: false,
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "How to get it Catch Caterpie Tall grass, Lv. 3 Route 1 Level 7 Evolve into Metapod Level 10 Evolve into Butterfree Catch Metapod Tall grass, Lv. 3 Route 1 Level 10 Evolve into Butterfree",
    );
    expect(html.match(/<li class="tile"/g)).toHaveLength(2);
    /* A picture on every stage, an arrow down to each after the first. */
    expect(html.match(/type-tint size-8/g)).toHaveLength(5);
    expect(html.match(/lucide-arrow-down/g)).toHaveLength(3);
    expect(html).toContain('aria-label="From Caterpie"');
    expect(html).not.toContain("step-number");
    /* A part of the sheet, titled as every sheet's parts are. */
    expect(html).toMatch(/<h3 class="title-card">How to get it<\/h3>/);
  });

  it("lists places as labels under how they are caught, four, then the rest on a tap", () => {
    const html = render({
      ways: [
        {
          chain: [],
          catchBy: grass(6),
          pokemon: pokemon("Caterpie"),
          yours: false,
        },
      ],
    });

    expect(html).toContain("Route 4");
    expect(html).not.toContain("Route 5");
    expect(html).toMatch(/<button[^>]*>2 more<\/button>/);
    /* The way's icon once, leading its line, then the places. */
    expect(html.match(/lucide-sprout/g)).toHaveLength(1);
    expect(html).toMatch(/<ul aria-label="Tall grass, Lv. 3"/);
    /* Each place a label of its own. */
    expect(html.match(/<li><span[^>]*rounded-full[^>]*>Route/g)).toHaveLength(
      4,
    );
    /* The target itself: nothing to evolve. */
    expect(html).not.toContain("Evolve");
  });

  it("starts a way from yours once caught at the arrow, since the sheet's head shows yours", () => {
    const html = render({
      ways: [
        {
          chain: [{ condition: "Level 36", pokemon: pokemon("Pidgeot") }],
          catchBy: [],
          pokemon: pokemon("Pidgeotto"),
          yours: true,
        },
      ],
    });

    expect(wordsOf(html)).toBe("How to get it Level 36 Evolve into Pidgeot");
  });

  it("says when the game's places don't list it", () => {
    expect(
      wordsOf(render({ waysNote: "This game's places don't list it" })),
    ).toBe("How to get it This game's places don't list it");
  });

  it("checks what the Plan sets: a tick, a ring for what is to do, amber with yours when it differs", () => {
    const html = render({
      checks: [
        { key: "a", note: null, state: "done", title: "Ability: Blaze" },
        {
          key: "n",
          note: "Yours: Jolly",
          state: "differs",
          title: "Nature: Adamant",
        },
        {
          key: "m",
          note: "Not learned yet",
          state: "todo",
          title: "Learn Ember",
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "What the Plan sets Ability: Blaze , matches Nature: Adamant , differs from the Plan Yours: Jolly Learn Ember , to do Not learned yet",
    );
    expect(html).toMatch(/lucide-circle-check[^"]*text-calm/);
    expect(html).toMatch(/class="lucide lucide-circle [^"]*text-ink-3/);
    expect(html).toMatch(/text-warn-ink">Yours: Jolly/);
    /* Nothing to get: no first part. */
    expect(html).not.toContain("How to get it");
  });
});
