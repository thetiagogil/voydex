import { describe, expect, it } from "vitest";

import { appRoutes } from "@/config/routes";
import {
  getMainlinePlayMarkedPath,
  getMainlinePlayNavigationState,
  getMainlinePlayProgressViews,
  getMainlinePlayTabChange,
  getMainlinePlayTeamViews,
} from "@/modules/mainline/features/plays/hub/shell/mainline-play-navigation-model";

const playId = "00000000-0000-4000-8000-000000000001";

describe("getMainlinePlayNavigationState", () => {
  it.each([
    [
      "/app/plays/play",
      {
        activeProgressView: null,
        activeSection: "overview",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/team",
      {
        activeProgressView: null,
        activeSection: "team",
        activeTeamView: "roster",
      },
    ],
    [
      "/app/plays/play/team/plan",
      {
        activeProgressView: null,
        activeSection: "team",
        activeTeamView: "plan",
      },
    ],
    [
      "/app/plays/play/team/analysis",
      {
        activeProgressView: null,
        activeSection: "team",
        activeTeamView: "analysis",
      },
    ],
    [
      "/app/plays/play/progress",
      {
        activeProgressView: "story",
        activeSection: "progress",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/progress/story",
      {
        activeProgressView: "story",
        activeSection: "progress",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/progress/pokedex",
      {
        activeProgressView: "pokedex",
        activeSection: "progress",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/progress/collectibles",
      {
        activeProgressView: "collectibles",
        activeSection: "progress",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/history",
      {
        activeProgressView: null,
        activeSection: "history",
        activeTeamView: null,
      },
    ],
    [
      "/app/plays/play/settings",
      {
        activeProgressView: null,
        activeSection: "settings",
        activeTeamView: null,
      },
    ],
  ])("maps %s to its section and child view", (pathname, expected) => {
    expect(getMainlinePlayNavigationState(pathname, playId)).toEqual(expected);
  });

  it("keeps compound sections active for unknown child routes", () => {
    expect(
      getMainlinePlayNavigationState(
        "/app/plays/play/team/future-view",
        playId,
      ),
    ).toEqual({
      activeProgressView: null,
      activeSection: "team",
      activeTeamView: null,
    });
    expect(
      getMainlinePlayNavigationState(
        "/app/plays/play/progress/future-view",
        playId,
      ),
    ).toEqual({
      activeProgressView: null,
      activeSection: "progress",
      activeTeamView: null,
    });
  });

  it("accepts trailing slashes on route-backed views", () => {
    expect(
      getMainlinePlayNavigationState("/app/plays/play/team/plan/", playId),
    ).toEqual({
      activeProgressView: null,
      activeSection: "team",
      activeTeamView: "plan",
    });
  });
});

describe("getMainlinePlayMarkedPath", () => {
  const analysis = "/app/plays/play/team/analysis";
  const story = "/app/plays/play/progress/story";

  /* A picked tab's href carries the Play's id in its query. */
  it("lights a picked tab whose href carries the Play's query", () => {
    expect(
      getMainlinePlayNavigationState(
        getMainlinePlayMarkedPath(analysis, {
          from: analysis,
          href: `/app/plays/play/team/plan?id=${playId}`,
        }),
        playId,
      ),
    ).toEqual({
      activeProgressView: null,
      activeSection: "team",
      activeTeamView: "plan",
    });
  });

  it("lights the picked tab while its page is on the way", () => {
    expect(
      getMainlinePlayNavigationState(
        getMainlinePlayMarkedPath(analysis, { from: analysis, href: story }),
        playId,
      ),
    ).toEqual({
      activeProgressView: "story",
      activeSection: "progress",
      activeTeamView: null,
    });
  });

  it("follows the page once it arrives, and ignores a stale pick", () => {
    expect(getMainlinePlayMarkedPath(analysis, null)).toBe(analysis);
    expect(
      getMainlinePlayMarkedPath(analysis, { from: story, href: story }),
    ).toBe(analysis);
  });
});

describe("getMainlinePlayTabChange", () => {
  const pathOf = (href: string) => href.split("?")[0] ?? href;
  /* Every page, as the tabs and their menus list them. */
  const pages = [
    appRoutes.mainlinePlay(playId),
    ...getMainlinePlayTeamViews(playId).map(({ href }) => href),
    ...getMainlinePlayProgressViews(playId, {
      collectiblesAvailable: true,
      storyTracked: true,
    }).map(({ href }) => href),
    appRoutes.mainlinePlayHistory(playId),
    appRoutes.mainlinePlaySettings(playId),
  ];

  it("slides toward the tab picked, for every pair of tabs", () => {
    pages.forEach((from, current) =>
      pages.forEach((href, picked) => {
        if (current === picked) return;

        expect(getMainlinePlayTabChange(pathOf(from), href, playId)).toEqual([
          "page",
          picked > current ? "tab-forward" : "tab-back",
        ]);
      }),
    );
  });

  it("is a plain page change for the tab you are on, or from elsewhere", () => {
    const history = appRoutes.mainlinePlayHistory(playId);

    expect(getMainlinePlayTabChange(pathOf(history), history, playId)).toEqual([
      "page",
    ]);
    expect(getMainlinePlayTabChange("/app/plays", history, playId)).toEqual([
      "page",
    ]);
  });
});
