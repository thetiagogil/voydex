/*
 * The first tour: whether it was offered, is running or is over, and which
 * of its parts this browser has shown. A note for this browser, not part of
 * your data.
 */

/* What a step can point at, by name, wherever it sits on the screen. */
export type TourTarget =
  | "codex-entry-game"
  | "codex-games"
  | "codex-pokemon"
  | "collection-views"
  | "library-tabs"
  | "nav-codex"
  | "nav-collection"
  | "nav-planner"
  | "nav-plays"
  | "nav-you"
  | "planner-check"
  | "planner-team"
  | "plans-new"
  | "play-history"
  | "play-overview"
  | "play-progress"
  | "play-record"
  | "play-team"
  | "progress-views"
  | "settings-data"
  | "statistics"
  | "team-add";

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
