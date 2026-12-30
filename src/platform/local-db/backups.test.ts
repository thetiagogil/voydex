import { readFileSync } from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import { readBackupFile } from "@/platform/local-db/backup-file";
import {
  isBackupDue,
  makeBackupFile,
  readBackupStatus,
  recordBackup,
  restoreBackup,
} from "@/platform/local-db/backups";
import { followIdChanges } from "@/platform/local-db/game-data-swap";
import type { IdChange } from "@/platform/local-db/id-changes";
import { currentPageReadRevision } from "@/platform/local-db/page-reads";
import {
  addTestAddedMilestone,
  addTestGameData as addGameData,
  addTestIdChange,
  addTestMilestones,
  createTestDevice,
  readKnownRowCount,
} from "@/platform/local-db/local-db-test-support";
import {
  readUserData,
  userTables,
  type UserData,
} from "@/platform/local-db/user-data";

const playId = "10000000-0000-4000-8000-000000000001";

/* A device with a Play, a tag on it and a rule of your own. */
const addUserData = async (db: PGlite) => {
  await db.exec(`
    UPDATE public.profiles SET display_name = 'Red' WHERE id = auth.uid();
    INSERT INTO gameplay.mainline_plays (id, user_id, game_id, version_group_id, name, notes)
      VALUES ('${playId}', auth.uid(), 1, 1, 'First run', 'Picked Bulbasaur.');
    INSERT INTO public.tags (id, user_id, name, slug)
      VALUES ('30000000-0000-4000-8000-000000000001', auth.uid(), 'Shiny', 'shiny');
    INSERT INTO gameplay.mainline_play_tags (play_id, tag_id, user_id)
      VALUES ('${playId}', '30000000-0000-4000-8000-000000000001', auth.uid());
    INSERT INTO gameplay.mainline_challenge_rules (user_id, rule_type_id, slug, name)
      VALUES (auth.uid(), 5, 'no_items', 'No items');
  `);
};

const rowCount = (data: UserData) =>
  Object.values(data).reduce((sum, rows) => sum + rows.length, 0);

