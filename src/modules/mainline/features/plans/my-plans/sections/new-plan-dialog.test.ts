import { describe, expect, it } from "vitest";

import { getNewPlanPath } from "@/modules/mainline/features/plans/my-plans/sections/new-plan-dialog";
import type { GameShelfGame } from "@/modules/reference/features/games/types";

const game = (slug: string, versionGroupSlug: string) =>
  ({ slug, versionGroupSlug }) as GameShelfGame;

const games = [
  game("scarlet", "sv"),
  game("violet", "sv"),
  game("yellow", "yellow"),
];

describe("getNewPlanPath", () => {
  it("opens a game with two versions on the version picked", () => {
    expect(getNewPlanPath(games[0], games)).toBe(
      "/app/planner?vg=sv&version=scarlet",
    );
  });

  it("opens a game with one version on the game alone", () => {
    expect(getNewPlanPath(games[2], games)).toBe("/app/planner?vg=yellow");
  });
});
