import type { TourTarget } from "@/config/tour";
import { appRoutes, PLAN_PATH, PLAY_PATH } from "@/config/routes";

export type TourStep = {
  /* Points at the first link inside the target, such as a list's first card. */
  firstLink?: boolean;
  target: TourTarget;
  text: string;
  title: string;
};

export type TourPart = {
  key: string;
  matches: (pathname: string) => boolean;
  steps: readonly TourStep[];
};

const on =
  (...pages: string[]) =>
  (pathname: string) =>
    pages.includes(pathname);

const under = (page: string) => (pathname: string) =>
  pathname === page || pathname.startsWith(`${page}/`);

const below = (page: string) => (pathname: string) =>
  pathname.startsWith(`${page}/`);

/*
 * The tour, one short part for each place, shown the first time you get
 * there. A step whose target isn't on the screen is left out, so a part
 * reads right on a phone and on a computer. Keep each part to what the place
 * is for: details belong to the tips.
 */
export const tourParts: readonly TourPart[] = [
  {
    key: "app",
    matches: on(appRoutes.mainline, appRoutes.mainlinePlays),
    steps: [
      {
        target: "nav-plays",
        title: "Plays",
        text: "One Play for each game you're playing. It keeps your team, story and history.",
      },
      {
        target: "nav-planner",
        title: "Planner",
        text: "Try a team before you catch it, and see what it is weak to.",
      },
      {
        target: "nav-codex",
        title: "Codex",
        text: "Look up any Pokémon or game.",
      },
      {
        target: "nav-collection",
        title: "Collection",
        text: "Every Pokémon you own, your favourites and the games you've played.",
      },
      {
        target: "nav-you",
        title: "You",
        text: "Your own pages are here, with Library and Settings.",
      },
    ],
  },
  {
    key: "play",
    matches: under(PLAY_PATH),
    steps: [
      {
        target: "play-overview",
        title: "Overview",
        text: "Where your game stands right now.",
      },
      {
        target: "play-team",
        title: "Team",
        text: "The Pokémon you have, the team you want and what it is weak to.",
      },
      {
        target: "play-progress",
        title: "Progress",
        text: "Tick off the story and the Pokédex as you go.",
      },
      {
        target: "play-history",
        title: "History",
        text: "Everything you record, in order.",
      },
      {
        target: "play-record",
        title: "Record",
        text: "Press it when something happens in your game.",
      },
    ],
  },
  {
    key: "team",
    matches: under(`${PLAY_PATH}/team`),
    steps: [
      {
        target: "team-add",
        title: "Add your Pokémon",
        text: "Add each one you catch. Open one to change it.",
      },
    ],
  },
  {
    key: "progress",
    matches: under(`${PLAY_PATH}/progress`),
    steps: [
      {
        target: "progress-views",
        title: "Progress views",
        text: "Each thing you tick off has its own view. Switch here.",
      },
    ],
  },
  {
    key: "plans",
    matches: on(appRoutes.mainlinePlans),
    steps: [
      {
        target: "plans-new",
        title: "New Plan",
        text: "Pick a game, then put six Pokémon together to try.",
      },
    ],
  },
  {
    key: "planner",
    matches: on(appRoutes.mainlinePlanNew(), PLAN_PATH),
    steps: [
      {
        target: "planner-team",
        title: "Your six",
        text: "Pick Pokémon from the list to fill the places.",
      },
      {
        target: "planner-check",
        title: "Team check",
        text: "What this team is good at and weak to, as you build it.",
      },
    ],
  },
  {
    key: "codex-pokemon",
    matches: on(appRoutes.codexPokemon),
    steps: [
      {
        firstLink: true,
        target: "codex-pokemon",
        title: "Pokémon",
        text: "Open one for its types, moves and where to find it.",
      },
    ],
  },
  {
    key: "codex-entry",
    matches: below(appRoutes.codexPokemon),
    steps: [
      {
        target: "codex-entry-game",
        title: "Choose a game",
        text: "Stats, moves and places change from game to game.",
      },
    ],
  },
  {
    key: "codex-games",
    matches: on(appRoutes.codexGames),
    steps: [
      {
        firstLink: true,
        target: "codex-games",
        title: "Games",
        text: "Open one for its Pokédex, Gym Leaders and version exclusives.",
      },
    ],
  },
  {
    key: "collection",
    matches: on(appRoutes.mainlineCollection),
    steps: [
      {
        target: "collection-views",
        title: "Collection",
        text: "Your Pokémon, favourites and games, across every Play.",
      },
    ],
  },
  {
    key: "statistics",
    matches: on(appRoutes.mainlineStats),
    steps: [
      {
        target: "statistics",
        title: "Statistics",
        text: "Your time played and your team habits, across every Play.",
      },
    ],
  },
  {
    key: "library",
    matches: on(appRoutes.mainlineLibrary),
    steps: [
      {
        target: "library-tabs",
        title: "Library",
        text: "Make a rule, preset or tag once, then use it in any Play.",
      },
    ],
  },
  {
    key: "settings",
    matches: on(appRoutes.settings),
    steps: [
      {
        target: "settings-data",
        title: "Your data",
        text: "It stays on this device. Export it as a file, or log in to back it up.",
      },
    ],
  },
];

/* The next part to show on a page: the first that fits it and wasn't seen. */
export const findTourPart = (pathname: string, seen: readonly string[]) => {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;

  return (
    tourParts.find((part) => !seen.includes(part.key) && part.matches(path)) ??
    null
  );
};
