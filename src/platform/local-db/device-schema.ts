import {
  LocalDbError,
  runQuery,
  toLocalDbError,
  type LocalDb,
} from "@/platform/local-db/local-db";

/* The one local user; `auth.uid()` in device-schema.sql returns this id. */
export const localUserId = "00000000-0000-4000-8000-000000000001";

export const hashSchemaSql = async (sql: string) => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(sql),
  );

  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
};

export type DeviceSchemaResult =
  /* The schema was already on this device and matches the app's. */
  | { status: "ready" }
  /* The schema was installed now. */
  | { status: "installed" }
  /* An older schema is on this device; it needs a device update first. */
  | { status: "outdated" };

/* The installed schema's hash; null on a device with nothing installed. */
export const readInstalledSchemaHash = async (db: LocalDb) => {
  const [{ installed }] = await runQuery<{ installed: boolean }>(
    db,
    "SELECT to_regclass('device.installs') IS NOT NULL AS installed",
  );

  if (!installed) return null;

  const [row] = await runQuery<{ schema_hash: string }>(
    db,
    "SELECT schema_hash FROM device.installs",
  );

  if (!row) {
    throw new LocalDbError("The device database is missing its install.");
  }

  return row.schema_hash;
};

/* The app's schema: its hash and, once read, its SQL. */
export type DeviceSchemaSource = {
  hash: string;
  readSql: () => Promise<string>;
};
export type DeviceSchemaSql = { hash: string; sql: string };

/* The schema's SQL, checked against its hash. */
export const readDeviceSchema = async ({
  hash,
  readSql,
}: DeviceSchemaSource): Promise<DeviceSchemaSql> => {
  const sql = await readSql();

  if ((await hashSchemaSql(sql)) !== hash) {
    throw new LocalDbError(
      "The schema doesn't match its hash. Reload the app and try again.",
    );
  }

  return { hash, sql };
};

/*
 * Puts the schema in an empty database, inside `tx`, with the local user
 * (whose profile and preferences the signup trigger creates).
 */
export const installDeviceSchema = async (
  tx: Pick<LocalDb, "exec" | "query">,
  { hash, sql }: DeviceSchemaSql,
) => {
  await tx.exec(sql);
  await tx.query("INSERT INTO auth.users (id) VALUES ($1)", [localUserId]);
  /*
   * The profile and settings a new device starts with aren't changes of
   * yours: nothing new to back up until you change something.
   */
  await tx.exec("DELETE FROM device.changes");
  await tx.query("INSERT INTO device.installs (schema_hash) VALUES ($1)", [
    hash,
  ]);
};

/*
 * Puts the schema on a new device in one transaction. On a device that has
 * it, only compares the installed schema's hash with the app's, so a
 * returning device never downloads the schema.
 */
export const ensureDeviceSchema = async (
  db: LocalDb,
  source: DeviceSchemaSource,
): Promise<DeviceSchemaResult> => {
  const installedHash = await readInstalledSchemaHash(db);

  if (installedHash !== null) {
    return { status: installedHash === source.hash ? "ready" : "outdated" };
  }

  const schema = await readDeviceSchema(source);

  try {
    await db.transaction((tx) => installDeviceSchema(tx, schema));
  } catch (error) {
    throw toLocalDbError(error);
  }

  return { status: "installed" };
};
