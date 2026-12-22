import { appRoutes } from "@/config/routes";
import { getTabChange } from "@/shared/components/actions/link";

export type MainlinePlaySection =
  "history" | "overview" | "progress" | "settings" | "team";
export type MainlinePlayTeamView = "analysis" | "plan" | "roster";
export type MainlinePlayProgressView = "collectibles" | "pokedex" | "story";

export type MainlinePlayNavigationState = {
  activeProgressView: MainlinePlayProgressView | null;
  activeSection: MainlinePlaySection | null;
  activeTeamView: MainlinePlayTeamView | null;
};

/* One view of a Play's section: where it is and its name. */
export type MainlinePlayView<TView extends string> = {
  href: string;
  label: string;
  value: TView;
};

/* Team's views, in the order every screen lists them. */
export const getMainlinePlayTeamViews = (
  playId: string,
): MainlinePlayView<MainlinePlayTeamView>[] => [
  {
    href: appRoutes.mainlinePlayTeam(playId),
    label: "Roster",
    value: "roster",
  },
  {
    href: appRoutes.mainlinePlayTeamPlan(playId),
    label: "Plan",
    value: "plan",
  },
  {
    href: appRoutes.mainlinePlayTeamAnalysis(playId),
    label: "Analysis",
    value: "analysis",
  },
];

/*
 * Progress's views: Story until the Play turns it off, the Pokédex, and
 * Collectibles where the game has them and the Play tracks them.
 */
export const getMainlinePlayProgressViews = (
  playId: string,
  {
    collectiblesAvailable,
    storyTracked,
  }: { collectiblesAvailable: boolean; storyTracked: boolean },
): MainlinePlayView<MainlinePlayProgressView>[] => [
  ...(storyTracked
    ? [
        {
          href: appRoutes.mainlinePlayProgressStory(playId),
          label: "Story",
          value: "story" as const,
        },
      ]
    : []),
  {
    href: appRoutes.mainlinePlayProgressPokedex(playId),
    label: "Pokédex",
    value: "pokedex",
  },
  ...(collectiblesAvailable
    ? [
        {
          href: appRoutes.mainlinePlayProgressCollectibles(playId),
          label: "Collectibles",
          value: "collectibles" as const,
        },
      ]
    : []),
];

/* A tab just picked: where it goes, and the page it was picked on. */
export type MainlinePlayPickedTab = { from: string; href: string };

/*
 * The path the tabs mark. While a picked tab's page is still on its way the
 * picked tab lights at once, instead of the old one staying lit until the
 * page arrives and then switching; a pick made on another page is stale.
 */
export const getMainlinePlayMarkedPath = (
  pathname: string,
  picked: MainlinePlayPickedTab | null,
) => (picked && picked.from === pathname ? picked.href : pathname);

/*
 * An address without its query and hash. Every page of a Play has the same
 * query (`?id=`), so the path alone says which tab is current; a picked
 * tab's href still carries its query.
 */
const pathOf = (href: string) => href.split(/[?#]/)[0] ?? href;

const matchesPath = (pathname: string, href: string) => {
  const path = pathOf(pathname);
  const target = pathOf(href);

  return path === target || path === `${target}/`;
};

export const getMainlinePlayNavigationState = (
  pathname: string,
  playId: string,
): MainlinePlayNavigationState => {
  const overviewHref = appRoutes.mainlinePlay(playId);
  const progressHref = appRoutes.mainlinePlayProgress(playId);
  const teamHref = appRoutes.mainlinePlayTeam(playId);

  if (matchesPath(pathname, overviewHref)) {
    return {
      activeProgressView: null,
      activeSection: "overview",
      activeTeamView: null,
    };
  }

  if (matchesPath(pathname, teamHref)) {
    return {
      activeProgressView: null,
      activeSection: "team",
      activeTeamView: "roster",
    };
  }

  const teamViews: Array<{
    href: string;
    view: Exclude<MainlinePlayTeamView, "roster">;
  }> = [
    { href: appRoutes.mainlinePlayTeamPlan(playId), view: "plan" },
    { href: appRoutes.mainlinePlayTeamAnalysis(playId), view: "analysis" },
  ];
  const activeTeamView = teamViews.find(({ href }) =>
    matchesPath(pathname, href),
  )?.view;

  if (activeTeamView) {
    return {
      activeProgressView: null,
      activeSection: "team",
      activeTeamView,
    };
  }

  if (pathOf(pathname).startsWith(`${pathOf(teamHref)}/`)) {
    return {
      activeProgressView: null,
      activeSection: "team",
      activeTeamView: null,
    };
  }

  if (matchesPath(pathname, progressHref)) {
    return {
      activeProgressView: "story",
      activeSection: "progress",
      activeTeamView: null,
    };
  }

  const progressViews: Array<{
    href: string;
    view: MainlinePlayProgressView;
  }> = [
    { href: appRoutes.mainlinePlayProgressStory(playId), view: "story" },
    { href: appRoutes.mainlinePlayProgressPokedex(playId), view: "pokedex" },
    {
      href: appRoutes.mainlinePlayProgressCollectibles(playId),
      view: "collectibles",
    },
  ];
  const activeProgressView = progressViews.find(({ href }) =>
    matchesPath(pathname, href),
  )?.view;

  if (activeProgressView) {
    return {
      activeProgressView,
      activeSection: "progress",
      activeTeamView: null,
    };
  }

  if (pathOf(pathname).startsWith(`${pathOf(progressHref)}/`)) {
    return {
      activeProgressView: null,
      activeSection: "progress",
      activeTeamView: null,
    };
  }

  if (matchesPath(pathname, appRoutes.mainlinePlayHistory(playId))) {
    return {
      activeProgressView: null,
      activeSection: "history",
      activeTeamView: null,
    };
  }

  if (matchesPath(pathname, appRoutes.mainlinePlaySettings(playId))) {
    return {
      activeProgressView: null,
      activeSection: "settings",
      activeTeamView: null,
    };
  }

  return {
    activeProgressView: null,
    activeSection: null,
    activeTeamView: null,
  };
};

/* A Play's pages in the order its tabs list them, Team's and Progress's views included. */
const pageOrder = [
  "overview",
  "roster",
  "plan",
  "analysis",
  "story",
  "pokedex",
  "collectibles",
  "history",
  "settings",
] as const;

const getPagePlace = (pathname: string, playId: string) => {
  const { activeProgressView, activeSection, activeTeamView } =
    getMainlinePlayNavigationState(pathname, playId);
  const page = activeTeamView ?? activeProgressView ?? activeSection;

  return pageOrder.findIndex((name) => name === page);
};

/* Which way a Play's page slides when a tab on `pathname` opens `href`. */
export const getMainlinePlayTabChange = (
  pathname: string,
  href: string,
  playId: string,
) => getTabChange(getPagePlace(pathname, playId), getPagePlace(href, playId));
