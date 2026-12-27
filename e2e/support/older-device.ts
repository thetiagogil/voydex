import { readFile } from "node:fs/promises";
import path from "node:path";
import { gunzipSync } from "node:zlib";

import type { Page } from "@playwright/test";
import { PGlite } from "pglite-postgres-18";

import { ensureDeviceSchema } from "@/platform/local-db/device-schema";
import {
  installGame,
  installGameBase,
  parseGameDataVersions,
} from "@/platform/local-db/game-data";
import type { LocalDb } from "@/platform/local-db/local-db";
import { localDbOptions } from "@/platform/local-db/local-db-options";

const root = process.cwd();
/* What the app serves: its schema and game data, as the build made them. */
const schemaDir = path.join(root, "public/local-db");
const gameDataDir = path.join(root, "public/game-data");
const engineDir = path.join(root, "node_modules/pglite-postgres-18/dist");
const engineAddress = "/older-pglite";
const deviceAddress = `${engineAddress}/device.tar.gz`;

/*
 * A device as the version of Voydex before this one left it, made by its
 * own PGlite: a trainer, the game Red and one Play. Returns the whole database, packed.
 */
export const makeOlderDevice = async (playName: string) => {
  const older = await PGlite.create(localDbOptions);
  /* The older package's classes are the same shape. */
  const db = older as unknown as LocalDb;
  const options = {
    download: async (file: string) =>
      new Uint8Array(await readFile(path.join(gameDataDir, file))),
    versions: parseGameDataVersions(
      JSON.parse(
        await readFile(path.join(gameDataDir, "versions.json"), "utf8"),
      ),
    ),
  };

  await ensureDeviceSchema(db, {
    hash: await readFile(path.join(schemaDir, "schema-hash.txt"), "utf8"),
    readSql: async () =>
      gunzipSync(
        await readFile(path.join(schemaDir, "schema.sql.gz")),
      ).toString("utf8"),
  });
  await installGameBase(db, options);
  await installGame(db, "rb", options);
  await db.query(
    `SELECT gameplay.create_mainline_play(p_game_id => games.id, p_name => $1)
     FROM reference.games games WHERE games.slug = 'red'`,
    [playName],
  );

  await db.exec(
    `UPDATE public.profiles SET display_name = 'Red', default_trainer_name = 'Red',
       icon_form_id = (SELECT id FROM reference.pokemon_forms WHERE slug = 'pikachu')`,
  );

  const packed = await older.dumpDataDir("gzip");

  await older.close();

  return Buffer.from(await packed.arrayBuffer());
};

/*
 * Puts a packed database in this browser under `name`, with the older
 * PGlite: what the version before this one kept is "voydex". Leaves the
 * page on the front page, which opens no database.
 */
export const keepOlderDevice = async (
  page: Page,
  device: Buffer,
  name = "voydex",
) => {
  await page.route(`**${engineAddress}/**`, (route) => {
    const { pathname } = new URL(route.request().url());

    return pathname === deviceAddress
      ? route.fulfill({ body: device, contentType: "application/gzip" })
      : route.fulfill({
          path: path.join(engineDir, pathname.slice(engineAddress.length)),
        });
  });
  await page.goto("/");
  await page.evaluate(
    async ({ dataDir, device, engine }) => {
      const older = (await import(
        engine
      )) as typeof import("pglite-postgres-18");
      const packed = await fetch(device);
      const db = await older.PGlite.create({
        dataDir,
        loadDataDir: await packed.blob(),
      });

      await db.close();
    },
    {
      dataDir: `idb://${name}`,
      device: deviceAddress,
      engine: `${engineAddress}/index.js`,
    },
  );
};

/* The names of the databases this browser holds. */
export const readDatabaseNames = (page: Page) =>
  page.evaluate(async () =>
    (await indexedDB.databases()).map(({ name }) => name),
  );
