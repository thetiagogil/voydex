import {
  readCarriedData,
  writeCarriedData,
  type CarriedData,
} from "@/platform/local-db/carry-data";
import {
  readInstalledSchemaHash,
  type DeviceSchemaSql,
} from "@/platform/local-db/device-schema";
import {
  DeviceProblemError,
  isStorageFullError,
  type PrepareStep,
} from "@/platform/local-db/prepare-device";
import type { LocalDbHandle } from "@/platform/local-db/start-local-db";

/*
 * Opening the device database on the first visit after its library moved to
 * a newer Postgres, which can't open the files the older one left: the
 * older library reads everything out, then the newer one takes it in, as it
 * was (`carry-data.ts`). One after the other, so a phone never holds both.
 *
 * The older database is only ever read, and stays until a later visit
 * finds the new one complete. Whatever stops this half-way, the next open
 * starts over from it.
 */

/* Where one library's database is; the browser's in `open-local-db.ts`. */
export type DeviceStore = {
  exists: () => Promise<boolean>;
  remove: () => Promise<void>;
  start: () => Promise<LocalDbHandle>;
};

export type OlderDeviceStore = DeviceStore & {
  /* Open in another tab, on the version of the app before this one. */
  isInUse: () => Promise<boolean>;
  /*
   * Brings the older database up to the app's schema with its own library,
   * and returns that schema. Stops the database when it can't.
   */
  prepare: (handle: LocalDbHandle) => Promise<DeviceSchemaSql>;
};

export type CarryDeviceOptions = {
  current: DeviceStore;
  older: OlderDeviceStore;
  onStep: (step: PrepareStep) => void;
  /* Resolves once everything saved in the new database is written. */
  waitForWrites: () => Promise<void>;
};

const toCarryProblem = (error: unknown) => {
  if (error instanceof DeviceProblemError) return error;

  return isStorageFullError(error)
    ? new DeviceProblemError(
        "storage-full",
        "This device is out of room for Voydex's data.",
        error,
      )
    : new DeviceProblemError(
        "carry-failed",
        "Voydex couldn't bring the data on this device over. Nothing was lost.",
        error,
      );
};

/*
 * Starts the older library, which downloads now: the offline copy leaves it
 * out, since only a device like this one needs it.
 */
const startOlder = async (older: OlderDeviceStore) => {
  try {
    return await older.start();
  } catch (error) {
    if (navigator.onLine === false && !isStorageFullError(error)) {
      throw new DeviceProblemError(
        "offline",
        "Voydex needs the internet to update the data on this device.",
        error,
      );
    }

    throw error;
  }
};

/* Everything in the older database; null when it was never set up. */
const readOlder = async ({
  older,
  onStep,
}: CarryDeviceOptions): Promise<{
  data: CarriedData;
  schema: DeviceSchemaSql;
} | null> => {
  const handle = await startOlder(older);

  try {
    if ((await readInstalledSchemaHash(handle.localDb)) === null) return null;

    const schema = await older.prepare(handle);

    onStep({ step: "carrying" });

    return { data: await readCarriedData(handle.localDb), schema };
  } finally {
    await handle.stop();
  }
};

const carryOver = async (options: CarryDeviceOptions) => {
  const { current, waitForWrites } = options;
  const carried = await readOlder(options);
  const handle = await current.start();

  if (!carried) return handle;

  try {
    await writeCarriedData(handle.localDb, carried.schema, carried.data);
    await waitForWrites();

    return handle;
  } catch (error) {
    await handle.stop();
    /* Half of it may be there: the next try starts from an empty one. */
    await current.remove().catch(() => undefined);
    throw error;
  }
};

/*
 * Starts the device database, with the older one's data in it when there is
 * one. Two tabs opening at once take turns, so the second finds it done.
 */
export const startCarriedDevice = async (
  options: CarryDeviceOptions,
): Promise<LocalDbHandle> => {
  const { current, older } = options;

  if (!(await older.exists())) return current.start();

  return navigator.locks.request("voydex-carry-device", async () => {
    if (await current.exists()) {
      const handle = await current.start();

      if ((await readInstalledSchemaHash(handle.localDb)) !== null) {
        /* Carried over on an earlier visit: the older one can go. */
        void older.remove().catch(() => undefined);

        return handle;
      }

      /* That visit was cut short before the data was in. */
      await handle.stop();
    }

    if (await older.isInUse()) {
      throw new DeviceProblemError(
        "other-tab",
        "Voydex is open in another tab, on an older version.",
      );
    }

    return carryOver(options).catch((error: unknown) => {
      throw toCarryProblem(error);
    });
  });
};
