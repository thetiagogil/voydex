import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { TeamPlanTargetCard } from "./team-plan-target-card";

const render = (
  roster: Parameters<typeof buildTeamPlanSummary>[1],
  {
    otherVersionName = null,
    slot = 1,
  }: { otherVersionName?: string | null; slot?: number } = {},
) => {
  const plan = buildTeamPlanSummary(
    [buildPlanRow(slot, { planned_ability_name: "Blaze" })],
    roster,
  );

  if (!plan?.comparisons[0]) throw new Error("Expected one comparison");

  return renderToStaticMarkup(
    <TeamPlanTargetCard
      comparison={plan.comparisons[0]}
      mechanics={plan.mechanics}
      onSelect={() => {}}
      otherVersionName={otherVersionName}
    />,
  );
};

const exact = [buildMember("member-1", { ability_name: "Blaze" })];
const differing = [buildMember("member-1", { ability_name: "Solar Power" })];
const charmander = [
  buildMember("member-1", {
    ability_name: "Blaze",
    species_name: "Charmander",
  }),
];

/* The card's name, as it is drawn. */
const nameOf = (markup: string) =>
  markup.match(/data-slot="collector-name"[^>]*>(?:<[^>]+>)*([^<]+)</)?.[1];

/* The line under the card: its words, as a screen reader meets them. */
const lineOf = (markup: string) =>
  markup
    .match(/<\/button>(<p .*<\/p>)<\/div>$/)?.[1]
    ?.replace(/<svg.*?<\/svg>/g, "")
    .replace(/<[^>]+>/g, "")
    .trim();
/* The mark leading the line. */
const markOf = (markup: string) =>
  /<\/button><p [^>]*><svg [^>]*class="([^"]*)"/.exec(markup)?.[1] ?? "";

describe("TeamPlanTargetCard", () => {
  it("is the planned Pokémon's card with one plain line under it: done in its colour", () => {
    const markup = render(exact);

    expect(nameOf(markup)).toBe("Planned 1");
    expect(lineOf(markup)).toBe("Done");
    /* The Plan's blue tick leads it. */
    expect(markOf(markup)).toMatch(/lucide-circle-check.*text-calm/);
    expect(markup).toContain("card-frame");
    expect(markup).not.toMatch(/Exact match|In progress|Team, slot|difference/);
    expect(markup).not.toContain("collector-marks");
    /* A screen reader hears the dialog's words on the card, then the line. */
    expect(markup).toContain("target 1. Current matches the Plan");
  });

  it("marks a build that differs from the Plan, and says so under it", () => {
    const markup = render(differing);

    /* The amber mark, its words read and not seen. */
    expect(markup).toMatch(
      /data-slot="collector-marks"[^>]*><span class="[^"]*text-warn-ink/,
    );
    expect(markup).toContain(
      '<span class="sr-only">, Differs from the Plan</span>',
    );
    expect(lineOf(markup)).toBe("Build differs");
    expect(markOf(markup)).toMatch(/lucide-triangle-alert.*text-warn-ink/);
  });

  it("shows the Plan's Pokémon in white while you have another of its family, yours small under it", () => {
    const markup = render(charmander, { slot: 3 });

    /* The Plan's Pokémon, never the one you have. */
    expect(nameOf(markup)).toBe("Planned 3");
    expect(markup).toContain("plain-card");
    expect(lineOf(markup)).toBe("Yours: Charmander");
    /* Your Pokémon's own picture leads the line, with its tip. */
    expect(markup).toMatch(/<\/button><p [^>]*><span[^>]*type-tint size-5/);
    /* The species alone is no build difference: no amber mark. */
    expect(markup).not.toContain("collector-marks");
    expect(markup).toContain(
      "target 3. Charmander took another branch of Planned 3&#x27;s family",
    );
  });

  it("draws a target not caught yet as the planned silhouette, with its trade note read", () => {
    const markup = render([], { otherVersionName: "Shield" });

    expect(nameOf(markup)).toBe("Planned 1");
    expect(markup).toContain("empty-slot");
    expect(lineOf(markup)).toBe("Not caught");
    expect(markOf(markup)).toMatch(/lucide-circle .*text-ink-3/);
    expect(markup).toContain(
      "Catch Planned 1 or one of its family to start this target. Shield only: trade for it",
    );
    expect(render(exact, { otherVersionName: "Shield" })).not.toContain(
      "Shield only",
    );
  });

  it("draws a retired one in white, saying so", () => {
    const markup = render([
      buildMember("member-1", {
        roster_state_name: "Retired",
        roster_state_slug: "retired",
      }),
    ]);

    expect(markup).toContain("plain-card");
    expect(lineOf(markup)).toBe("Retired");
  });
});
