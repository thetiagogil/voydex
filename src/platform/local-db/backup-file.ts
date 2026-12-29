import { z } from "zod";

import { gzipText, readMaybeGzippedText } from "@/platform/local-db/gzip";
import type { VersionedSnapshot } from "@/platform/local-db/id-changes";
import type { ChangeRecord } from "@/platform/local-db/user-snapshot";
import type { UserData, UserRow } from "@/platform/local-db/user-data";

/*
 * A backup: every row of yours as one gzipped JSON file. `format` moves on
 * when the file's shape changes; an older file is upgraded step by step
 * before it is read, and a newer one asks for a newer Voydex.
 */
export const backupFormat = 4;

export type BackupFile = {
  app: "voydex";
  /* When each row was added and each column last changed. */
  changes: ChangeRecord[];
  format: typeof backupFormat;
  /* How many game data ID changes its rows have had (see id-changes.ts). */
  idChanges: number;
  kind: "backup";
  /* When the backup was saved, as ISO text. */
  savedAt: string;
  tables: UserData;
};

/* A file Voydex can't restore, with why in your words. */
export class BackupFileError extends Error {
  constructor(message: string, options: { cause?: unknown } = {}) {
    super(message, options);
    this.name = "BackupFileError";
  }
}

const tableNamePattern = /^(public|gameplay|planning)\.[a-z_][a-z0-9_]*$/;

const backupSchema = z.object({
  app: z.literal("voydex"),
  changes: z.array(
    z.object({
      baseChangedAt: z.null(),
      changedAt: z.iso.datetime({ offset: true }),
      column: z.string(),
      deleted: z.boolean(),
      key: z.string().min(1),
      table: z.string().regex(tableNamePattern),
    }),
  ),
  format: z.literal(backupFormat),
  idChanges: z.number().int().nonnegative(),
  kind: z.literal("backup"),
  savedAt: z.iso.datetime({ offset: true }),
  tables: z
    .record(
      z.string().regex(tableNamePattern),
      z.array(z.record(z.string(), z.unknown())),
    )
    .refine((tables) => tables["public.profiles"]?.length === 1, {
      message: "A backup holds exactly one profile.",
    }),
});

type Upgrade = (file: Record<string, unknown>) => Record<string, unknown>;

type OlderTables = Record<string, UserRow[] | undefined>;

const playsTable = "gameplay.mainline_plays";
const playSettingsTable = "gameplay.mainline_play_settings";
const plansTable = "planning.mainline_team_plans";

/* A Play's settings before format 4, with what one without a row had. */
const playSettingDefaults: UserRow = {
  collectibles_tracking_enabled: true,
  include_collectibles_in_completion: true,
  include_optional_pokedex_entries_in_completion: true,
  include_optional_pokedexes_in_completion: false,
  include_pokedex_in_completion: true,
  pokedex_mode: "caught_and_seen",
  pokedex_tracking_enabled: true,
  story_tracking_enabled: true,
};

/* The status an archived Plan had before format 4. */
const archivedPlanStatus = 3;

/* Saved data no screen showed, gone since format 4: whole tables, or columns. */
const goneTables = new Set([
  "gameplay.mainline_play_pokemon_tags",
  "gameplay.user_game_library_entries",
]);
const goneColumns = new Set([
  "gameplay.mainline_play_pokemon.final_status",
  "gameplay.mainline_play_pokemon.is_mvp",
  "gameplay.mainline_play_pokedex_species_progress.is_seen",
  "planning.mainline_play_plan_links.created_from_plan",
]);

/* Where a change record from before format 4 belongs now; null when nowhere. */
const moveOlderRecord = (change: ChangeRecord): ChangeRecord | null => {
  if (change.table === playSettingsTable) {
    return change.column in playSettingDefaults
      ? { ...change, table: playsTable }
      : null;
  }

  if (change.table === plansTable && change.column === "status_id") {
    return { ...change, column: "archived_at" };
  }

  return goneTables.has(change.table) ||
    goneColumns.has(`${change.table}.${change.column}`)
    ? null
    : change;
};

/*
 * What device update 0018-simpler-saved-data.sql did to the rows on a
 * device, for the rows in a file: a Play keeps its own settings and an
 * archived Plan its date, and their change records move with them. Files
 * saved after that update and before format 4 already have the new shape,
 * so only rows still in the old one change.
 */
