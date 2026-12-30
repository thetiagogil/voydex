import { PGlite } from "@electric-sql/pglite";
import { PGlite as OlderPGlite } from "pglite-postgres-18";

import { ensureDeviceSchema } from "@/platform/local-db/device-schema";
import { followIdChanges } from "@/platform/local-db/game-data-swap";
import {
  hashDeviceSchemaSql,
  readDeviceSchemaSql,
} from "../../../scripts/database/device-schema.mjs";

/* An in-memory device database, as a fresh device has it. */
export const createTestDb = () => PGlite.create();

/*
 * The same, made by the PGlite before this one (`older-local-db.ts`). Its
 * classes are the same shape, so a test treats both alike.
 */
export const createOlderTestDb = async () =>
  (await OlderPGlite.create()) as unknown as Awaited<
    ReturnType<typeof createTestDb>
  >;

/* A set-up device: the app's schema and the local user, no game data. */
export const createTestDevice = async (newDb = createTestDb) => {
  const db = await newDb();
  const schemaSql = readDeviceSchemaSql();

  await ensureDeviceSchema(db, {
    hash: hashDeviceSchemaSql(schemaSql),
    readSql: () => Promise.resolve(schemaSql),
  });

  return db;
};

/*
 * One game (Red, version group 1) and the lookups a Play points at, as the
 * game data files bring them: with triggers off, so they record nothing.
 */
export const addTestGameData = async (db: PGlite) => {
  await db.exec(`
    SET session_replication_role = replica;
    INSERT INTO reference.version_groups (id, slug, name, generation_id, description, sort_order)
      VALUES (1, 'red-blue', 'Red and Blue', 1, 'Kanto.', 1);
    INSERT INTO reference.games (id, slug, name, product_family_id, generation_id, region_id, version_group_id, game_type_id, release_year, sort_order)
      VALUES (1, 'red', 'Pokémon Red', 1, 1, 1, 1, 1, 1996, 1);
    INSERT INTO gameplay.mainline_play_statuses (id, slug, name, sort_order)
      VALUES (1, 'active', 'Active', 1);
    INSERT INTO gameplay.mainline_play_event_types (id, slug, name, sort_order)
      VALUES (1, 'note', 'Note', 1);
    INSERT INTO gameplay.mainline_play_event_origins (id, slug, name, sort_order)
      VALUES (1, 'manual', 'Manual', 1);
    INSERT INTO gameplay.mainline_challenge_rule_types (id, slug, name, sort_order)
      VALUES (5, 'custom', 'Custom', 5);
    INSERT INTO gameplay.mainline_challenge_rules (id, user_id, rule_type_id, slug, name)
      VALUES ('20000000-0000-4000-8000-000000000001', NULL, 5, 'nuzlocke', 'Nuzlocke');
    SET session_replication_role = origin;
  `);
};

/*
 * A later release on top of `addTestGameData`: Red's ID 1 became Blue's ID
 * 2 (as if they were merged), followed by the device's rows as a game data
 * update follows it. Red stays, so only following the ID change moves a
 * row to Blue.
 */
export const addTestIdChange = async (db: PGlite) => {
  await db.exec(`
    SET session_replication_role = replica;
    INSERT INTO reference.games (id, slug, name, product_family_id, generation_id, region_id, version_group_id, game_type_id, release_year, sort_order)
      VALUES (2, 'blue', 'Pokémon Blue', 1, 1, 1, 1, 1, 1996, 2);
    SET session_replication_role = origin;
  `);
  await db.transaction((tx) =>
    followIdChanges(tx, [{ becomes: "2", id: "1", table: "reference.games" }]),
  );
};

/*
 * Red's Main Story on top of `addTestGameData`: Brock (101) and Misty
 * (103), both counting.
 */
export const addTestMilestones = async (db: PGlite) => {
  await db.exec(`
    SET session_replication_role = replica;
    INSERT INTO tracking.mainline_categories (id, version_group_id, slug, name, category_kind, chapter_kind, sort_order)
      VALUES (1, 1, 'main-story', 'Main Story', 'story', 'main-story', 1);
    INSERT INTO tracking.mainline_milestone_types (id, slug, name, sort_order)
      VALUES (2, 'gym', 'Gym', 1);
    INSERT INTO tracking.mainline_snapshot_policies (id, slug, name, sort_order)
      VALUES (1, 'none', 'None', 1);
    INSERT INTO tracking.mainline_milestones (id, version_group_id, category_id, milestone_type_id, snapshot_policy_id, slug, name, sort_order)
      VALUES (101, 1, 1, 2, 1, 'boulder-badge', 'Boulder Badge', 1),
        (103, 1, 1, 2, 1, 'cascade-badge', 'Cascade Badge', 3);
    SET session_replication_role = origin;
  `);
};

/*
 * A later release on top of `addTestMilestones`: a counting milestone (102,
 * Mt. Moon) added between Brock and Misty, followed by the device's rows as
 * a game data update follows it.
 */
export const addTestAddedMilestone = async (db: PGlite) => {
  await db.exec(`
    SET session_replication_role = replica;
    INSERT INTO tracking.mainline_milestones (id, version_group_id, category_id, milestone_type_id, snapshot_policy_id, slug, name, sort_order)
      VALUES (102, 1, 1, 2, 1, 'mt-moon', 'Mt. Moon', 2);
    SET session_replication_role = origin;
  `);
  await db.transaction((tx) =>
    followIdChanges(tx, [
      { added: true, id: "102", table: "tracking.mainline_milestones" },
    ]),
  );
};

/*
 * How many rows Postgres last learnt `table` has (`table-stats`): -1 for a
 * table it never looked at.
 */
export const readKnownRowCount = async (
  db: Pick<PGlite, "query">,
  table: string,
) => {
  const { rows } = await db.query<{ known: number }>(
    "SELECT reltuples::int AS known FROM pg_class WHERE oid = $1::regclass",
    [table],
  );

  return rows[0]?.known;
};

/* The browser's locks, which not every Node has: one caller at a time. */
export const createLocks = () => {
  let last: Promise<unknown> = Promise.resolve();

  return {
    request: (_name: string, run: () => Promise<unknown>) => {
      const turn = last.then(run);

      last = turn.catch(() => undefined);

      return turn;
    },
  };
};
