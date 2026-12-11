import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type {
  TeamAnalysisHealthMetric,
  TeamAnalysisHealthStatus,
} from "@/modules/mainline/features/plays/hub/views/team/team-analysis/types";

import { TeamAnalysisHealthSection } from "./team-analysis-health-section";

const metric = (
  status: TeamAnalysisHealthStatus,
  line = "15 of 18 types in two hits",
): TeamAnalysisHealthMetric => ({
  id: "move-coverage",
  line: [{ text: line }],
  status,
  tip: { rows: [], rule: null, scale: [], summary: "" },
  title: "Knockout power",
});

const render = (metrics: TeamAnalysisHealthMetric[]) =>
  renderToStaticMarkup(
    <TeamAnalysisHealthSection
      members={[]}
      metrics={metrics}
      roughNote={null}
      verdict={null}
    />,
  );

/* The card's scale: each step's colour, weakest first. */
const stepsOf = (markup: string) =>
  [...markup.matchAll(/data-slot="grade-part"[^>]*\b(bg-[a-z-]+)"/g)].map(
    ([, colour]) => colour,
  );

describe("TeamAnalysisHealthSection", () => {
  it("says each verdict as a word in its own ink", () => {
    const inks = {
      moderate: ["Moderate", "text-warn-ink"],
      strong: ["Strong", "text-ok-deep"],
      weak: ["Weak", "text-danger"],
    } as const;

    for (const [status, [word, ink]] of Object.entries(inks)) {
      const markup = render([metric(status as TeamAnalysisHealthStatus)]);

      expect(markup).toMatch(
        new RegExp(`<p class="[^"]*${ink}[^"]*">${word}</p>`),
      );
      /* No white pill: three verdicts no longer look alike. */
      expect(markup).not.toContain('data-slot="badge"');
    }
  });

  it("lights the scale's steps up to the verdict, all in its colour", () => {
    expect(stepsOf(render([metric("weak")]))).toEqual([
      "bg-danger",
      "bg-track",
      "bg-track",
    ]);
    expect(stepsOf(render([metric("moderate")]))).toEqual([
      "bg-warn",
      "bg-warn",
      "bg-track",
    ]);
  });

  it("lights every step of a Strong card, whatever it counts, with no red or amber on it", () => {
    const markup = render([metric("strong", "15 of 18 types in two hits")]);

    expect(stepsOf(markup)).toEqual(["bg-ok", "bg-ok", "bg-ok"]);
    expect(markup).not.toMatch(/bg-(?:danger|warn)/);
    /* A grade, not a measurement: the count stays in the line. */
    expect(markup).not.toContain('role="meter"');
    expect(markup).not.toContain('role="progressbar"');
    expect(markup).toContain("15 of 18 types in two hits");
  });

  it("draws an unlit scale and a quiet word while the team can't be read", () => {
    const markup = render([metric("limited-data", "Typing missing")]);

    expect(markup).toMatch(/text-ink-2[^"]*">Not enough yet<\/p>/);
    expect(stepsOf(markup)).toEqual(["bg-track", "bg-track", "bg-track"]);
  });

  it("stands the cards one a row on a phone, two across from 768px until there is room for four, their lines on shared rows", () => {
    const markup = render([
      metric("strong"),
      metric("strong"),
      metric("weak"),
      metric("weak"),
    ]);
    const cards = [...markup.matchAll(/data-slot="card"[^>]*class="([^"]*)"/g)];

    expect(markup).toMatch(
      /class="grid gap-2 md:grid-cols-2 [^"]*lg:grid-cols-4"/,
    );
    expect(cards).toHaveLength(4);
    for (const [, className] of cards) {
      /* Title, verdict, scale and line: one row of the grid each. */
      expect(className).toContain("row-span-4");
      expect(className).toContain("grid-rows-subgrid");
      /* A phone's card is two lines of its own. */
      expect(className).toContain("max-md:grid-cols-[minmax(0,1fr)_auto]");
    }
    /* Only the second row of cards stands off the first, from 768px. */
    expect(cards.map(([, className]) => className.includes("md:mt-4"))).toEqual(
      [false, false, true, true],
    );
  });

  it("opens the tip from the title itself, with no info icon", () => {
    const markup = render([metric("strong")]);

    expect(markup).toMatch(
      /<h3 [^>]*><span [^>]*tip-words[^>]*role="button"[^>]*>Knockout power<\/span><\/h3>/,
    );
    expect(markup).not.toContain("More information");
  });

  it("only draws the scale: the word and the line already say it", () => {
    expect(render([metric("moderate")])).toMatch(
      /<span aria-hidden="true" data-slot="grade-scale"/,
    );
  });
});
