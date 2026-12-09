import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TeamPlanStep } from "../../team-plan-steps";
import { TeamPlanStepsList } from "./team-plan-steps-list";

const form = (name: string) => ({
  imageUrl: `/${name.toLowerCase()}.webp`,
  name,
  typeSlugs: ["bug"],
});
const step = (overrides: Partial<TeamPlanStep>): TeamPlanStep => ({
  catchOptions: [],
  chain: [],
  key: overrides.title ?? "step",
  note: null,
  state: "todo",
  title: "Step",
  ...overrides,
});
const spots = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    levels: "Lv. 3",
    place: `Route ${index + 1}`,
    waySlug: "tall-grass",
    ways: "Tall grass",
  }));

/* What a screen reader meets, in order. */
const wordsOf = (html: string) =>
  html
    .replace(/<svg.*?<\/svg>/g, " ")
    .replace(/<span[^>]*aria-hidden="true"[^>]*>.*?<\/span>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

describe("TeamPlanStepsList", () => {
  it("draws nothing without steps", () => {
    expect(renderToStaticMarkup(<TeamPlanStepsList steps={[]} />)).toBe("");
  });

  it("numbers the steps, ticks the done ones and says how each stands", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({ state: "done", title: "Catch Caterpie" }),
          step({ note: "Level 7", title: "Evolve into Metapod" }),
          step({
            note: "Yours: Jolly",
            state: "differs",
            title: "Nature: Adamant",
          }),
        ]}
      />,
    );

    expect(html).toContain('aria-label="Steps to the Plan"');
    /* The next step to do is the blue one, the rest pale. */
    expect(html).toMatch(/bg-calm text-white[^"]*"[^>]*>2</);
    /* The road: blue after a done step, pale after one to do. */
    const lines = html.match(/data-slot="step-line" class="[^"]*"/g) ?? [];
    expect(lines).toHaveLength(2);
    expect(lines[0]).toContain("bg-calm");
    expect(lines[1]).toContain("bg-line");
    expect(html.match(/data-slot="step-number"/g)).toHaveLength(3);
    /* The first wears a tick, the second its number, the third the amber. */
    expect(html).not.toContain(">1<");
    expect(html).toContain(">2<");
    expect(html).toMatch(/bg-warn-soft[^"]*"[^>]*>3</);
    expect(html).toMatch(/text-warn-ink">Yours: Jolly/);
    expect(wordsOf(html)).toBe(
      "Catch Caterpie , done Evolve into Metapod , to do Level 7 Nature: Adamant , done differently from the Plan Yours: Jolly",
    );
  });

  it("shows a stage to catch as a tile: its picture, name and places, three then the rest on a tap", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({
            catchOptions: [
              { chain: [], places: spots(5), pokemon: form("Caterpie") },
            ],
            title: "Catch Caterpie",
          }),
        ]}
      />,
    );

    expect(html).toContain('aria-label="Ways to catch it"');
    expect(html).toMatch(/<li class="tile /);
    expect(html).toContain("Route 3");
    expect(html).not.toContain("Route 4");
    /* The rest open on a tap. */
    expect(html).toMatch(/<button[^>]*>Show 2 more places<\/button>/);
    /* Each place led by its way's icon, which a long line never squeezes. */
    expect(html.match(/lucide-sprout[^"]*shrink-0/g)).toHaveLength(3);
    expect(html.match(/type-tint size-8/g)).toHaveLength(1);
    /* The target itself: nothing to evolve. */
    expect(html).not.toContain("Then");
  });

  it("spells out each stage's own road to the target", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({
            catchOptions: [
              {
                chain: [
                  { condition: "Level 7", pokemon: form("Metapod") },
                  { condition: "Level 10", pokemon: form("Butterfree") },
                ],
                places: spots(1),
                pokemon: form("Caterpie"),
              },
              {
                chain: [{ condition: "Level 10", pokemon: form("Butterfree") }],
                places: spots(1),
                pokemon: form("Metapod"),
              },
            ],
            title: "Catch one",
          }),
        ]}
      />,
    );

    expect(wordsOf(html)).toBe(
      "Catch one , to do Caterpie Route 1 , Tall grass, Lv. 3 Then Level 7 Metapod Level 10 Butterfree Metapod Route 1 , Tall grass, Lv. 3 Then Level 10 Butterfree",
    );
    /* Every stage on a road comes after an arrow. */
    expect(html.match(/lucide-arrow-right/g)).toHaveLength(3);
  });

  it("draws an evolution's chain in order, each later stage after what it takes", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({
            chain: [
              { condition: null, pokemon: form("Caterpie") },
              { condition: "Level 7", pokemon: form("Metapod") },
              { condition: "Level 10", pokemon: form("Butterfree") },
            ],
            title: "Evolve into Butterfree",
          }),
        ]}
      />,
    );

    expect(html).toContain('aria-label="Evolutions"');
    expect(wordsOf(html)).toBe(
      "Evolve into Butterfree , to do Caterpie Level 7 Metapod Level 10 Butterfree",
    );
    expect(html.match(/type-tint size-8/g)).toHaveLength(3);
    /* An arrow before each later stage. */
    expect(html.match(/lucide-arrow-right/g)).toHaveLength(2);
  });
});
