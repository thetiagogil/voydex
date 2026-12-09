import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TeamPlanSheet } from "../../team-plan-sheet";
import { TeamPlanSheetBody } from "./team-plan-sheet-body";

const pokemon = (name: string) => ({
  imageUrl: `/${name.toLowerCase()}.webp`,
  name,
  typeSlugs: ["bug"],
});
const spots = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    levels: "Lv. 3",
    place: `Route ${index + 1}`,
    waySlug: "tall-grass",
    ways: "Tall grass",
  }));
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

  it("writes every way the same, one or many, as the steps you take: catch it and where, then each evolution", () => {
    const html = render({
      ways: [
        {
          chain: [
            { condition: "Level 7", pokemon: pokemon("Metapod") },
            { condition: "Level 10", pokemon: pokemon("Butterfree") },
          ],
          places: spots(1),
          pokemon: pokemon("Caterpie"),
          yours: false,
        },
        {
          chain: [{ condition: "Level 10", pokemon: pokemon("Butterfree") }],
          places: spots(1),
          pokemon: pokemon("Metapod"),
          yours: false,
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "How to get it Catch Caterpie Route 1 , Tall grass, Lv. 3 Evolve into Metapod Level 7 Evolve into Butterfree Level 10 Catch Metapod Route 1 , Tall grass, Lv. 3 Evolve into Butterfree Level 10",
    );
    expect(html.match(/<li class="tile"/g)).toHaveLength(2);
    /* A picture on every row, each way a list of its own, no numbers. */
    expect(html.match(/type-tint size-8/g)).toHaveLength(5);
    expect(html).toContain('aria-label="From Caterpie"');
    expect(html).not.toContain("step-number");
    /* A part of the sheet, titled as every sheet's parts are. */
    expect(html).toMatch(/<h3 class="title-card">How to get it<\/h3>/);
  });

  it("shows three places, then the rest on a tap, each led by its way's icon", () => {
    const html = render({
      ways: [
        {
          chain: [],
          places: spots(5),
          pokemon: pokemon("Caterpie"),
          yours: false,
        },
      ],
    });

    expect(html).toContain("Route 3");
    expect(html).not.toContain("Route 4");
    expect(html).toMatch(/<button[^>]*>Show 2 more places<\/button>/);
    expect(html.match(/lucide-sprout[^"]*shrink-0/g)).toHaveLength(3);
    /* The target itself: nothing to evolve. */
    expect(html).not.toContain("Evolve");
  });

  it("starts a way from yours once caught, with only the evolutions left", () => {
    const html = render({
      ways: [
        {
          chain: [{ condition: "Level 36", pokemon: pokemon("Pidgeot") }],
          places: [],
          pokemon: pokemon("Pidgeotto"),
          yours: true,
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "How to get it Your Pidgeotto Evolve into Pidgeot Level 36",
    );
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
