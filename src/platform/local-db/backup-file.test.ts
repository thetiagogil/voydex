import { gzipSync } from "node:zlib";

import { describe, expect, it } from "vitest";

import {
  backupFileName,
  BackupFileError,
  createBackup,
  readBackupFile,
  upgradeBackup,
  writeBackupFile,
} from "@/platform/local-db/backup-file";

const profile = { id: "00000000-0000-4000-8000-000000000001" };
const tables = {
  "public.profiles": [profile],
  "public.tags": [{ id: "t1", name: "Shiny", slug: "shiny" }],
};

const snapshot = { changes: [], idChanges: 2, tables };

const encode = (value: unknown) =>
  new Uint8Array(gzipSync(JSON.stringify(value)));

describe("backup files", () => {
  it("reads back what it wrote", async () => {
    const backup = createBackup(snapshot, new Date("2026-11-10T09:30:00Z"));

    await expect(
      readBackupFile(await writeBackupFile(backup)),
    ).resolves.toEqual(backup);
  });

  it("reads a file a server already unzipped", async () => {
    const backup = createBackup(snapshot);

    await expect(
      readBackupFile(new TextEncoder().encode(JSON.stringify(backup))),
    ).resolves.toEqual(backup);
  });

  it("refuses a file that isn't a backup", async () => {
    await expect(
      readBackupFile(new TextEncoder().encode("not json")),
    ).rejects.toThrow("isn't a Voydex backup");
    await expect(readBackupFile(encode({ app: "other" }))).rejects.toThrow(
      BackupFileError,
    );
    await expect(
      readBackupFile(encode({ ...createBackup(snapshot), tables: {} })),
    ).rejects.toThrow("isn't a Voydex backup");
  });

  it("refuses a cut-off file", async () => {
    const bytes = await writeBackupFile(createBackup(snapshot));

    await expect(readBackupFile(bytes.slice(0, 20))).rejects.toThrow(
      BackupFileError,
    );
  });

  it("upgrades a format 1 file, which had no change records or ID changes", () => {
    const { changes, idChanges, ...older } = createBackup(snapshot);

    expect(changes).toEqual([]);
    expect(idChanges).toBe(2);
    expect(upgradeBackup({ ...older, format: 1 })).toEqual({
      ...older,
      changes: [],
      format: 4,
      idChanges: 0,
    });
  });

  it("upgrades a format 2 file, whose rows had no ID changes", () => {
    const { idChanges, ...older } = createBackup(snapshot);

    expect(idChanges).toBe(2);
    expect(upgradeBackup({ ...older, format: 2 })).toEqual({
      ...older,
      format: 4,
      idChanges: 0,
    });
  });

  it("upgrades a format 3 file: a Play's settings and archived Plans move onto their rows", () => {
    const file = createBackup(snapshot);
    const change = {
      baseChangedAt: null,
      changedAt: "2026-12-20T10:00:00Z",
      deleted: false,
      key: '["p1"]',
    };
    const upgraded = upgradeBackup({
      ...file,
      changes: [
        {
          ...change,
          column: "pokedex_mode",
          table: "gameplay.mainline_play_settings",
        },
        { ...change, column: "", table: "gameplay.mainline_play_settings" },
        {
          ...change,
          column: "status_id",
          key: '["plan1"]',
          table: "planning.mainline_team_plans",
        },
      ],
      format: 3,
      tables: {
        ...tables,
        "gameplay.mainline_play_settings": [
          {
            collectibles_tracking_enabled: false,
            include_collectibles_in_completion: false,
            play_id: "p1",
            pokedex_mode: "caught_only",
            story_tracking_enabled: false,
          },
        ],
        "gameplay.mainline_plays": [{ id: "p1" }, { id: "p2" }],
        "planning.mainline_team_plans": [
          { id: "plan1", status_id: 3, updated_at: "2026-12-01T00:00:00Z" },
          { id: "plan2", status_id: 1, updated_at: "2026-12-02T00:00:00Z" },
        ],
      },
    });

    expect(upgraded.format).toBe(4);
    expect(upgraded.tables).not.toHaveProperty(
      "gameplay.mainline_play_settings",
    );
    expect(upgraded.tables["gameplay.mainline_plays"]).toEqual([
      {
        collectibles_tracking_enabled: false,
        id: "p1",
        include_collectibles_in_completion: false,
        include_optional_pokedex_entries_in_completion: true,
        include_optional_pokedexes_in_completion: false,
        include_pokedex_in_completion: true,
        pokedex_mode: "caught_only",
        pokedex_tracking_enabled: true,
        story_tracking_enabled: false,
      },
      expect.objectContaining({
        id: "p2",
        pokedex_mode: "caught_and_seen",
        story_tracking_enabled: true,
      }),
    ]);
    expect(upgraded.tables["planning.mainline_team_plans"]).toEqual([
      {
        archived_at: "2026-12-01T00:00:00Z",
        id: "plan1",
        updated_at: "2026-12-01T00:00:00Z",
      },
      { archived_at: null, id: "plan2", updated_at: "2026-12-02T00:00:00Z" },
    ]);
    expect(upgraded.changes).toEqual([
      { ...change, column: "pokedex_mode", table: "gameplay.mainline_plays" },
      {
        ...change,
        column: "archived_at",
        key: '["plan1"]',
        table: "planning.mainline_team_plans",
      },
    ]);
  });

  it("keeps one change record per column, the latest, and none for what is gone", () => {
    const record = (table: string, column: string, day: number) => ({
      baseChangedAt: null,
      changedAt: `2026-12-${day}T10:00:00Z`,
      column,
      deleted: false,
      key: '["p1"]',
      table,
    });
    const settings = "gameplay.mainline_play_settings";
    const plays = "gameplay.mainline_plays";
    const plans = "planning.mainline_team_plans";

    expect(
      upgradeBackup({
        ...createBackup(snapshot),
        changes: [
          record(settings, "pokedex_mode", 20),
          record(plays, "pokedex_mode", 26),
          record(plans, "archived_at", 26),
          record(plans, "status_id", 20),
          record("gameplay.mainline_play_pokemon", "is_mvp", 20),
          record("gameplay.user_game_library_entries", "", 20),
        ],
        format: 3,
      }).changes,
    ).toEqual([
      record(plays, "pokedex_mode", 26),
      record(plans, "archived_at", 26),
    ]);
  });

  it("keeps a format 3 file that already has the new shape as it is", () => {
    const newer = {
      ...tables,
      "gameplay.mainline_plays": [
        {
          id: "p1",
          pokedex_mode: "caught_only",
          story_tracking_enabled: false,
        },
      ],
      "planning.mainline_team_plans": [
        { archived_at: "2026-12-26T00:00:00Z", id: "plan1" },
      ],
    };

    expect(
      upgradeBackup({ ...createBackup(snapshot), format: 3, tables: newer })
        .tables,
    ).toEqual(newer);
  });

  it("calls an older file with broken tables damaged", () => {
    expect(() =>
      upgradeBackup({
        ...createBackup(snapshot),
        format: 3,
        tables: { "gameplay.mainline_play_settings": 5 },
      }),
    ).toThrow("isn't a Voydex backup");
  });

  it("refuses a file with a broken ID changes count", () => {
    expect(() =>
      upgradeBackup({ ...createBackup(snapshot), idChanges: -1 }),
    ).toThrow(BackupFileError);
  });

  it("asks for a newer app for a newer file", () => {
    expect(() =>
      upgradeBackup({ ...createBackup(snapshot), format: 99 }),
    ).toThrow("newer Voydex");
  });

  it("names the file after the day it was saved", () => {
    expect(backupFileName(new Date(2026, 10, 9, 23, 59))).toBe(
      "voydex-backup-2026-11-09.json.gz",
    );
  });
});