describe("backups on the device", () => {
  let db: PGlite;

  beforeEach(async () => {
    db = await createTestDevice();
    await addGameData(db);
  });

  afterEach(() => db.close());

  it("saves only your rows, not the game data", async () => {
    await addUserData(db);

    const { backup } = await makeBackupFile(db);

    expect(backup.tables["gameplay.mainline_plays"]).toHaveLength(1);
    expect(backup.tables["gameplay.mainline_challenge_rules"]).toEqual([
      expect.objectContaining({ slug: "no_items" }),
    ]);
    expect(Object.keys(backup.tables)).toEqual(
      userTables.map((table) => table.name),
    );
  });

  it("restores a backup on another device exactly, game ensured first", async () => {
    await addUserData(db);

    const saved = await readUserData(db);
    const { bytes } = await makeBackupFile(db);
    const other = await createTestDevice();

    try {
      await addGameData(other);

      const ensureGames = vi.fn().mockResolvedValue(undefined);

      await restoreBackup(other, await readBackupFile(bytes), { ensureGames });

      expect(ensureGames).toHaveBeenCalledWith([1]);
      await expect(readUserData(other)).resolves.toEqual(saved);
    } finally {
      await other.close();
    }
  });

  it("replaces what the device had", async () => {
    const { backup } = await makeBackupFile(db);

    await addUserData(db);
    await restoreBackup(db, backup, { ensureGames: async () => undefined });

    const data = await readUserData(db);

    expect(rowCount(data)).toBe(2);
    expect(data["public.profiles"]).toEqual([
      expect.objectContaining({ display_name: null }),
    ]);
    /* Voydex's own rule stays. */
    await expect(
      db.query(
        "SELECT 1 FROM gameplay.mainline_challenge_rules WHERE slug = 'nuzlocke'",
      ),
    ).resolves.toMatchObject({ rows: [{}] });
  });

  it("tells the pages to read again once the backup is in", async () => {
    const { backup } = await makeBackupFile(db);
    const before = currentPageReadRevision();

    await restoreBackup(db, backup, { ensureGames: async () => undefined });

    expect(currentPageReadRevision()).toBeGreaterThan(before);
  });

  it("looks at the tables again once the backup is in", async () => {
    await addUserData(db);

    const { backup } = await makeBackupFile(db);
    const other = await createTestDevice();

    try {
      await addGameData(other);
      await restoreBackup(other, backup, {
        ensureGames: async () => undefined,
      });

      await expect(
        readKnownRowCount(other, "gameplay.mainline_plays"),
      ).resolves.toBe(1);
    } finally {
      await other.close();
    }
  });

  it("restores an older backup, filling a column it didn't have", async () => {
    await addUserData(db);

    const { backup } = await makeBackupFile(db);
    const [play] = backup.tables["gameplay.mainline_plays"];
    const older = {
      ...backup,
      tables: {
        ...backup.tables,
        "gameplay.mainline_plays": [
          Object.fromEntries(
            Object.entries(play).filter(([key]) => key !== "status_id"),
          ),
        ],
      },
    };

    await restoreBackup(db, older, { ensureGames: async () => undefined });

    const { rows } = await db.query<{ status_id: number }>(
      "SELECT status_id FROM gameplay.mainline_plays",
    );

    expect(rows).toEqual([{ status_id: 1 }]);
  });

  it("refuses a backup that doesn't fit and keeps the device's data", async () => {
    await addUserData(db);

    const before = await readUserData(db);
    const { backup } = await makeBackupFile(db);
    const broken = {
      ...backup,
      tables: {
        ...backup.tables,
        "gameplay.mainline_play_tags": [
          {
            play_id: "10000000-0000-4000-8000-00000000dead",
            tag_id: "30000000-0000-4000-8000-000000000001",
            user_id: "00000000-0000-4000-8000-000000000001",
          },
        ],
      },
    };

    await expect(
      restoreBackup(db, broken, { ensureGames: async () => undefined }),
    ).rejects.toThrow("doesn't fit");
    await expect(readUserData(db)).resolves.toEqual(before);
  });

  it("keeps the Play's own times rather than stamping new ones", async () => {
    await addUserData(db);
    await db.exec(`
      SET session_replication_role = replica;
      UPDATE gameplay.mainline_plays SET updated_at = '2026-10-01T10:00:00Z';
      SET session_replication_role = origin;
    `);

    const { backup } = await makeBackupFile(db);

    await restoreBackup(db, backup, { ensureGames: async () => undefined });

    const { rows } = await db.query<{ updated_at: Date }>(
      "SELECT updated_at FROM gameplay.mainline_plays",
    );

    expect(rows[0].updated_at.toISOString()).toBe("2026-10-01T10:00:00.000Z");
  });

  it("still checks rows against the game, and turns every trigger back on", async () => {
    await addUserData(db);
    await db.exec(`
      SET session_replication_role = replica;
      INSERT INTO reference.game_content_scopes (game_id, version_group_id, is_base_scope, sort_order)
        VALUES (1, 1, TRUE, 1);
      SET session_replication_role = origin;
    `);

    const { backup } = await makeBackupFile(db);
    /* The base game isn't optional content: a trigger refuses it. */
    const broken = {
      ...backup,
      tables: {
        ...backup.tables,
        "gameplay.mainline_play_optional_content_scopes": [
          { game_id: 1, play_id: playId, version_group_id: 1 },
        ],
      },
    };

    await expect(
      restoreBackup(db, broken, { ensureGames: async () => undefined }),
    ).rejects.toThrow("doesn't fit");
    await restoreBackup(db, backup, { ensureGames: async () => undefined });

    const { rows } = await db.query<{ off: number }>(
      `SELECT count(*)::int AS off FROM pg_trigger
       WHERE NOT tgisinternal AND tgenabled = 'D'`,
    );

    expect(rows).toEqual([{ off: 0 }]);
  });

  it("brings a backup from before an ID change up to date", async () => {
    await addUserData(db);

    const { bytes } = await makeBackupFile(db);
    const other = await createTestDevice();

    try {
      await addGameData(other);
      await addTestIdChange(other);
      await restoreBackup(other, await readBackupFile(bytes), {
        ensureGames: async () => undefined,
      });

      const { rows } = await other.query(
        "SELECT game_id, name FROM gameplay.mainline_plays",
      );

      expect(rows).toEqual([{ game_id: 2, name: "First run" }]);
      /* Its next backup says its rows had the ID change. */
      await expect(makeBackupFile(other)).resolves.toMatchObject({
        backup: { idChanges: 1 },
      });
    } finally {
      await other.close();
    }
  });

  it("opens a backup from before Story choices got written IDs, settings and all", async () => {
    await addTestMilestones(db);
    /* Red's real partner choice, and the real list as a release ships it. */
    await db.exec(`
      SET session_replication_role = replica;
      INSERT INTO tracking.mainline_milestones (id, version_group_id, category_id, milestone_type_id, snapshot_policy_id, slug, name, sort_order)
        VALUES (10001, 1, 1, 2, 1, 'choose-starter', 'Choose Starter', 10);
      INSERT INTO tracking.mainline_milestone_decision_options (id, milestone_id, slug, label, sort_order)
        VALUES (1000101, 10001, 'bulbasaur', 'Bulbasaur', 1),
          (1000102, 10001, 'charmander', 'Charmander', 2);
      SET session_replication_role = origin;
    `);
    await addUserData(db);

    const { backup } = await makeBackupFile(db);
    const list = JSON.parse(
      readFileSync("database/game-data/id-changes.json", "utf8"),
    ) as IdChange[];
    /* How a device on the release before device update 0018 saved it. */
    const older = {
      ...backup,
      /* The same setting twice: from the old file, then changed since. */
      changes: [
        ["gameplay.mainline_play_settings", "2026-12-20T10:00:00Z"],
        ["gameplay.mainline_plays", "2026-12-26T10:00:00Z"],
      ].map(([table, changedAt]) => ({
        baseChangedAt: null,
        changedAt,
        column: "story_tracking_enabled",
        deleted: false,
        key: JSON.stringify([playId]),
        table,
      })),
      format: 3,
      idChanges: 127,
      tables: {
        ...backup.tables,
        "gameplay.mainline_play_milestone_decisions": [
          {
            created_at: "2026-12-01T10:00:00Z",
            decision_option_id: 2,
            milestone_id: 10001,
            play_id: playId,
            updated_at: "2026-12-01T10:00:00Z",
          },
        ],
        "gameplay.mainline_play_settings": [
          { play_id: playId, story_tracking_enabled: false },
        ],
      },
    };

    await db.transaction((tx) => followIdChanges(tx, list));
    await restoreBackup(
      db,
      await readBackupFile(new TextEncoder().encode(JSON.stringify(older))),
      { ensureGames: async () => undefined },
    );

    await expect(
      db.query(
        `SELECT decision_option_id, story_tracking_enabled, pokedex_mode
         FROM gameplay.mainline_play_milestone_decisions
         JOIN gameplay.mainline_plays ON mainline_plays.id = play_id`,
      ),
    ).resolves.toMatchObject({
      rows: [
        {
          decision_option_id: 1000102,
          pokedex_mode: "caught_and_seen",
          story_tracking_enabled: false,
        },
      ],
    });
  });

  it("ticks a milestone added since an old backup in a Play already past it", async () => {
    await addTestMilestones(db);
    await addUserData(db);
    await db.exec(`
      INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id, completed_at)
        VALUES ('${playId}', 101, '2026-01-01T10:00:00Z'),
          ('${playId}', 103, '2026-02-01T10:00:00Z');
    `);

    const { bytes } = await makeBackupFile(db);
    const other = await createTestDevice();

    try {
      await addGameData(other);
      await addTestMilestones(other);
      await addTestAddedMilestone(other);
      await restoreBackup(other, await readBackupFile(bytes), {
        ensureGames: async () => undefined,
      });

      const { rows } = await other.query(
        `SELECT milestone_id, completed_at::text, notes
         FROM gameplay.mainline_play_milestone_progress ORDER BY milestone_id`,
      );

      expect(rows).toEqual([
        {
          completed_at: "2026-01-01 10:00:00+00",
          milestone_id: 101,
          notes: null,
        },
        {
          completed_at: "2026-02-01 10:00:00+00",
          milestone_id: 102,
          notes: null,
        },
        {
          completed_at: "2026-02-01 10:00:00+00",
          milestone_id: 103,
          notes: null,
        },
      ]);
      /* No History moment comes with it. */
      await expect(
        other.query(
          "SELECT count(*)::int AS count FROM gameplay.mainline_play_events",
        ),
      ).resolves.toMatchObject({ rows: [{ count: 0 }] });
      await expect(makeBackupFile(other)).resolves.toMatchObject({
        backup: { idChanges: 1 },
      });
    } finally {
      await other.close();
    }
  });

  it("refuses a backup from newer game data and keeps the device's data", async () => {
    await addTestIdChange(db);
    await addUserData(db);

    const { bytes } = await makeBackupFile(db);
    const older = await createTestDevice();

    try {
      await addGameData(older);

      const before = await readUserData(older);
      const ensureGames = vi.fn().mockResolvedValue(undefined);

      await expect(
        restoreBackup(older, await readBackupFile(bytes), { ensureGames }),
      ).rejects.toThrow("newer game data");
      expect(ensureGames).toHaveBeenCalledWith([1]);
      await expect(readUserData(older)).resolves.toEqual(before);
    } finally {
      await older.close();
    }
  });

  it("reminds you after 30 days without a backup", async () => {
    const status = await readBackupStatus(db);
    const later = (days: number, from: string) =>
      new Date(new Date(from).getTime() + days * 24 * 60 * 60 * 1000);

    expect(status.lastBackupAt).toBeNull();
    expect(isBackupDue(status, later(29, status.installedAt))).toBe(false);
    expect(isBackupDue(status, later(30, status.installedAt))).toBe(true);

    await recordBackup(db, "file", "2026-11-01T00:00:00.000Z");
    await recordBackup(db, "file", "2026-11-05T00:00:00.000Z");

    const saved = await readBackupStatus(db);

    expect(new Date(saved.lastBackupAt ?? "").toISOString()).toBe(
      "2026-11-05T00:00:00.000Z",
    );
    expect(isBackupDue(saved, new Date("2026-12-04T00:00:00Z"))).toBe(false);
    expect(isBackupDue(saved, new Date("2026-12-05T00:00:00Z"))).toBe(true);
  });
});

