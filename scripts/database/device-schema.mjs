#!/usr/bin/env node

/*
 * Writes the SQL a new device runs, and its hash, to public/local-db/ (run
 * before `dev` and `build`): the device schema
 * (src/platform/local-db/device-schema.sql), then the built migration, then
 * the device's change records on top of it
 * (src/platform/local-db/device-changes.sql), then what the device leaves
 * out of the server's schema (src/platform/local-db/device-trims.sql), then
 * the device updates it already holds. The app serves them as static files,
 * so a returning device only reads the hash. The schema is gzipped here
 * (0.6 MB down to 0.08), as the host sends a .sql file as it is. The device updates
 * (database/device-updates/) go to updates.json, which only a device with
 * an older schema fetches. PGlite's own file system bundle goes beside them,
 * gzipped (`pglite-bundle.mjs`).
 */

import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";

import { rootDir, supabaseDir } from "./context.mjs";
import { writePgliteBundles } from "./pglite-bundle.mjs";
import {
  deviceUpdatesDir,
  readDeviceUpdates,
} from "./game-data/release-checks.mjs";

/*
 * The schema asks for pgcrypto, but nothing in it uses pgcrypto (Postgres
 * has gen_random_uuid() built in). The device leaves it out rather than
 * download a 1 MB extension for nothing.
 */
const pgcryptoStatement = "CREATE EXTENSION IF NOT EXISTS pgcrypto;";

/*
 * Hosted Supabase's own part of the schema (account backups and their
 * storage folder): the device leaves it out.
 */
const hostedOnlySource = "-- Source: database/schema/07_backups/";

/* The migration without its hosted-only files, by their Source headers. */
export function stripHostedOnly(migrationSql) {
  const rule =
    "-- ============================================================================";
  const parts = migrationSql.split(`${rule}\n-- Source: `);

  return [
    parts[0],
    ...parts
      .slice(1)
      .filter((part) => !`-- Source: ${part}`.startsWith(hostedOnlySource)),
  ].join(`${rule}\n-- Source: `);
}

const updateNamePattern = /^[0-9]{4}-[a-z0-9]+(?:-[a-z0-9]+)*\.sql$/;

const checkUpdateName = (name) => {
  if (!updateNamePattern.test(name)) {
    throw new Error(
      `Device update "${name}" needs a name like 0001-add-play-notes.sql.`,
    );
  }

  return name;
};

/*
 * Fails loudly when the schema asks for an extension the device lacks. A new
 * device gets the current schema, which already holds every device update,
 * so it records them as run.
 */
export function buildDeviceSchemaSql({
  deviceSql,
  deviceTailSql = "",
  deviceTrimSql = "",
  migrationSql,
  updateNames = [],
}) {
  const schemaSql = stripHostedOnly(migrationSql).replace(
    pgcryptoStatement,
    "-- pgcrypto: left out on the device, nothing uses it.",
  );
  const extension = /^\s*CREATE EXTENSION[^;]*;/im.exec(schemaSql);

  if (extension) {
    throw new Error(
      `The device can't run "${extension[0].trim()}". Add the extension to the device database first.`,
    );
  }

  const updatesSql = updateNames.length
    ? `\n\nINSERT INTO device.updates (name)\n    VALUES ${updateNames
        .map((name) => `('${checkUpdateName(name)}')`)
        .join(", ")};\n`
    : "";

  const tailSql = [deviceTailSql, deviceTrimSql]
    .filter((sql) => sql.trim())
    .map((sql) => `\n${sql.trimEnd()}\n`)
    .join("");

  return `${deviceSql.trimEnd()}\n\n${schemaSql.trimEnd()}\n${tailSql}${updatesSql}`;
}

/* The device updates, in the order a device runs them, with their SQL. */
export function readDeviceUpdateFiles() {
  return readDeviceUpdates().map((name) => ({
    name: checkUpdateName(name),
    sql: fs.readFileSync(path.join(deviceUpdatesDir, name), "utf8"),
  }));
}

const readLocalDbFile = (name) =>
  fs.readFileSync(path.join(rootDir, "src/platform/local-db", name), "utf8");

/*
 * What `buildDeviceSchemaSql` takes, from the files. `trimmed: false` keeps
 * everything the server has (the release build, which checks the seeds
 * against the uniqueness guards the device leaves out).
 */
export function readDeviceSchemaParts({ trimmed = true } = {}) {
  return {
    deviceSql: readLocalDbFile("device-schema.sql"),
    deviceTailSql: readLocalDbFile("device-changes.sql"),
    deviceTrimSql: trimmed ? readLocalDbFile("device-trims.sql") : "",
    migrationSql: fs.readFileSync(
      path.join(
        supabaseDir,
        "migrations",
        "00000000000000_voydex_current_schema.sql",
      ),
      "utf8",
    ),
  };
}

export function readDeviceSchemaSql({ trimmed = true } = {}) {
  return buildDeviceSchemaSql({
    ...readDeviceSchemaParts({ trimmed }),
    updateNames: readDeviceUpdates(),
  });
}

/* The same SHA-256 hex digest `hashSchemaSql` gives in the browser. */
export function hashDeviceSchemaSql(sql) {
  return createHash("sha256").update(sql).digest("hex");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sql = readDeviceSchemaSql();
  const outputDir = path.join(rootDir, "public", "local-db");

  fs.mkdirSync(outputDir, { recursive: true });
  /* The plain file an older build wrote here. */
  fs.rmSync(path.join(outputDir, "schema.sql"), { force: true });
  fs.writeFileSync(
    path.join(outputDir, "schema.sql.gz"),
    gzipSync(sql, { level: 9 }),
  );
  fs.writeFileSync(
    path.join(outputDir, "schema-hash.txt"),
    hashDeviceSchemaSql(sql),
  );
  fs.writeFileSync(
    path.join(outputDir, "updates.json"),
    JSON.stringify({ updates: readDeviceUpdateFiles() }),
  );
  writePgliteBundles(path.join(rootDir, "public"));
}