const simplifySavedData = (file: Record<string, unknown>) => {
  const { [playSettingsTable]: settings, ...tables } = (file.tables ??
    {}) as OlderTables;
  const settingsByPlay = new Map(settings?.map((row) => [row.play_id, row]));
  const plays = tables[playsTable];
  const plans = tables[plansTable];

  if (settings && plays) {
    tables[playsTable] = plays.map((play) => {
      const own = settingsByPlay.get(play.id);

      return {
        ...play,
        ...Object.fromEntries(
          Object.entries(playSettingDefaults).map(([column, value]) => [
            column,
            own?.[column] ?? value,
          ]),
        ),
      };
    });
  }

  if (plans) {
    tables[plansTable] = plans.map((plan) => {
      if (!("status_id" in plan)) return plan;

      const { status_id: status, ...kept } = plan;

      return {
        ...kept,
        archived_at: status === archivedPlanStatus ? plan.updated_at : null,
      };
    });
  }

  const changes = new Map<string, ChangeRecord>();

  for (const change of (file.changes ?? []) as ChangeRecord[]) {
    const moved = moveOlderRecord(change);

    if (!moved) continue;

    /*
     * A device that restored an old file kept the old record beside the one
     * its next edit made: a device takes one per column, the latest.
     */
    const id = [moved.table, moved.key, moved.column].join("\u0000");
    const other = changes.get(id);

    if (!other || Date.parse(other.changedAt) <= Date.parse(moved.changedAt)) {
      changes.set(id, moved);
    }
  }

  return { ...file, changes: [...changes.values()], tables };
};

/*
 * One step per older format: `upgrades[n]` turns a format n file into
 * format n + 1.
 */
const upgrades: Record<number, Upgrade> = {
  /* Format 2 added the change records; a format 1 file has none. */
  1: (file) => ({ ...file, changes: [] }),
  /*
   * Format 3 added the ID changes count. No release listed an ID change
   * before it, so a format 2 file's rows have had none.
   */
  2: (file) => ({ ...file, idChanges: 0 }),
  /* Format 4 has a Play's settings and a Plan's archived date on their rows. */
  3: simplifySavedData,
};

const brokenFile = (cause?: unknown) =>
  new BackupFileError("That file isn't a Voydex backup, or it's damaged.", {
    cause,
  });

/* Brings an older backup up to today's format; refuses what it can't read. */
export const upgradeBackup = (value: unknown): BackupFile => {
  if (
    typeof value !== "object" ||
    value === null ||
    !("app" in value) ||
    value.app !== "voydex" ||
    !("format" in value) ||
    typeof value.format !== "number" ||
    !Number.isInteger(value.format) ||
    value.format < 1
  ) {
    throw brokenFile();
  }

  if (value.format > backupFormat) {
    throw new BackupFileError(
      "This backup comes from a newer Voydex. Update the app, then try again.",
    );
  }

  let file = value as Record<string, unknown>;

  for (let format = value.format; format < backupFormat; format += 1) {
    const upgrade = upgrades[format];

    if (!upgrade) throw brokenFile();

    try {
      file = { ...upgrade(file), format: format + 1 };
    } catch (error) {
      throw brokenFile(error);
    }
  }

  const result = backupSchema.safeParse(file);

  if (!result.success) throw brokenFile(result.error);

  return result.data;
};

export const createBackup = (
  { changes, idChanges, tables }: VersionedSnapshot,
  savedAt = new Date(),
) =>
  ({
    app: "voydex",
    /* The base is this device's own last backup: it means nothing elsewhere. */
    changes: changes.map((change) => ({ ...change, baseChangedAt: null })),
    format: backupFormat,
    idChanges,
    kind: "backup",
    savedAt: savedAt.toISOString(),
    tables,
  }) satisfies BackupFile;

export const writeBackupFile = (backup: BackupFile) =>
  gzipText(JSON.stringify(backup));

/* A backup file's bytes, gzipped or not, read and upgraded. */
export const readBackupFile = async (bytes: Uint8Array) => {
  let value: unknown;

  try {
    value = JSON.parse(await readMaybeGzippedText(bytes));
  } catch (error) {
    throw brokenFile(error);
  }

  return upgradeBackup(value);
};

/* "voydex-backup-2026-11-10.json.gz", dated in the device's own day. */
export const backupFileName = (savedAt: Date) => {
  const day = [
    savedAt.getFullYear(),
    String(savedAt.getMonth() + 1).padStart(2, "0"),
    String(savedAt.getDate()).padStart(2, "0"),
  ].join("-");

  return `voydex-backup-${day}.json.gz`;
};
