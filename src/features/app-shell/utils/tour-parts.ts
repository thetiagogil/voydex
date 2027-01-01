import type { TourTarget } from "@/config/tour";
import { appRoutes, PLAN_PATH, PLAY_PATH } from "@/config/routes";

export type TourStep = {
  /* Points at the first link or button inside the target: a list's first card. */
  first?: boolean;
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
 * there: how to use the page, a step for each thing you do on it. A step
 * whose target isn't on the screen is left out, so a part reads right on a
 * phone and on a computer. Keep a part to seven steps and a step to a line or
 * two: details belong to the tips.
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
        text: "The story, the Pokédex and the collectibles, ticked off as you go.",
      },
      {
        target: "play-history",
        title: "History",
        text: "Everything you record, in order.",
      },
      {
        target: "play-record",
        title: "Record",
        text: "Press it when something happens in your game: a win, a catch or a note.",
      },
    ],
  },
  {
    key: "play-overview",
    matches: on(PLAY_PATH),
    steps: [
      {
        target: "play-name",
        title: "This Play",
        text: "Tap its name to see and change its status, trainer and playtime.",
      },
      {
        target: "play-facts",
        title: "This Play",
        text: "Its status, trainer and playtime. Press one to change it.",
      },
      {
        target: "play-objective",
        title: "Next objective",
        text: "What comes next in your story. Record it here once it's done.",
      },
      {
        target: "play-stamps",
        title: "Stamp card",
        text: "Each big win gets its stamp, such as a badge. Open one to see it in your story.",
      },
    ],
  },
  {
    key: "team",
    matches: on(`${PLAY_PATH}/team`),
    steps: [
      {
        target: "team-add",
        title: "Add your Pokémon",
        text: "Add each one that joins you: a catch, a gift or a trade.",
      },
      {
        target: "team-card",
        title: "Open a Pokémon",
        text: "Change its level, moves and item, say it evolved or move it to the reserve.",
      },
      {
        target: "team-views",
        title: "More about your team",
        text: "Plan is the team you're aiming for. Analysis shows how this one holds up.",
      },
      {
        target: "team-share",
        title: "Share it",
        text: "Send your team as a link. Anyone can open it, without an account.",
      },
    ],
  },
  {
    key: "team-plan",
    matches: on(`${PLAY_PATH}/team/plan`),
    steps: [
      {
        target: "team-plan-follow",
        title: "Follow a Plan",
        text: "Pick the team you're aiming for, or make a new one in the Planner.",
      },
      {
        target: "team-plan-card",
        title: "What is missing",
        text: "Open one to compare your Pokémon with the planned one.",
      },
    ],
  },
  {
    key: "team-analysis",
    matches: on(`${PLAY_PATH}/team/analysis`),
    steps: [
      {
        target: "analysis-health",
        title: "Team health",
        text: "How your team does as a whole, and what to work on first.",
      },
      {
        target: "analysis-defence",
        title: "Defensive matchups",
        text: "How hard each type hits your Pokémon.",
      },
      {
        target: "analysis-coverage",
        title: "Move coverage",
        text: "The types your moves hit super effectively, and the ones they miss.",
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
    key: "story",
    matches: on(`${PLAY_PATH}/progress/story`),
    steps: [
      {
        target: "story-map",
        title: "Your story on the map",
        text: "Open a town, a road or a cave to see what's there. The list has the whole story in order.",
      },
      {
        target: "story-next",
        title: "Your next step",
        text: "The whole story is here in order. Open a step to see its battles, how your team does in them, and to record it.",
      },
      {
        target: "story-place",
        title: "Places on the way",
        text: "Open one for its battles, gifts, trades and wild Pokémon. Tick its circle once you've passed it.",
      },
      {
        target: "story-record",
        title: "Record",
        text: "Press it once you've done this step. If it has an arrow, that has more ways, such as saving your team with it.",
      },
      {
        target: "story-recorded",
        title: "What you've recorded",
        text: "The list opens at your next step. Open this to look back at the steps behind you.",
      },
      {
        target: "story-options",
        title: "Story options",
        text: "Pick the map or the list where your game has a map. On the list, show every place on the way. If the game has DLC, its stories are here, too.",
      },
      {
        target: "story-scopes",
        title: "DLC",
        text: "Each DLC has its own story. Switch here.",
      },
    ],
  },
  {
    key: "pokedex",
    matches: on(`${PLAY_PATH}/progress/pokedex`),
    steps: [
      {
        first: true,
        target: "pokedex-card",
        title: "Mark a Pokémon",
        text: "Tap a card when you catch it. Tap it again to undo.",
      },
      {
        target: "pokedex-scopes",
        title: "Its Pokédexes",
        text: "This game has more than one, each with its own count. Switch here.",
      },
      {
        target: "list-search",
        title: "Search and filter",
        text: "Find a Pokémon, show only the ones you're missing, or switch a tap from caught to seen.",
      },
    ],
  },
  {
    key: "collectibles",
    matches: on(`${PLAY_PATH}/progress/collectibles`),
    steps: [
      {
        target: "collectibles-pick",
        title: "Collectibles",
        text: "This game has more than one kind. Pick which to see.",
      },
      {
        first: true,
        target: "collectibles-entry",
        title: "Tick what you find",
        text: "They're listed by area. Tap each one when you find it.",
      },
    ],
  },
  {
    key: "history",
    matches: on(`${PLAY_PATH}/history`),
    steps: [
      {
        target: "history-moment",
        title: "Moments",
        text: "What you record anywhere in this Play lands here by itself.",
      },
      {
        target: "history-note",
        title: "Add a note",
        text: "Write down anything else you want to remember.",
      },
      {
        target: "list-search",
        title: "Search and filter",
        text: "Find a moment, or show only one kind.",
      },
    ],
  },
  {
    key: "play-settings",
    matches: on(`${PLAY_PATH}/settings`),
    steps: [
      {
        target: "play-settings",
        title: "Play settings",
        text: "Its name, DLC, rules and tags, and what it keeps track of. You can archive it here, too.",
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
      {
        first: true,
        target: "plans-card",
        title: "Your Plans",
        text: "Open one to change its team.",
      },
    ],
  },
  {
    key: "planner",
    matches: on(appRoutes.mainlinePlanNew(), PLAN_PATH),
    steps: [
      {
        target: "planner-game",
        title: "The game",
        text: "The team is for this game, with only the Pokémon it has. Switch games here.",
      },
      {
        first: true,
        target: "planner-pool",
        title: "Pick a Pokémon",
        text: "Tap one to add it to your team. Tap it again to take it off.",
      },
      {
        target: "list-search",
        title: "Search and filter",
        text: "Find one by name, or show only a type or fully evolved Pokémon.",
      },
      {
        target: "planner-team",
        title: "Your six",
        text: "Each one you pick lands here. Open it to choose its moves, ability and item, or to swap it.",
      },
      {
        target: "planner-random",
        title: "Random team",
        text: "Fills the empty places for you, or picks all six.",
      },
      {
        target: "planner-check",
        title: "Team check",
        text: "What this team is good at and weak to, as you build it.",
      },
      {
        target: "planner-save",
        title: "Save",
        text: "Save the Plan, then follow it from a Play to see how close you are.",
      },
    ],
  },
  {
    key: "simulator",
    matches: on(appRoutes.mainlineSimulator),
    steps: [
      {
        target: "simulator-game",
        title: "The game",
        text: "Both teams are from this game. Switch games here.",
      },
      {
        target: "simulator-yours",
        title: "Your team",
        text: "Take it from a Play or a Plan, or pick any Pokémon. Open one to change its level and moves.",
      },
      {
        target: "simulator-theirs",
        title: "Their team",
        text: "Pick anyone you battle in the game, or make up a team.",
      },
      {
        target: "simulator-answer",
        title: "Who wins",
        text: "How often each team wins, and why. It changes as you change the teams.",
      },
      {
        target: "simulator-saved",
        title: "Keep it",
        text: "Save both teams as they are, to open them again later.",
      },
    ],
  },
  {
    key: "codex-pokemon",
    matches: on(appRoutes.codexPokemon),
    steps: [
      {
        first: true,
        target: "codex-pokemon",
        title: "Pokémon",
        text: "Open one for its types, moves and where to find it.",
      },
      {
        target: "list-search",
        title: "Search and filter",
        text: "Find one by name or number, or show only a type or generation.",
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
      {
        target: "codex-entry-actions",
        title: "This Pokémon",
        text: "Tap the heart to keep it in your favourites. Its shiny colours are here, and its other forms if it has any.",
      },
    ],
  },
  {
    key: "codex-games",
    matches: on(appRoutes.codexGames),
    steps: [
      {
        first: true,
        target: "codex-games",
        title: "Games",
        text: "Open one for its Pokédex, Gym Leaders and version exclusives.",
      },
    ],
  },
  {
    key: "codex-game",
    matches: (pathname) =>
      below(appRoutes.codexGames)(pathname) &&
      !pathname.includes("/pokedexes/"),
    steps: [
      {
        target: "codex-game-pokedexes",
        title: "This game's Pokédex",
        text: "Open it to see every Pokémon in this game, in the game's own order.",
      },
      {
        target: "codex-game-version",
        title: "Versions",
        text: "See each version on its own.",
      },
      {
        target: "codex-game-leaders",
        title: "The big battles",
        text: "Who you meet, in order, with the strongest Pokémon of each.",
      },
      {
        target: "codex-game-exclusives",
        title: "Version exclusives",
        text: "The Pokémon only one version has, so you know what to trade for.",
      },
    ],
  },
  {
    key: "codex-pokedex",
    matches: (pathname) => pathname.includes("/pokedexes/"),
    steps: [
      {
        first: true,
        target: "codex-pokedex-entry",
        title: "Open a Pokémon",
        text: "It opens with its stats, moves and places in this game.",
      },
      {
        target: "codex-pokedex-switch",
        title: "Other Pokédexes",
        text: "This game has more than one. Switch here.",
      },
      {
        target: "list-search",
        title: "Search and filter",
        text: "Find one by name or number, or show only a type.",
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
      {
        first: true,
        target: "collection-card",
        title: "Open a Pokémon",
        text: "See every Play it was part of.",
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
        text: "Rules for a challenge, presets that hold several of them, and tags to sort your Plays.",
      },
      {
        target: "library-new",
        title: "Make your own",
        text: "Make it once here, then use it in any Play.",
      },
    ],
  },
  {
    key: "settings",
    matches: on(appRoutes.settings),
    steps: [
      {
        target: "settings-profile",
        title: "Your trainer",
        text: "Change your name and your icon.",
      },
      {
        target: "settings-defaults",
        title: "New Plays",
        text: "Choose what every new Play keeps track of.",
      },
      {
        target: "settings-data",
        title: "Your data",
        text: "It stays on this device. Export it as a file, or log in to back it up.",
      },
      {
        target: "settings-tour",
        title: "This tour",
        text: "Take it again from here any time.",
      },
    ],
  },
  /*
   * Waits for the download to start, so it comes last: a part before it is
   * never held up.
   */
  {
    key: "download",
    matches: on(appRoutes.mainline, appRoutes.mainlinePlays),
    steps: [
      {
        target: "nav-download",
        title: "Getting ready for offline",
        text: "Every game is downloading in the background. All of Voydex works meanwhile, but only online. Once this ring is full and goes away, it works offline, too.",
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
