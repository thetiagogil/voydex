import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { TeamPlanCompareHead } from "./team-plan-compare-dialog";

const renderHead = (...args: Parameters<typeof buildTeamPlanSummary>) => {
  const comparison = buildTeamPlanSummary(...args)?.comparisons[0];

  if (!comparison) throw new Error("Expected one comparison");

  return renderToStaticMarkup(<TeamPlanCompareHead comparison={comparison} />);
};

/* The square each side's art stands in, by its classes. */
const artSquaresOf = (html: string) =>
  [...html.matchAll(/<span [^>]*class="([^"]*)"[^>]*>/g)]
    .filter((match) => /aria-hidden="true"/.test(match[0]))
    .map((match) => match[1])
    .filter((className) => className.includes("rounded-lg"));

/* The head's words in reading order, tags dropped. */
const wordsOf = (html: string) =>
  html
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

describe("TeamPlanCompareHead", () => {
  it("labels each side plainly, then shows the art and the name", () => {
    const html = renderHead(
      [buildPlanRow(3)],
      [buildMember("member-1", { slot: 3 })],
    );

    /* No target number and no place line ("Team, slot 3"). */
    expect(wordsOf(html)).toBe(
      "In this Play Current Planned Planned 3 Current took another branch of Planned 3's family.",
    );
    expect(html).not.toMatch(/Target|slot/i);
    /* The verdict is words, not the card's status pill. */
    expect(html).not.toMatch(/In progress|Not found/);
    /* Label, art, name, on both sides. */
    expect(html).toMatch(
      /Planned<\/span><span aria-hidden="true"[^>]*>.*<\/span><b[^>]*>Planned 3<\/b>/,
    );
    expect(html).toMatch(
      /In this Play<\/span><span aria-hidden="true"[^>]*>.*<\/span><b[^>]*>Current<\/b>/,
    );
  });

  it("leaves the verdict out when the sheet below already says it", () => {
    const comparison = buildTeamPlanSummary(
      [buildPlanRow(3)],
      [buildMember("member-1", { slot: 3 })],
    )?.comparisons[0];

    if (!comparison) throw new Error("Expected one comparison");

    const html = renderToStaticMarkup(
      <TeamPlanCompareHead comparison={comparison} showVerdict={false} />,
    );

    expect(wordsOf(html)).toBe("In this Play Current Planned Planned 3");
  });

  it("puts your Pokémon's level under its name", () => {
    const html = renderHead(
      [buildPlanRow(3)],
      [buildMember("member-1", { level: 22, slot: 3 })],
    );

    expect(html).toMatch(/<b[^>]*>Current<\/b><span[^>]*>Lv\. 22<\/span>/);
  });

  it("draws both Pokémon the same way, bare on a white head", () => {
    const html = renderHead(
      [buildPlanRow(1)],
      [buildMember("member-1", { slot: 1 })],
    );
    const squares = artSquaresOf(html);

    expect(squares).toHaveLength(2);
    expect(squares[0]).toBe(squares[1]);
    /* Nothing opens here: no sticker, card edge or outline. */
    expect(squares[0]).not.toMatch(
      /sticker|plain-card|card-frame|border|empty-slot|bg-/,
    );
    /* No type tint: the two can be of different types. */
    expect(html).not.toContain("type-tint");
  });

  it("shows a target not caught yet as a silhouette, drawn the same way", () => {
    const html = renderHead([buildPlanRow(2)], []);
    const squares = artSquaresOf(html);

    expect(wordsOf(html)).toBe("In this Play Not caught yet Planned Planned 2");
    expect(squares).toHaveLength(2);
    expect(squares[0]).toBe(squares[1]);
    /* Only the side in this Play is darkened. */
    expect(html.match(/brightness-0/g)).toHaveLength(1);
    expect(html.indexOf("brightness-0")).toBeLessThan(
      html.indexOf(">Planned<"),
    );
  });
});
