import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getLitGradeCount, GradePart, GradeScale } from "./grade-scale";

const grades = [
  { label: "Weak", tone: "danger" as const },
  { label: "Moderate", tone: "warn" as const },
  { label: "Strong", tone: "ok" as const },
];

/* Each step's colour, weakest first. */
const stepsOf = (current: string | null) =>
  [
    ...renderToStaticMarkup(
      <GradeScale grades={grades} current={current} />,
    ).matchAll(/data-slot="grade-part"[^>]*\b(bg-[a-z-]+)"/g),
  ].map(([, colour]) => colour);

describe("GradeScale", () => {
  it("lights its steps up to the grade that was got, all in that grade's colour", () => {
    expect(stepsOf("Weak")).toEqual(["bg-danger", "bg-track", "bg-track"]);
    expect(stepsOf("Moderate")).toEqual(["bg-warn", "bg-warn", "bg-track"]);
    expect(stepsOf("Strong")).toEqual(["bg-ok", "bg-ok", "bg-ok"]);
  });

  it("never shows another grade's colour, pale or not", () => {
    const strong = renderToStaticMarkup(
      <GradeScale grades={grades} current="Strong" />,
    );

    expect(strong).not.toMatch(/bg-(?:danger|warn)/);
    expect(strong).not.toContain("-soft");
  });

  it("draws an unlit scale before anything is graded", () => {
    expect(stepsOf(null)).toEqual(["bg-track", "bg-track", "bg-track"]);
  });

  it("is only drawn, one column per grade", () => {
    const markup = renderToStaticMarkup(
      <GradeScale grades={grades} current="Weak" />,
    );

    expect(markup).toMatch(/^<span aria-hidden="true" data-slot="grade-scale"/);
    expect(markup).toContain("repeat(3, minmax(0, 1fr))");
    expect(markup).not.toContain("role=");
  });
});

describe("getLitGradeCount", () => {
  it("is a grade's place among the grades, and none for one it doesn't know", () => {
    expect(getLitGradeCount(grades, "Weak")).toBe(1);
    expect(getLitGradeCount(grades, "Strong")).toBe(3);
    expect(getLitGradeCount(grades, null)).toBe(0);
    expect(getLitGradeCount(grades, "Not enough yet")).toBe(0);
  });
});

describe("GradePart", () => {
  it("is the grade's colour when lit and the empty track when not", () => {
    expect(renderToStaticMarkup(<GradePart tone="warn" lit />)).toContain(
      'bg-warn"',
    );
    expect(
      renderToStaticMarkup(<GradePart tone="warn" lit={false} />),
    ).toContain('bg-track"');
  });
});
