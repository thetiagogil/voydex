import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { buildMember } from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";

import { TeamPlanOffPlanSection } from "./team-plan-off-plan-section";

const render = (...members: Parameters<typeof buildMember>[]) =>
  renderToStaticMarkup(
    <TeamPlanOffPlanSection
      members={members.map(([id, overrides]) =>
        buildMember(id, {
          primaryType: null,
          secondaryType: null,
          ...overrides,
        }),
      )}
      onOpen={() => {}}
    />,
  );

describe("TeamPlanOffPlanSection", () => {
  it("draws a column for the team and one for the reserve, each with its count", () => {
    const markup = render(
      ["a", { species_name: "Rattata" }],
      [
        "b",
        {
          roster_state_name: "Reserve",
          roster_state_slug: "reserve",
          species_name: "Zubat",
        },
      ],
    );

    expect(markup).toMatch(/On the team<span[^>]*>1<\/span>/);
    expect(markup).toMatch(/In reserve<span[^>]*>1<\/span>/);
    expect(markup).toContain("Rattata");
    expect(markup).toContain("Zubat");
  });

  it("opens each one over the page, never on another", () => {
    const markup = render(["a", { species_name: "Rattata" }]);

    expect(markup).toMatch(/<button type="button"[^>]*data-collector-card/);
    expect(markup).not.toContain("href=");
  });

  it("draws no column, and no empty box, for a place with nothing outside the Plan", () => {
    const markup = render(["a", { species_name: "Rattata" }]);

    expect(markup).toContain("On the team");
    expect(markup).not.toContain("In reserve");
    expect(markup).not.toContain("All part of the Plan");
    expect(markup).not.toContain("empty-slot");
  });
});
