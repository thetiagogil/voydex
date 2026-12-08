import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { CodexPlanTeam } from "./codex-plan-team";

const viewport = vi.hoisted(() => ({ phone: false }));

vi.mock("@/shared/hooks/use-mobile", () => ({
  useIsMobile: () => viewport.phone,
}));
/* The Planner and the device read behind it are not what is tested here. */
vi.mock("../mainline-planner-page", () => ({
  MainlinePlannerPage: () => null,
}));
vi.mock("../client/planner-open-action", () => ({
  openPlannerAction: vi.fn(),
}));

const render = () =>
  renderToStaticMarkup(
    <CodexPlanTeam versionGameSlug="shield" versionGroupSlug="swsh" />,
  );

beforeEach(() => {
  viewport.phone = false;
});

describe("CodexPlanTeam", () => {
  it("from 768px is a button that opens the Planner over the page", () => {
    const markup = render();

    expect(markup).toMatch(
      /<button[^>]*aria-haspopup="dialog"[^>]*>.*Plan a team/,
    );
    expect(markup).not.toContain("<a ");
  });

  it("on a phone is a link to the Planner tab, open on this version", () => {
    viewport.phone = true;

    const markup = render();

    expect(markup).toMatch(
      /<a[^>]*href="\/app\/planner\?vg=swsh&amp;version=shield"[^>]*>.*Plan a team<\/a>/,
    );
    expect(markup).not.toContain("<button");
    expect(markup).not.toContain("dialog");
  });
});
