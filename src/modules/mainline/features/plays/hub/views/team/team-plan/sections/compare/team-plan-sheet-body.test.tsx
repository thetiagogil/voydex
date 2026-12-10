import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TeamPlanSheet } from "../../team-plan-sheet";
import { TeamPlanSheetBody } from "./team-plan-sheet-body";

const pokemon = (name: string) => ({
  imageUrl: `/${name.toLowerCase()}.webp`,
  name,
  typeSlugs: ["bug"],
});
const sheet = (overrides: Partial<TeamPlanSheet>): TeamPlanSheet => ({
  checks: [],
  evolution: null,
  finds: [],
  findsNote: null,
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

  it("says where to find it in plain words, one line per Pokémon, then the evolution line once", () => {
    const html = render({
      evolution: {
        links: [
          { condition: "Level 7", pokemon: pokemon("Metapod") },
          { condition: "Level 10", pokemon: pokemon("Butterfree") },
        ],
        start: pokemon("Caterpie"),
      },
      finds: [
        {
          places: ["Viridian Forest", "Route 25"],
          pokemon: pokemon("Caterpie"),
        },
        {
          places: ["Viridian Forest", "Route 25"],
          pokemon: pokemon("Metapod"),
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "Where to find it Caterpie : Viridian Forest, Route 25 Metapod : Viridian Forest, Route 25 Evolution Caterpie Level 7 Metapod Level 10 Butterfree",
    );
    /* Three places or fewer are all said: nothing to open. */
    expect(html).not.toContain("more");
    /* A picture on every find and every stage of the line. */
    expect(html.match(/type-tint size-8/g)).toHaveLength(5);
    expect(html).toContain('aria-label="Evolution"');
    /* Quiet labels, so the two Pokémon above lead. */
    expect(html).toMatch(
      /<h3 class="text-ink-3 copy-label font-sans">Where to find it<\/h3>/,
    );
    expect(html).toMatch(
      /<h3 class="text-ink-3 copy-label font-sans">Evolution<\/h3>/,
    );
  });

  it("names three places, then how many more, a count that opens the rest", () => {
    const html = render({
      finds: [
        {
          places: ["Route 1", "Route 2", "Route 3", "Route 4", "Route 5"],
          pokemon: pokemon("Rattata"),
        },
      ],
    });

    expect(wordsOf(html)).toBe(
      "Where to find it Rattata : Route 1, Route 2, Route 3 and 2 more",
    );
    /* The count is a control, named for what it opens. */
    const more = html.match(/<button[^>]*>2 more<\/button>/)?.[0] ?? "";
    expect(more).toContain('aria-label="2 more places"');
    expect(more).toContain("data-more-tip");
    expect(more).toContain('aria-haspopup="dialog"');
    /* Only the target itself is found: no line. */
    expect(html).not.toContain("Evolution");
  });

  it("draws only the line for yours once caught, from yours", () => {
    const html = render({
      evolution: {
        links: [{ condition: "Level 36", pokemon: pokemon("Pidgeot") }],
        start: pokemon("Pidgeotto"),
      },
    });

    expect(wordsOf(html)).toBe("Evolution Pidgeotto Level 36 Pidgeot");
  });

  it("says when the game's places don't list it", () => {
    expect(
      wordsOf(render({ findsNote: "This game's places don't list it" })),
    ).toBe("Where to find it This game's places don't list it");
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
    /* Nothing to find: no first part. */
    expect(html).not.toContain("Where to find it");
  });
});
