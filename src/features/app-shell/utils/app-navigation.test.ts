import { describe, expect, it } from "vitest";

import {
  accountLink,
  appBarItems,
  codexLink,
  codexViewLinks,
  getPhoneBarPage,
  isCurrentBarItem,
  isCurrentTab,
  isPlayPath,
  isCurrentBarView,
  isCurrentLink,
  mainlineLinks,
  publicLinks,
  tabBarLinks,
  youLinks,
} from "./app-navigation";

describe("app navigation", () => {
  it("keeps Plays current inside a Play", () => {
    const plays = mainlineLinks.find((link) => link.slug === "plays");

    expect(plays).toBeDefined();
    expect(isCurrentLink("/app/plays", plays!)).toBe(true);
    expect(isCurrentLink("/app/plays/play/team", plays!)).toBe(true);
  });

  it("keeps Home current only on Home itself", () => {
    const home = { exact: true, href: "/app", label: "Home" };

    expect(isCurrentLink("/app", home)).toBe(true);
    expect(isCurrentLink("/app/plays", home)).toBe(false);
  });

  it("keeps the Codex current across its sections", () => {
    expect(codexLink.href).toBe("/app/codex/pokemon");
    expect(isCurrentLink("/app/codex/games/sword", codexLink)).toBe(true);
    expect(isCurrentLink("/app/codex/pokemon/bulbasaur", codexLink)).toBe(true);
  });

  it("offers the Codex's pages, each current under its own path", () => {
    expect(codexViewLinks.map((link) => link.label)).toEqual([
      "Pokémon",
      "Games",
    ]);
    const [pokemon, games] = codexViewLinks;

    expect(isCurrentLink("/app/codex/pokemon/bulbasaur", pokemon!)).toBe(true);
    expect(isCurrentLink("/app/codex/pokemon/bulbasaur", games!)).toBe(false);
    expect(isCurrentLink("/app/codex/games/sword-shield", games!)).toBe(true);
  });

  it("does not match a path that only shares a prefix", () => {
    expect(isCurrentLink("/codexes", codexLink)).toBe(false);
    expect(isCurrentLink("/settings-old", accountLink)).toBe(false);
    expect(isCurrentLink("/app/settings", accountLink)).toBe(true);
  });

  it("leaves Statistics and Collection to You on phones", () => {
    expect(
      tabBarLinks.some(
        (link) =>
          link.href === "/app/statistics" || link.href === "/app/collection",
      ),
    ).toBe(false);
    expect(tabBarLinks.length).toBeGreaterThan(0);
  });

  it("calls the planner Planner on the bottom bar and keeps it current on Plans", () => {
    const planner = tabBarLinks.find((link) => link.slug === "planner")!;

    expect(planner.shortLabel).toBe("Planner");
    expect(planner.href).toBe("/app/plans");
    expect(isCurrentBarItem("/app/planner", planner)).toBe(true);
    expect(isCurrentBarItem("/app/plans", planner)).toBe(true);
    expect(isCurrentBarItem("/app/simulator", planner)).toBe(true);
    expect(isCurrentBarItem("/app/plays", planner)).toBe(false);
  });

  it("keeps You current on the pages about you", () => {
    const isYouCurrent = (pathname: string) =>
      youLinks.some((link) => isCurrentLink(pathname, link));

    expect(isYouCurrent("/app/you")).toBe(true);
    expect(isYouCurrent("/app/settings")).toBe(true);
    expect(isYouCurrent("/app/plays")).toBe(false);
  });

  it("links the site's bar to the front page's parts", () => {
    expect(publicLinks).toEqual([
      { href: "/#how-it-works", label: "How it works" },
      { href: "/#install", label: "Install" },
    ]);
  });

  it("gives Planner, Collection and the Codex a menu of their pages", () => {
    const withMenus = appBarItems.filter((item) => item.views);

    expect(appBarItems.map((item) => item.label)).toEqual([
      "Home",
      "Plays",
      "Planner",
      "Statistics",
      "Collection",
      "Codex",
    ]);
    expect(withMenus.map((item) => item.label)).toEqual([
      "Planner",
      "Collection",
      "Codex",
    ]);
    expect(
      withMenus.map((item) => item.views?.map((view) => view.label)),
    ).toEqual([
      ["Plans", "Simulator"],
      ["Pokémon", "Favourites", "Games"],
      ["Pokémon", "Games"],
    ]);
  });

  it("keeps Planner current on the planner and on Plans", () => {
    const planner = appBarItems.find((item) => item.label === "Planner")!;

    expect(isCurrentBarItem("/app/planner", planner)).toBe(true);
    expect(isCurrentBarItem("/app/plans", planner)).toBe(true);
    expect(isCurrentBarItem("/app/plays", planner)).toBe(false);
  });

  it("tells a menu's pages apart by their view when they share a path", () => {
    const [pokemon, , games] = appBarItems.find(
      (item) => item.label === "Collection",
    )!.views!;

    expect(isCurrentBarView("/app/collection", null, pokemon)).toBe(true);
    expect(isCurrentBarView("/app/collection", "games", pokemon)).toBe(false);
    expect(isCurrentBarView("/app/collection", "games", games)).toBe(true);
    expect(isCurrentBarView("/app/plays", "games", games)).toBe(false);
  });

  it("marks the Planner's page you are on in its menu", () => {
    const [plans, simulator] = appBarItems.find(
      (item) => item.label === "Planner",
    )!.views!;

    expect(isCurrentBarView("/app/plans", null, plans)).toBe(true);
    expect(isCurrentBarView("/app/simulator", null, plans)).toBe(false);
    expect(isCurrentBarView("/app/simulator", null, simulator)).toBe(true);
  });

  it("keeps a Codex page current on its entries", () => {
    const [pokemon] = appBarItems.find(
      (item) => item.label === "Codex",
    )!.views!;

    expect(isCurrentBarView("/app/codex/pokemon/pikachu", null, pokemon)).toBe(
      true,
    );
  });

  it("gives phones four tabs: Plays and the Planner, then the Codex and You", () => {
    expect(tabBarLinks.map((link) => link.shortLabel)).toEqual([
      "Plays",
      "Planner",
    ]);
  });

  it("keeps Plays current on Home, where the app opens", () => {
    const plays = tabBarLinks.find((link) => link.slug === "plays")!;
    const planner = tabBarLinks.find((link) => link.slug === "planner")!;

    expect(isCurrentTab("/app", plays)).toBe(true);
    expect(isCurrentTab("/app/plays", plays)).toBe(true);
    expect(isCurrentTab("/app", planner)).toBe(false);
    expect(isCurrentTab("/app/plans", planner)).toBe(true);
  });

  it("knows a Play's pages, which wear the Play's own bars", () => {
    expect(isPlayPath("/app/plays/play")).toBe(true);
    expect(isPlayPath("/app/plays/play/team/analysis")).toBe(true);
    expect(isPlayPath("/app/plays")).toBe(false);
    expect(isPlayPath("/app/plays/playground")).toBe(false);
  });

  it("names each page on the phone's title bar, with a way back where it has one", () => {
    /* A phone's first tab is Plays, Home included. */
    expect(getPhoneBarPage("/app")).toEqual({ title: "Plays" });
    expect(getPhoneBarPage("/app/")).toEqual({ title: "Plays" });
    expect(getPhoneBarPage("/app/plays")).toEqual({ title: "Plays" });
    expect(getPhoneBarPage("/app/plays/")).toEqual({ title: "Plays" });
    expect(getPhoneBarPage("/app/planner")).toEqual({
      back: { href: "/app/plans", label: "Back to Planner" },
      title: "Team Planner",
    });
    expect(getPhoneBarPage("/app/plans/plan")).toEqual({
      back: { href: "/app/plans", label: "Back to Planner" },
      title: "Team Planner",
    });
    expect(getPhoneBarPage("/app/simulator")).toEqual({
      back: { href: "/app/plans", label: "Back to Planner" },
      title: "Simulator",
    });
    expect(getPhoneBarPage("/app/plans/import")).toEqual({
      back: { href: "/app/plans", label: "Back to Planner" },
      title: "Import a team",
    });
    expect(getPhoneBarPage("/app/settings")).toEqual({
      back: { href: "/app/you", label: "Back to You" },
      title: "Settings",
    });
    /* A section of Settings is a page of its own, back to the list. */
    expect(
      getPhoneBarPage("/app/settings", new URLSearchParams("section=look")),
    ).toEqual({
      back: { href: "/app/settings", label: "Back to Settings" },
      title: "Look and feel",
    });
    expect(
      getPhoneBarPage("/app/settings", new URLSearchParams("section=nowhere")),
    ).toEqual({
      back: { href: "/app/you", label: "Back to You" },
      title: "Settings",
    });
    expect(getPhoneBarPage("/app/codex/pokemon/pikachu")).toEqual({
      back: { href: "/app/codex/pokemon", label: "Back to Pokémon" },
      title: "Pokémon",
    });
    expect(getPhoneBarPage("/app/codex/games/swsh")).toEqual({
      back: { href: "/app/codex/games", label: "Back to Games" },
      title: "Games",
    });
    expect(getPhoneBarPage("/app/codex/games/swsh/pokedexes/galar")).toEqual({
      back: { href: "/app/codex/games/swsh", label: "Back to the game" },
      title: "Games",
    });
  });
});
