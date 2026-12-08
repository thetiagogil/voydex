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

describe("TeamPlanTargetCard", () => {
  it("is the card alone: nothing under it, no pill and no place line", () => {
    const markup = render(exact);

    /* Its button is the whole of it. */
    expect(markup).toMatch(/^(<link[^>]*>)?<button/);
    expect(markup).toMatch(/<\/button>$/);
    expect(markup).not.toMatch(/Exact match|In progress|Team, slot|difference/);
    expect(markup).not.toContain("collector-marks");
    expect(markup).not.toContain("collector-goal");
    /* A screen reader hears how it stands, in the dialog's words. */
    expect(markup).toContain("target 1. Current matches the Plan");
  });

  it("marks a build that differs from the Plan, on every screen", () => {
    const markup = render(differing);

    /* The amber mark, its words read and not seen. */
    expect(markup).toMatch(
      /data-slot="collector-marks"[^>]*><span class="[^"]*text-warn-ink/,
    );
    expect(markup).toContain(
      '<span class="sr-only">, Differs from the Plan</span>',
    );
  });

  it("shows the Pokémon you have on its way, with the planned one after an arrow", () => {
    const markup = render(charmander, { slot: 3 });

    expect(nameOf(markup)).toBe("Charmander");
    expect(markup).toContain('data-slot="collector-goal"');
    /* The species alone is no build difference: no amber mark. */
    expect(markup).not.toContain("collector-marks");
    expect(markup).toContain(
      "target 3, Planned 3. Charmander took another branch of Planned 3&#x27;s family",
    );
  });

  it("draws a target not caught yet as the planned silhouette, with its trade note read", () => {
    const markup = render([], { otherVersionName: "Shield" });

    expect(nameOf(markup)).toBe("Planned 1");
    expect(markup).toContain("empty-slot");
    expect(markup).not.toContain("collector-goal");
    expect(markup).toContain(
      "Catch Planned 1 or one of its family to start this target. Shield only: trade for it",
    );
    expect(render(exact, { otherVersionName: "Shield" })).not.toContain(
      "Shield only",
    );
  });
});
