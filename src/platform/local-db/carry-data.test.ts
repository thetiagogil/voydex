import type { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import {
  readCarriedData,
  writeCarriedData,
} from "@/platform/local-db/carry-data";
import { runQuery } from "@/platform/local-db/local-db";
import {
  addTestGameData,
  createOlderTestDb,
  createTestDb,
  createTestDevice,
} from "@/platform/local-db/local-db-test-support";
import { readUserData } from "@/platform/local-db/user-data";
import {
  hashDeviceSchemaSql,
  readDeviceSchemaSql,
} from "../../../scripts/database/device-schema.mjs";

const schemaSql = readDeviceSchemaSql();
const schema = { hash: hashDeviceSchemaSql(schemaSql), sql: schemaSql };

/* Text Postgres has to escape on the way: tabs, lines, slashes, an accent. */
const awkwardNotes = "Pokémon\tcaught:\n\\N \\. {a,b}\r\nÉ 🔥";

/* Every table's rows as text, to compare two databases whole. */
const readEveryRow = async (db: PGlite) => {
  const tables = await runQuery<{ name: string }>(
    db,
    `SELECT format('%I.%I', schemaname, tablename) AS name FROM pg_tables
     WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY 1`,
  );
  const rows: Record<string, string[]> = {};

  for (const { name } of tables) {
    const found = await runQuery<{ row: string }>(
      db,
      `SELECT to_jsonb(t)::text AS row FROM ${name} t ORDER BY 1`,
    );

    rows[name] = found.map(({ row }) => row);
  }

  return rows;
};

const addPlay = (db: PGlite, name: string, notes: string | null) =>
  db.query(
    `INSERT INTO gameplay.mainline_plays
       (user_id, game_id, version_group_id, name, notes)
     VALUES (auth.uid(), 1, 1, $1, $2)`,
    [name, notes],
  );

const readWrites = async (db: PGlite) => {
  const [row] = await runQuery<{ next: number }>(
    db,
    "SELECT nextval('device.change_seq')::int AS next",
  );

  return row.next;
};

describe("carrying a device from the older PGlite to this one", () => {
  let older: PGlite;
  let device: PGlite;

  beforeAll(async () => {
    older = await createTestDevice(createOlderTestDb);
    await addTestGameData(older);
    await addPlay(older, "First run", awkwardNotes);
    await older.exec(`
      UPDATE public.profiles SET display_name = 'Red';
      INSERT INTO public.tags (user_id, name, slug)
        VALUES (auth.uid(), 'Shiny', 'shiny');
      INSERT INTO device.game_data_files (name, hash, format)
        VALUES ('base', 'abc', 2);
      INSERT INTO device.backups (kind, saved_at)
        VALUES ('file', '2026-12-01T10:00:00.123456Z');
    `);

    device = await createTestDb();
    await writeCarriedData(device, schema, await readCarriedData(older));
  });

  afterAll(async () => {
    await older.close();
    await device.close();
  });

  it("brings every row of every table, as it was", async () => {
    const [before, after] = await Promise.all([
      readEveryRow(older),
      readEveryRow(device),
    ]);

    expect(before["gameplay.mainline_plays"]).toHaveLength(1);
    expect(before["device.changes"].length).toBeGreaterThan(0);
    expect(after).toEqual(before);
  });

  it("keeps notes with awkward text whole", async () => {
    const data = await readUserData(device);

    expect(data["gameplay.mainline_plays"]).toEqual([
      expect.objectContaining({ name: "First run", notes: awkwardNotes }),
    ]);
  });

  it("counts writes on from where the device was", async () => {
    expect(await readWrites(device)).toBe(await readWrites(older));
  });

  it("checks and records saves again afterwards", async () => {
    await addPlay(device, "Second run", null);
    await expect(
      runQuery(
        device,
        `SELECT 1 FROM device.changes c JOIN gameplay.mainline_plays p
           ON c.row_key LIKE '%' || p.id || '%'
         WHERE p.name = 'Second run' AND c.table_name = 'gameplay.mainline_plays'`,
      ),
    ).resolves.not.toHaveLength(0);
    await expect(
      device.exec("UPDATE gameplay.mainline_plays SET game_id = 999"),
    ).rejects.toThrow();
  });

  it("leaves the new database empty when a row can't go in", async () => {
    const empty = await createTestDb();
    const data = await readCarriedData(older);

    try {
      await expect(
        writeCarriedData(empty, schema, {
          ...data,
          tables: data.tables.map((table) =>
            table.name === "public.tags"
              ? { ...table, rows: new Blob(["not a row\n"]) }
              : table,
          ),
        }),
      ).rejects.toThrow();
      await expect(
        runQuery(empty, "SELECT to_regclass('device.installs') AS installs"),
      ).resolves.toEqual([{ installs: null }]);
    } finally {
      await empty.close();
    }
  });
});
