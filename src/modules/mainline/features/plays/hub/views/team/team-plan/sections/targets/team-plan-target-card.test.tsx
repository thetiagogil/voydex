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
  props: { compact?: boolean; otherVersionName?: string | null } = {},
) => {
  const plan = buildTeamPlanSummary(
    [buildPlanRow(1, { planned_ability_name: "Blaze" })],
    roster,
  );

  if (!plan?.comparisons[0]) throw new Error("Expected one comparison");

  return renderToStaticMarkup(
    <TeamPlanTargetCard
      compact={props.compact}
      comparison={plan.comparisons[0]}
      mechanics={plan.mechanics}
      onSelect={() => {}}
      otherVersionName={props.otherVersionName ?? null}
    />,
  );
};

const exact = [buildMember("member-1", { ability_name: "Blaze" })];
const differing = [buildMember("member-1", { ability_name: "Solar Power" })];

describe("TeamPlanTargetCard", () => {
  it("says how the target stands under its card on a computer, with no mark on the card", () => {
    const markup = render(differing);

    expect(markup).toContain("Build differs");
    expect(markup).toContain(">1 difference<");
    expect(markup).not.toContain("Differs from the Plan");
  });

  it("is the card alone on a phone, marked only where it differs from the Plan", () => {
    const markup = render(differing, { compact: true });

    /* The amber mark, its words read and not seen. */
    expect(markup).toMatch(
      /data-slot="collector-marks"[^>]*><span class="[^"]*text-warn-ink/,
    );
    expect(markup).toContain(
      '<span class="sr-only">, Differs from the Plan</span>',
    );
    /* Nothing under the card: its button is the whole of it. */
    expect(markup).toMatch(/^(<link[^>]*>)?<button/);
    expect(markup).toMatch(/<\/button>$/);
    expect(markup).not.toContain(">1 difference<");
    /* A screen reader still hears how it stands. */
    expect(markup).toContain("Build differs. 1 difference");

    expect(render(exact, { compact: true })).not.toContain("collector-marks");
    expect(render([], { compact: true })).not.toContain("collector-marks");
  });

  it("reads the trade note of a target only the other game has", () => {
    const markup = render([], { compact: true, otherVersionName: "Shield" });

    expect(markup).toContain("Not found. Shield only: trade for it.");
    expect(
      render(exact, { compact: true, otherVersionName: "Shield" }),
    ).not.toContain("Shield only");
  });
});
