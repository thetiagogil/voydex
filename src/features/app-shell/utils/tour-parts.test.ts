import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { appRoutes } from "@/config/routes";
import { findTourPart, tourParts } from "@/features/app-shell/utils/tour-parts";

/* Every screen's source, where a step's target has to be named. */
const screens = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx") && !file.endsWith(".test.tsx"))
  .map((file) => readFileSync(join("src", file), "utf8"))
  .join("\n");

/* The path a page has, without its query. */
const pathOf = (href: string) => href.split("?")[0]!;

describe("the tour's parts", () => {
  it("names every step's target on some screen", () => {
    const missing = tourParts
      .flatMap((part) => part.steps)
      .map((step) => step.target)
      .filter(
        (target) => !new RegExp(`tourTarget\\([^)]*"${target}"`).test(screens),
      );

    expect(missing).toEqual([]);
  });

  it("gives each part one name", () => {
    const keys = tourParts.map((part) => part.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it.each([
    [appRoutes.mainline, "app"],
    [appRoutes.mainlinePlays, "app"],
    [pathOf(appRoutes.mainlinePlay("1")), "play"],
    [appRoutes.mainlinePlans, "plans"],
    [appRoutes.mainlinePlanNew(), "planner"],
    [pathOf(appRoutes.mainlinePlan("1")), "planner"],
    [appRoutes.codexPokemon, "codex-pokemon"],
    [appRoutes.codexPokemonSpecies("eevee"), "codex-entry"],
    [appRoutes.codexGames, "codex-games"],
    [appRoutes.mainlineCollection, "collection"],
    [appRoutes.mainlineStats, "statistics"],
    [appRoutes.mainlineLibrary, "library"],
    [`${appRoutes.settings}/`, "settings"],
  ])("shows the right part first on %s", (path, key) => {
    expect(findTourPart(path, [])?.key).toBe(key);
  });

  it("goes on to a Play's next part once the first is seen", () => {
    const team = pathOf(appRoutes.mainlinePlayTeam("1"));

    expect(findTourPart(team, [])?.key).toBe("play");
    expect(findTourPart(team, ["play"])?.key).toBe("team");
    expect(findTourPart(team, ["play", "team"])).toBeNull();
  });
});
