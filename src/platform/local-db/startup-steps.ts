import type { PrepareStep } from "@/platform/local-db/prepare-device";

/*
 * The loading between opening the app and showing it, as one list of steps
 * both of its screens share (the device opening, then, right after Log in,
 * the account opening), so it reads as one progress bar from start to
 * finish. Each step names what it does.
 */
export type StartupStepKey =
  "account" | "applying" | "device" | "games" | "pages";

export const startupStepLabels: Record<StartupStepKey, string> = {
  account: "Reading your account",
  applying: "Putting your Plays on this device",
  device: "Opening this device",
  games: "Downloading game data",
  pages: "Getting your pages ready",
};

/*
 * The steps, in order: with an account just logged in, its opening sits
 * between the device and the pages; otherwise the device, then the pages.
 */
export const getStartupSteps = (withAccount: boolean): StartupStepKey[] =>
  withAccount
    ? ["device", "account", "games", "applying", "pages"]
    : ["device", "pages"];

/* The title over the bar, the same on both screens. */
export const getStartupTitle = (withAccount: boolean) =>
  withAccount ? "Bringing your account to this device" : "Opening your Plays";

/*
 * Each step's share of the bar, out of 100 and in the steps' order, by how
 * long it takes, so the bar climbs evenly instead of jumping a whole part
 * for a step that takes a blink. A new device waits longest for the
 * database's own download, which is in "device"; a device that has it
 * opens in a moment and waits for its games and Plays instead.
 */
export const getStartupShares = (withAccount: boolean, isNew: boolean) => {
  if (withAccount) return isNew ? [55, 3, 22, 12, 8] : [10, 5, 45, 25, 15];

  return isNew ? [92, 8] : [60, 40];
};

/* How much of "device" is the database's own download. */
const getEngineShare = (isNew: boolean) => (isNew ? 0.85 : 0.1);

const fractionOf = ({ done, total }: { done: number; total: number }) =>
  total > 0 ? Math.min(Math.max(done / total, 0), 1) : 0;

/*
 * How far "device" is, 0 to 1: the database's own download first, then
 * what is put on the device after it (its first data, or newer game data,
 * whose download and install are half each).
 */
export const getDeviceFraction = (step: PrepareStep | null, isNew: boolean) => {
  const engine = getEngineShare(isNew);

  switch (step?.step) {
    case undefined:
      return 0;
    case "engine":
      return engine * fractionOf(step.progress);
    case "base":
    case "game-data":
      return (
        engine +
        (1 - engine) *
          ((step.progress.step === "installing" ? 0.5 : 0) +
            0.5 * fractionOf(step.progress))
      );
    default:
      return engine;
  }
};

/*
 * How far the whole bar is, 0 to 100: the steps behind the one at hand,
 * and as much of its own share as it has done.
 */
export const getStartupPercent = ({
  current,
  fraction,
  shares,
}: {
  current: number;
  fraction: number;
  shares: number[];
}) => {
  const done = shares
    .slice(0, Math.max(current, 0))
    .reduce((sum, share) => sum + share, 0);
  const own = (shares[current] ?? 0) * Math.min(Math.max(fraction, 0), 1);

  return Math.min(100, Math.floor(done + own));
};
