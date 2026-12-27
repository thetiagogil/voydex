import { modules } from "@/config/modules";
import { appRoutes, PLAN_PATH, PLAY_PATH } from "@/config/routes";
import { findSettingsSection } from "@/config/settings-sections";

export type AppNavigationLink = {
  /* Current only on its own page, not under it (Home, whose path holds every view). */
  exact?: boolean;
  href: string;
  label: string;
  /* The path the link stays current under; its own href when not given. */
  section?: string;
};

export type MainlineNavigationLink = AppNavigationLink & {
  /* Every path the view stays current under, when its pages don't share one. */
  sections?: readonly string[];
  /* The bottom bar's shorter name, such as "Planner" for Team Planner. */
  shortLabel: string;
  slug: string;
};

type MainlineView = { href: string; label: string; slug: string };

/* Views that live under You on phones instead of in the bottom bar (v3). */
const youSectionHrefs = new Set<string>([
  appRoutes.mainlineCollection,
  appRoutes.mainlineStats,
]);

/* The Planner's pages: a Plan's own, your Plans and the Simulator. */
const plannerSections = [
  appRoutes.mainlinePlanNew(),
  appRoutes.mainlinePlans,
  appRoutes.mainlineSimulator,
];

/*
 * The app's bar: Mainline's views sit in the middle in the order the module
 * lists them (Home, Plays, Planner, Statistics, Collection as each
 * ships) and the Codex sits beside your account.
 */
export const mainlineLinks: readonly MainlineNavigationLink[] = (
  modules.mainline.views as readonly MainlineView[]
).map((view) => {
  const isPlanner = view.slug === "planner";

  return {
    exact: view.href === appRoutes.mainline,
    href: view.href,
    label: view.label,
    sections: isPlanner ? plannerSections : undefined,
    shortLabel: isPlanner ? "Planner" : view.label,
    slug: view.slug,
  };
});

/*
 * Phones (below 768px): Plays and the Planner, then the Codex and You.
 * Home opens under Plays; Statistics and Collection are reached from You.
 */
export const tabBarLinks: readonly MainlineNavigationLink[] =
  mainlineLinks.filter(
    (link) =>
      link.href !== appRoutes.mainline && !youSectionHrefs.has(link.href),
  );

/* Whether a bottom bar tab is the one you are in: Plays holds Home too. */
export const isCurrentTab = (pathname: string, link: MainlineNavigationLink) =>
  isCurrentBarItem(pathname, link) ||
  (link.href === appRoutes.mainlinePlays && pathname === appRoutes.mainline);

/* A Play's pages, which wear the Play's own bars on phones. */
export const isPlayPath = (pathname: string) =>
  pathname === PLAY_PATH || pathname.startsWith(`${PLAY_PATH}/`);

/* What the phone's title bar says on a page, and where its arrow goes back to. */
export type PhoneBarPage = {
  back?: { href: string; label: string };
  title: string;
};

const backTo = (href: string, label: string) => ({
  href,
  label: `Back to ${label}`,
});

/*
 * The phone's title bar for a page outside a Play: the page's name, with a
 * back arrow on a page you reach from another (an entry from its list, the
 * pages under You). Null for a page the bar has no name for, where it shows
 * the V and the name.
 */
export const getPhoneBarPage = (
  pathname: string,
  /* The address's query: a Settings section is a page of its own. */
  search?: Pick<URLSearchParams, "get"> | null,
): PhoneBarPage | null => {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  const you = backTo(appRoutes.you, "You");

  if (path === appRoutes.settings) {
    const section = findSettingsSection(search?.get("section"));

    if (section) {
      return {
        back: backTo(appRoutes.settings, "Settings"),
        title: section.title,
      };
    }
  }

  switch (path) {
    /* Where the app opens is the Plays tab on a phone. */
    case appRoutes.mainline:
    case appRoutes.mainlinePlays:
      return { title: "Plays" };
    case appRoutes.mainlinePlanNew():
    case PLAN_PATH:
      return {
        back: backTo(appRoutes.mainlinePlans, "Planner"),
        title: "Team Planner",
      };
    case appRoutes.mainlinePlanImport():
      return {
        back: backTo(appRoutes.mainlinePlans, "Planner"),
        title: "Import a team",
      };
    case appRoutes.mainlinePlans:
      return { title: "Planner" };
    case appRoutes.mainlineSimulator:
      return {
        back: backTo(appRoutes.mainlinePlans, "Planner"),
        title: "Simulator",
      };
    case appRoutes.codexPokemon:
      return { title: "Pokémon" };
    case appRoutes.codexGames:
      return { title: "Games" };
    case appRoutes.you:
      return { title: "You" };
    case appRoutes.mainlineStats:
      return { back: you, title: "Statistics" };
    case appRoutes.mainlineCollection:
      return { back: you, title: "Collection" };
    case appRoutes.mainlineLibrary:
      return { back: you, title: "Library" };
    case appRoutes.settings:
      return { back: you, title: "Settings" };
  }

  const gamePage = path.match(/^\/app\/codex\/games\/([^/]+)(\/.+)?$/);

  if (gamePage?.[1]) {
    return gamePage[2]
      ? {
          back: backTo(appRoutes.codexVersionGroup(gamePage[1]), "the game"),
          title: "Games",
        }
      : { back: backTo(appRoutes.codexGames, "Games"), title: "Games" };
  }

  if (path.startsWith(`${appRoutes.codexPokemon}/`)) {
    return {
      back: backTo(appRoutes.codexPokemon, "Pokémon"),
      title: "Pokémon",
    };
  }

  return null;
};

