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
  form: null,
  key: overrides.title ?? "step",
  note: null,
  places: [],
  placesLabel: null,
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

  it("leads a catch with its Pokémon beside the number, three places then the rest on a tap", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({
            form: form("Caterpie"),
            places: spots(5),
            title: "Catch Caterpie",
          }),
        ]}
      />,
    );

    expect(html).toContain("Route 3");
    expect(html).not.toContain("Route 4");
    /* The rest open on a tap. */
    expect(html).toMatch(/<button[^>]*>Show 2 more places<\/button>/);
    /* Each place led by its way's icon, which a long line never squeezes. */
    expect(html.match(/lucide-sprout[^"]*shrink-0/g)).toHaveLength(3);
    /* The picture comes before the title, the number level with its middle. */
    expect(html.match(/type-tint size-8/g)).toHaveLength(1);
    expect(html.indexOf("type-tint size-8")).toBeLessThan(
      html.indexOf("Catch Caterpie"),
    );
    expect(html).toMatch(
      /class="[^"]*\bh-8\b[^"]*"><span[^>]*data-slot="step-number"/,
    );
  });

  it("names the places on an evolution as the way to skip to it", () => {
    const html = renderToStaticMarkup(
      <TeamPlanStepsList
        steps={[
          step({
            form: form("Metapod"),
            note: "Level 7",
            places: spots(1),
            placesLabel: "Or catch one",
            title: "Evolve into Metapod",
          }),
        ]}
      />,
    );

    expect(wordsOf(html)).toBe(
      "Evolve into Metapod , to do Level 7 Or catch one Route 1 , Tall grass, Lv. 3",
    );
  });
});
