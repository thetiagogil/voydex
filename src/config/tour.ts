/*
 * The first tour: whether it was offered, is running or is over, and which
 * of its parts this browser has shown. A note for this browser, not part of
 * your data.
 */

/*
 * What a step can point at, by name, wherever it sits on the screen. A shared
 * piece that names itself (`list-search`) writes the attribute, since it
 * reads nothing of the app's.
 */
export type TourTarget =
  | "analysis-coverage"
  | "analysis-defence"
  | "analysis-health"
  | "codex-entry-actions"
  | "codex-entry-game"
  | "codex-game-exclusives"
  | "codex-game-leaders"
  | "codex-game-pokedexes"
  | "codex-game-version"
  | "codex-games"
  | "codex-pokedex-entry"
  | "codex-pokedex-switch"
  | "codex-pokemon"
  | "collectibles-entry"
  | "collectibles-pick"
  | "collection-card"
  | "collection-views"
  | "history-moment"
  | "history-note"
  | "library-new"
  | "library-tabs"
  | "list-search"
  | "nav-codex"
  | "nav-collection"
  | "nav-download"
  | "nav-planner"
  | "nav-plays"
  | "nav-you"
  | "planner-check"
  | "planner-game"
  | "planner-pool"
  | "planner-random"
  | "planner-save"
  | "planner-team"
  | "plans-card"
  | "plans-new"
  | "play-facts"
  | "play-history"
  | "play-name"
  | "play-objective"
  | "play-overview"
  | "play-progress"
  | "play-record"
  | "play-settings"
  | "play-stamps"
  | "play-team"
  | "pokedex-card"
  | "pokedex-scopes"
  | "progress-views"
  | "settings-data"
  | "settings-defaults"
  | "settings-profile"
  | "settings-tour"
  | "simulator-answer"
  | "simulator-game"
  | "simulator-saved"
  | "simulator-theirs"
  | "simulator-yours"
  | "statistics"
  | "story-map"
  | "story-next"
  | "story-options"
  | "story-place"
  | "story-record"
  | "story-recorded"
  | "story-scopes"
  | "team-add"
  | "team-card"
  | "team-plan-card"
  | "team-share"
  | "team-plan-follow"
  | "team-views";

/* Names an element for the tour, so moving it keeps its step. */
export const tourTarget = (...targets: TourTarget[]) => ({
  "data-tour": targets.join(" "),
});

export type TourState = {
  /* The parts already shown. */
  seen: readonly string[];
  status: "off" | "offered" | "on";
};

const storageKey = "voydex-tour";
const changed = "voydex-tour-change";

/* What was stored, as text, so a reader can tell when it changed. */
export const readTourNote = () => {
  try {
    return window.localStorage.getItem(storageKey);
  } catch {
    /* Storage refused (a private window): there is no tour. */
    return null;
  }
};

export const parseTourNote = (note: string | null): TourState | null => {
  if (!note) return null;

  try {
    const { seen, status } = JSON.parse(note) as TourState;

    return ["off", "offered", "on"].includes(status) && Array.isArray(seen)
      ? { seen, status }
      : null;
  } catch {
    return null;
  }
};

const readTour = () => parseTourNote(readTourNote());

const writeTour = (state: TourState) => {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    return;
  }

  window.dispatchEvent(new Event(changed));
};

export const subscribeTour = (onChange: () => void) => {
  window.addEventListener(changed, onChange);
  window.addEventListener("storage", onChange);

  return () => {
    window.removeEventListener(changed, onChange);
    window.removeEventListener("storage", onChange);
  };
};

/* Asks once, after the trainer step. A browser that answered isn't asked. */
export const offerTour = () => {
  if (!readTour()) writeTour({ seen: [], status: "offered" });
};

/* From the start, whether it was taken before or not. */
export const startTour = () => writeTour({ seen: [], status: "on" });

export const endTour = () => writeTour({ seen: [], status: "off" });

export const markTourPartSeen = (part: string) => {
  const tour = readTour();

  if (tour?.status === "on" && !tour.seen.includes(part)) {
    writeTour({ seen: [...tour.seen, part], status: "on" });
  }
};
