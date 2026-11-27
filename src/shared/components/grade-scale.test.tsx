import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { GradePart, GradeScale } from "./grade-scale";

const grades = [
  { label: "Weak", tone: "danger" as const },
  { label: "Moderate", tone: "warn" as const },
  { label: "Strong", tone: "ok" as const },
];

const statesOf = (markup: string) =>
  [...markup.matchAll(/data-state="([a-z]+)"/g)].map(([, state]) => state);

describe("GradeScale", () => {
  it("lights the one grade that was got and leaves the others pale, never filling up", () => {
    expect(
      statesOf(
        renderToStaticMarkup(<GradeScale grades={grades} current="Strong" />),
      ),
    ).toEqual(["off", "off", "on"]);
    expect(
      statesOf(
        renderToStaticMarkup(<GradeScale grades={grades} current="Moderate" />),
      ),
    ).toEqual(["off", "on", "off"]);
  });

  it("draws an unread scale before anything is graded", () => {
    const markup = renderToStaticMarkup(
      <GradeScale grades={grades} current={null} />,
    );

    expect(statesOf(markup)).toEqual(["unread", "unread", "unread"]);
    expect(markup).not.toMatch(/bg-(?:danger|warn|ok)/);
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

describe("GradePart", () => {
  it("is a grade's own colour when got and its pale tone when not", () => {
    expect(
      renderToStaticMarkup(<GradePart tone="warn" state="on" />),
    ).toContain('bg-warn"');
    expect(
      renderToStaticMarkup(<GradePart tone="warn" state="off" />),
    ).toContain('bg-warn-soft"');
  });
});