export const codexLink: AppNavigationLink = {
  href: modules.codex.defaultHref,
  label: modules.codex.label,
  section: modules.codex.basePath,
};

export type CodexViewLink = AppNavigationLink & {
  description: string;
  slug: (typeof modules.codex.views)[number]["slug"];
};

/* The Codex's pages, which its menu offers on every bar (Pokémon, Games). */
export const codexViewLinks: readonly CodexViewLink[] = modules.codex.views.map(
  (view) => ({
    description: view.description,
    href: view.href,
    label: view.label,
    slug: view.slug,
  }),
);

/* One page in a bar item's menu. */
export type BarMenuView = AppNavigationLink & {
  description: string;
  icon: "favourites" | "games" | "planner" | "plans" | "pokemon" | "simulator";
};

/* One item of the app's bars: a link, or a name that opens its pages. */
export type AppBarItem = AppNavigationLink & {
  /* Every path the item stays current under, when its pages don't share one. */
  sections?: readonly string[];
  views?: readonly BarMenuView[];
};

const codexViewIcons = { games: "games", pokemon: "pokemon" } as const;

const barMenuViews: Partial<Record<string, readonly BarMenuView[]>> = {
  collection: [
    {
      description: "Every Pokémon you've had on a team",
      href: appRoutes.mainlineCollection,
      icon: "pokemon",
      label: "Pokémon",
    },
    {
      description: "The Pokémon you hearted in the Codex",
      href: appRoutes.mainlineCollectionFavourites,
      icon: "favourites",
      label: "Favourites",
    },
    {
      description: "The games you've played",
      href: appRoutes.mainlineCollectionGames,
      icon: "games",
      label: "Games",
    },
  ],
  planner: [
    {
      description: "The teams you plan ahead",
      href: appRoutes.mainlinePlans,
      icon: "plans",
      label: "Plans",
    },
    {
      description: "Put two teams against each other",
      href: appRoutes.mainlineSimulator,
      icon: "simulator",
      label: "Simulator",
    },
  ],
};

/*
 * The app's top bar, in order: Mainline's views, then the Codex. Planner,
 * Collection and the Codex open a menu of their pages, so each is one step
 * away; the rest are plain links.
 */
export const appBarItems: readonly AppBarItem[] = [
  ...mainlineLinks.map((link): AppBarItem => ({
    ...link,
    views: barMenuViews[link.slug],
  })),
  {
    ...codexLink,
    views: codexViewLinks.map((view) => ({
      ...view,
      icon: codexViewIcons[view.slug],
    })),
  },
];

/* Whether the bar item is the one you are in. */
export const isCurrentBarItem = (pathname: string, item: AppBarItem) =>
  item.sections
    ? item.sections.some((section) =>
        isCurrentLink(pathname, { href: section, label: item.label }),
      )
    : isCurrentLink(pathname, item);

/*
 * Whether a menu's page is the one you are on. Pages that share a path are
 * told apart by their `view` (`/app/collection?view=games`).
 */
export const isCurrentBarView = (
  pathname: string,
  view: string | null,
  link: AppNavigationLink,
) => {
  const [path, query = ""] = link.href.split("?");

  return (
    isCurrentLink(pathname, { ...link, href: path }) &&
    (new URLSearchParams(query).get("view") ?? "") === (view ?? "")
  );
};

/* Your rules and tags, from the You menu (and the You page on phones). */
export const libraryLink: AppNavigationLink = {
  href: appRoutes.mainlineLibrary,
  label: "Library",
};

export const accountLink: AppNavigationLink = {
  href: appRoutes.settings,
  label: "Settings",
};

/* The You tab stays current on the pages about you: You, Settings, Library, Statistics and Collection. */
export const youLinks: readonly AppNavigationLink[] = [
  { href: appRoutes.you, label: "You" },
  accountLink,
  libraryLink,
  ...mainlineLinks.filter((link) => youSectionHrefs.has(link.href)),
];

/* The site's bar: the front page's parts, which scroll to them. */
export const publicLinks: readonly AppNavigationLink[] = [
  { href: appRoutes.howItWorks, label: "How it works" },
  { href: appRoutes.install, label: "Install" },
];

export const isCurrentLink = (pathname: string, link: AppNavigationLink) => {
  const section = link.section ?? link.href;

  return (
    pathname === section || (!link.exact && pathname.startsWith(`${section}/`))
  );
};
