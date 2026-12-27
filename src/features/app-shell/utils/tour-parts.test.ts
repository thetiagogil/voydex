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

/*
 * Every page of the app and the notes it shows, in order. A new page has to
 * be added here: give it a part in `tour-parts.ts`, or none and say why.
 */
const pageNotes: Record<string, readonly string[]> = {
  "/app": ["app", "download"],
  /* Sends you on to the Pokémon list. */
  "/app/codex": [],
  "/app/codex/games": ["codex-games"],
  "/app/codex/games/[versionGroupSlug]": ["codex-game"],
  "/app/codex/games/[versionGroupSlug]/pokedexes/[pokedexSlug]": [
    "codex-pokedex",
  ],
  "/app/codex/pokemon": ["codex-pokemon"],
  "/app/codex/pokemon/[speciesSlug]": ["codex-entry"],
  "/app/collection": ["collection"],
  "/app/library": ["library"],
  "/app/planner": ["planner"],
  "/app/plans": ["plans"],
  /* Saves a shared team and opens the Plan it became. */
  "/app/plans/import": [],
  "/app/plans/plan": ["planner"],
  "/app/plays": ["app", "download"],
  "/app/plays/play": ["play", "play-overview"],
  "/app/plays/play/history": ["play", "history"],
  "/app/plays/play/progress": ["play", "progress"],
  "/app/plays/play/progress/collectibles": ["play", "progress", "collectibles"],
  "/app/plays/play/progress/pokedex": ["play", "progress", "pokedex"],
  "/app/plays/play/progress/story": ["play", "progress", "story"],
  "/app/plays/play/settings": ["play", "play-settings"],
  "/app/plays/play/team": ["play", "team"],
  "/app/plays/play/team/analysis": ["play", "team-analysis"],
  "/app/plays/play/team/plan": ["play", "team-plan"],
  "/app/settings": ["settings"],
  "/app/simulator": ["simulator"],
  "/app/statistics": ["statistics"],
  /* A list of links to pages that have their own. */
  "/app/you": [],
};

/* The app's pages as they are on disk, without the `(group)` folders. */
const pagesOnDisk = readdirSync("src/app", {
  recursive: true,
  encoding: "utf8",
})
  .filter((file) => /(^|\/)page\.tsx$/.test(file))
  .map(
    (file) =>
      `/${file.replace(/\([^)]*\)\//g, "").replace(/\/?page\.tsx$/, "")}`,
  )
  .filter((page) => page === "/app" || page.startsWith("/app/"));

/* The path a page has, without its query. */
const pathOf = (href: string) => href.split("?")[0]!;

describe("the tour's parts", () => {
  it("names every step's target on some screen", () => {
    const missing = tourParts
      .flatMap((part) => part.steps)
      .map((step) => step.target)
      .filter(
        (target) =>
          !new RegExp(`tourTarget\\([^)]*"${target}"`).test(screens) &&
          /* A shared piece names itself, knowing nothing of the tour. */
          !new RegExp(`"?data-tour"?[=:][^,\\n]*"${target}"`).test(screens),
      );

    expect(missing).toEqual([]);
  });

  it("knows every page of the app", () => {
    expect(
      Object.keys(pageNotes).sort(),
      "A page was added or removed: update pageNotes, and give a new page its part of the tour",
    ).toEqual(pagesOnDisk.sort());
  });

  it.each(Object.entries(pageNotes))("shows %s its notes", (page, notes) => {
    const path = page.replace(/\[[^\]]*\]/g, "eevee");

    expect(
      tourParts.filter((part) => part.matches(path)).map((part) => part.key),
    ).toEqual(notes);
  });

  it("keeps each part short enough to read", () => {
    const long = tourParts.flatMap((part) => [
      ...(part.steps.length > 7 ? [part.key] : []),
      ...part.steps
        .filter((step) => step.text.length > 170 || step.text.includes(";"))
        .map((step) => `${part.key}: ${step.title}`),
    ]);

    expect(long).toEqual([]);
  });

  it("gives each part one name", () => {
    const keys = tourParts.map((part) => part.key);

    expect(new Set(keys).size).toBe(keys.length);
  });

  it("reads an address that ends in a slash", () => {
    expect(findTourPart(`${appRoutes.settings}/`, [])?.key).toBe("settings");
  });

  it("goes on to a Play's next part once the first is seen", () => {
    const team = pathOf(appRoutes.mainlinePlayTeam("1"));

    expect(findTourPart(team, [])?.key).toBe("play");
    expect(findTourPart(team, ["play"])?.key).toBe("team");
    expect(findTourPart(team, ["play", "team"])).toBeNull();
  });
});
