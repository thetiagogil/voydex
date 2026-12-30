import { openLocalDb } from "@/platform/local-db/open-local-db";
import { isDeviceNew } from "@/platform/local-db/start-local-db";

/*
 * Opening the device before the app asks for it. The Log in page does: both
 * ways out of it lead into the app, so the database starts while you type
 * and logging in doesn't wait for it.
 *
 * Opening makes the database, so whether the device was new is noted
 * before: a new one picks its trainer while it gets ready. (After a reload
 * the app asks once it is open instead, as it does for any device with no
 * trainer yet.)
 */
let openedNew = false;

/* Opens the device now; the app says it if that fails, and tries again. */
export const openDeviceEarly = async () => {
  if (await isDeviceNew()) openedNew = true;

  await openLocalDb().catch(() => undefined);
};

/* Stays once seen: the visit began on a new device, trainer picked or not. */
let beganNew = false;

/* Whether this is a new device, also when it was opened early. */
export const isFirstVisit = async () => {
  const first = openedNew || (await isDeviceNew());

  if (first) beganNew = true;

  return first;
};

/*
 * Whether this visit began on a new device, which then downloads the
 * database's own files: the start bar gives that wait its share
 * (`startup-steps.ts`). True from the first `isFirstVisit` that saw it.
 */
export const beganOnNewDevice = () => beganNew;

/* The trainer is picked: the device is new no more. */
export const endFirstVisit = () => {
  openedNew = false;
};