describe("userTables", () => {
  it("matches the tables device update 0002 records older rows for", () => {
    const sql = readFileSync(
      "database/device-updates/0002-account-sync.sql",
      "utf8",
    );
    /* Device update 0018 removed these three after 0002 listed them. */
    const removedSince = [
      "gameplay.user_game_library_entries",
      "gameplay.mainline_play_settings",
      "gameplay.mainline_play_pokemon_tags",
    ];
    const listed = [...sql.matchAll(/\('([a-z_]+\.[a-z_]+)', '/g)]
      .map((match) => match[1])
      .filter((name) => !removedSince.includes(name));

    expect(listed).toEqual(userTables.map((table) => table.name));
  });

  let db: PGlite;

  beforeEach(async () => {
    db = await createTestDevice();
  });

  afterEach(() => db.close());

  it("names every table of yours; the rest are Voydex's lookups", async () => {
    const { rows } = await db.query<{ name: string }>(
      `SELECT n.nspname || '.' || c.relname AS name
       FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
       WHERE c.relkind = 'r' AND n.nspname IN ('public', 'gameplay', 'planning')
       ORDER BY 1`,
    );
    const lookups = [
      "gameplay.mainline_challenge_rule_types",
      "gameplay.mainline_play_event_origins",
      "gameplay.mainline_play_event_types",
      "gameplay.mainline_play_pokemon_roster_states",
      "gameplay.mainline_play_statuses",
    ];

    expect(rows.map((row) => row.name)).toEqual(
      [...userTables.map((table) => table.name), ...lookups].sort(),
    );
  });
});
