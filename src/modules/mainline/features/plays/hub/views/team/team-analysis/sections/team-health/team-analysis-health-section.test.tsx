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

/* The card's scale: each part's state and colour, weakest first. */
const partsOf = (markup: string) =>
  [...markup.matchAll(/<span[^>]*data-slot="grade-part"[^>]*>/g)].map(
    ([part]) =>
      `${/data-state="([a-z]+)"/.exec(part)?.[1]} ${/\b(bg-[a-z-]+)"/.exec(part)?.[1]}`,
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

  it("marks where the verdict stands on the three grades, weakest first", () => {
    expect(partsOf(render([metric("weak")]))).toEqual([
      "on bg-danger",
      "off bg-warn-soft",
      "off bg-ok-soft",
    ]);
    expect(partsOf(render([metric("moderate")]))).toEqual([
      "off bg-danger-soft",
      "on bg-warn",
      "off bg-ok-soft",
    ]);
    expect(partsOf(render([metric("strong")]))).toEqual([
      "off bg-danger-soft",
      "off bg-warn-soft",
      "on bg-ok",
    ]);
  });

  it("never draws a bar that fills up: a Strong card short of every type looks complete", () => {
    const markup = render([metric("strong", "15 of 18 types in two hits")]);

    expect(markup).not.toContain('role="meter"');
    expect(markup).not.toContain('role="progressbar"');
    /* One part lit, whatever the count: the count stays in the line. */
    expect(
      partsOf(markup).filter((part) => part.startsWith("on")),
    ).toHaveLength(1);
    expect(markup).toContain("15 of 18 types in two hits");
  });

  it("draws an unread scale and a quiet word while the team can't be read", () => {
    const markup = render([metric("limited-data", "Typing missing")]);

    expect(markup).toMatch(/text-ink-2[^"]*">Not enough yet<\/p>/);
    expect(partsOf(markup)).toEqual([
      "unread bg-track",
      "unread bg-track",
      "unread bg-track",
    ]);
  });

  it("only draws the scale: the word and the line already say it", () => {
    expect(render([metric("moderate")])).toMatch(
      /<span aria-hidden="true" data-slot="grade-scale"/,
    );
  });
});
