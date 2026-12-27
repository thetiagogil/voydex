import {
  parseSavedSetups,
  parseSetup,
} from "@/modules/mainline/features/simulator/data/simulator-storage";
import type {
  SavedSimulatorSetup,
  SimulatorSetup,
} from "@/modules/mainline/features/simulator/types";

/*
 * Setups kept in this browser, one set per trainer, so someone else signing
 * in here never sees yours: the one you're on, which survives a reload, and
 * the ones you saved. A browser that keeps nothing (a full or blocked
 * store) still runs the Simulator, and a save says it didn't work.
 */
const currentKey = (trainerId: string) =>
  `voydex.simulator.current:${trainerId}`;
const savedKey = (trainerId: string) => `voydex.simulator.saved:${trainerId}`;

const read = (key: string) => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const write = (key: string, value: unknown) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));

    return true;
  } catch {
    return false;
  }
};

export const readCurrentSetup = (trainerId: string) =>
  parseSetup(read(currentKey(trainerId)));

export const writeCurrentSetup = (trainerId: string, setup: SimulatorSetup) =>
  write(currentKey(trainerId), setup);

export const readSavedSetups = (trainerId: string) =>
  parseSavedSetups(read(savedKey(trainerId)));

/* False when this browser couldn't keep them. */
export const writeSavedSetups = (
  trainerId: string,
  setups: SavedSimulatorSetup[],
) => write(savedKey(trainerId), setups);
