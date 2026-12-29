import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { databaseDir, rootDir } from "../context.mjs";

/*
 * The release checks. From launch on, a saved Play must keep working with a
 * new game data release and a new app:
 *
 * - IDs: every game data ID that user data can point at stays, and keeps its
 *   meaning (its slug), unless the ID changes list says what happened to it.
 *   Devices follow that list (src/platform/local-db/id-changes.ts), so it
 *   only grows, and each entry must be one saved rows can follow.
 * - Added milestones: a milestone that counts, new in a game that shipped,
 *   has an `added` entry in the same list, so Plays already past it get it
 *   ticked and stay complete.
 * - Schema: a schema change since the last release ships with a device
 *   update, which moves each device's existing data to the new schema.
 * - Saved data: a change that a backup saved before it wouldn't fit ships
 *   with a new backup format, whose upgrade step does to a file what the
 *   device update does to a device (src/platform/local-db/backup-file.ts).
 *
 * All compare against the last release, recorded in
 * database/game-data/last-release.json by `npm run game-data:build --
 * --release`. Every merge to `main` goes live, so every change that moves
 * what it records is a release: it records itself, or the checks fail. A
 * branch is compared with the record on the `main` it left, not its own, so
 * recording again never hides a change and never counts one that isn't live.
 */

export const gameDataDir = path.join(databaseDir, "game-data");
export const lastReleasePath = path.join(gameDataDir, "last-release.json");
export const idChangesPath = path.join(gameDataDir, "id-changes.json");
export const deviceUpdatesDir = path.join(databaseDir, "device-updates");
/* The tables whose rows an ID change may drop; devices read the same file. */
export const idChangeDropsPath = path.join(
  rootDir,
  "src",
  "platform",
  "local-db",
  "id-change-drops.json",
);

const userSchemas = ["public", "gameplay", "planning"];

const readJson = (filePath) => JSON.parse(fs.readFileSync(filePath, "utf8"));

/* What this checkout says the last release was; null when it says nothing. */
export function readRecordedRelease() {
  return fs.existsSync(lastReleasePath) ? readJson(lastReleasePath) : null;
}

const git = (...args) =>
  execFileSync("git", args, {
    cwd: rootDir,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();

/*
 * The release that is live: the record on the `main` this branch left, which
 * GitHub names in RELEASE_BASE. This checkout's own record where git can't
 * say, or where `main` has none yet.
 */
export function readLastRelease() {
  const base = process.env.RELEASE_BASE;
  let commit;

  try {
    commit = base
      ? git("rev-parse", "--verify", `${base}^{commit}`)
      : git("merge-base", "HEAD", "origin/main");
  } catch (error) {
    if (base) {
      throw new Error(`RELEASE_BASE ${base} isn't a commit here.`, {
        cause: error,
      });
    }

    return readRecordedRelease();
  }

  const file = path
    .relative(rootDir, lastReleasePath)
    .split(path.sep)
    .join("/");

  return git("ls-tree", "--name-only", commit, "--", file)
    ? JSON.parse(git("show", `${commit}:${file}`))
    : readRecordedRelease();
}

/* An entry for a new milestone that counts, rather than a changed ID. */
export const isAdded = (change) => change.added === true;

const entryKeys = (change) => Object.keys(change).sort().join();

/*
 * The ordered ID changes list: what became of each removed or reused ID
 * ({ table, id, becomes, reason }), and each milestone that counts added to
 * a game that shipped ({ table, id, added: true, reason }).
 */
export function readIdChanges() {
  const changes = readJson(idChangesPath);
  const valid =
    Array.isArray(changes) &&
    changes.every(
      (change) =>
        typeof change?.table === "string" &&
        typeof change.id === "string" &&
        typeof change.reason === "string" &&
        change.reason.length > 0 &&
        (entryKeys(change) === "becomes,id,reason,table"
          ? change.becomes === null || typeof change.becomes === "string"
          : entryKeys(change) === "added,id,reason,table" &&
            change.added === true),
    );

  if (!valid) {
    throw new Error(
      `${path.relative(databaseDir, idChangesPath)} must be a list of { table, id, becomes, reason } (becomes is an ID or null) or { table, id, added: true, reason }.`,
    );
  }

  return changes;
}

/* Device update files, in the order a device runs them. */
export function readDeviceUpdates() {
  if (!fs.existsSync(deviceUpdatesDir)) return [];

  return fs
    .readdirSync(deviceUpdatesDir)
    .filter((name) => name.endsWith(".sql"))
    .sort();
}

/*
 * Every seeded ID that user data can point at (a foreign key from a public,
 * gameplay or planning table), with its slug where the table has one:
 * `{ "reference.moves": { "1": "pound" } }`. Composite keys join with ":".
 * Columns a link also carries (a form's species) follow the slug, since a
 * saved row on the ID holds them too: "bulbasaur, species_id 1".
 */
export async function readReleaseIds(db) {
  const { rows: tables } = await db.query(
    `SELECT DISTINCT c.confrelid::regclass::text AS name,
       (SELECT array_agg(a.attname ORDER BY k.ord)
          FROM pg_constraint pk
          CROSS JOIN LATERAL unnest(pk.conkey) WITH ORDINALITY k(attnum, ord)
          JOIN pg_attribute a ON a.attrelid = pk.conrelid AND a.attnum = k.attnum
          WHERE pk.conrelid = c.confrelid AND pk.contype = 'p') AS key_columns,
       EXISTS (SELECT 1 FROM pg_attribute a
          WHERE a.attrelid = c.confrelid AND a.attname = 'slug' AND NOT a.attisdropped) AS has_slug,
       (SELECT array_agg(DISTINCT a.attname::text ORDER BY a.attname::text)
          FROM pg_constraint link
          JOIN pg_class linked ON linked.oid = link.conrelid
          JOIN pg_namespace schemas ON schemas.oid = linked.relnamespace
          JOIN pg_attribute a ON a.attrelid = link.confrelid AND a.attnum = ANY (link.confkey)
          WHERE link.confrelid = c.confrelid AND link.contype = 'f'
            AND schemas.nspname = ANY ($1)
            AND NOT EXISTS (SELECT 1 FROM pg_constraint pk
              WHERE pk.conrelid = link.confrelid AND pk.contype = 'p' AND a.attnum = ANY (pk.conkey))) AS carried
     FROM pg_constraint c
     JOIN pg_class child ON child.oid = c.conrelid
     JOIN pg_namespace n ON n.oid = child.relnamespace
     WHERE c.contype = 'f' AND n.nspname = ANY ($1)
     ORDER BY 1`,
    [userSchemas],
  );
  const ids = {};

  for (const table of tables) {
    if (!table.key_columns) continue;

    const key = table.key_columns.map((column) => `${column}::text`);
    const identity = [
      ...(table.has_slug ? ["slug"] : []),
      ...(table.carried ?? []).map((column) => `'${column} ' || ${column}`),
    ];
    const { rows } = await db.query(
      `SELECT concat_ws(':', ${key.join(", ")}) AS key,
         concat_ws(', ', ${identity.join(", ") || "''"}) AS identity
       FROM ${table.name} ORDER BY ${table.key_columns.join(", ")}`,
    );

    ids[table.name] = Object.fromEntries(
      rows.map((row) => [row.key, row.identity]),
    );
  }

  return ids;
}

/* What the ID check reports: IDs gone or reused with no ID change entry. */
export function findIdProblems({ idChanges, ids, lastRelease }) {
  if (!lastRelease) return [];

  const explained = new Set(
    idChanges
      .filter((change) => !isAdded(change))
      .map((change) => `${change.table} ${change.id}`),
  );
  const problems = [];

  for (const [table, previous] of Object.entries(lastRelease.ids)) {
    const current = ids[table];

    /* User data no longer points at it: the saved data check covers that. */
    if (!current) continue;

    for (const [id, identity] of Object.entries(previous)) {
      if (explained.has(`${table} ${id}`)) continue;

      if (!(id in current)) {
        problems.push(`${table} ${id} (${identity || "no slug"}) is gone.`);
      } else if (current[id] !== identity) {
        problems.push(
          `${table} ${id} was ${identity} and is now ${current[id]}.`,
        );
      }
    }
  }

  return problems;
}

export function readDroppableTables() {
  return new Set(readJson(idChangeDropsPath).tables);
}

/*
 * Every foreign key from user data (a public, gameplay or planning table) to
 * a table with a primary key, as an ID change entry is checked against it:
 *
 * - keyColumns: the parent's primary key, which an entry names.
 * - nullable: whether the child's columns on that key may be empty.
 * - unique: whether one of the child's unique keys holds them, so a row
 *   already on the new ID could be in the way.
 * - carries: tables the link also carries an ID of (a form's species) with
 *   no link of the child's own to follow, so an entry for them can't move
 *   the child's rows.
 */
export async function readUserLinks(db) {
  const { rows: constraints } = await db.query(
    `SELECT c.contype AS kind, c.conrelid::regclass::text AS child,
       n.nspname = ANY ($1) AS from_user_data,
       NULLIF(c.confrelid, 0)::regclass::text AS parent,
       (SELECT array_agg(a.attname::text ORDER BY k.ord)
          FROM unnest(c.conkey) WITH ORDINALITY k(attnum, ord)
          JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum) AS child_columns,
       (SELECT array_agg(NOT a.attnotnull ORDER BY k.ord)
          FROM unnest(c.conkey) WITH ORDINALITY k(attnum, ord)
          JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = k.attnum) AS child_nullable,
       (SELECT array_agg(a.attname::text ORDER BY k.ord)
          FROM unnest(c.confkey) WITH ORDINALITY k(attnum, ord)
          JOIN pg_attribute a ON a.attrelid = c.confrelid AND a.attnum = k.attnum) AS parent_columns
     FROM pg_constraint c
     JOIN pg_class child ON child.oid = c.conrelid
     JOIN pg_namespace n ON n.oid = child.relnamespace
     WHERE c.contype IN ('f', 'p', 'u')
     UNION ALL
     SELECT 'i', i.indrelid::regclass::text, n.nspname = ANY ($1), NULL,
       (SELECT array_agg(a.attname::text ORDER BY k.ord)
          FROM unnest(i.indkey::int2[]) WITH ORDINALITY k(attnum, ord)
          JOIN pg_attribute a ON a.attrelid = i.indrelid AND a.attnum = k.attnum),
       NULL, NULL
     FROM pg_index i
     JOIN pg_class t ON t.oid = i.indrelid
     JOIN pg_namespace n ON n.oid = t.relnamespace
     WHERE i.indisunique AND NOT i.indisprimary AND i.indexprs IS NULL
       AND NOT EXISTS (SELECT 1 FROM pg_constraint c WHERE c.conindid = i.indexrelid)
     ORDER BY 2, 4, 5`,
    [userSchemas],
  );
  const keys = new Map(
    constraints
      .filter((item) => item.kind === "p")
      .map((item) => [item.child, item.child_columns]),
  );
  const foreignKeys = constraints.filter((item) => item.kind === "f");
  const uniqueKeys = constraints.filter((item) => item.kind !== "f");
  /* A unique key that also holds the row's own primary key never clashes. */
  const holdsOwnKey = (key) =>
    key.kind !== "p" &&
    (keys.get(key.child) ?? []).every((column) =>
      key.child_columns.includes(column),
    );

  return foreignKeys
    .filter((item) => item.from_user_data && keys.has(item.parent))
    .map((item) => {
      const keyColumns = keys.get(item.parent);
      const childKey = keyColumns.map(
        (column) => item.child_columns[item.parent_columns.indexOf(column)],
      );
      const carries = foreignKeys
        .filter(
          (parentKey) =>
            parentKey.child === item.parent &&
            parentKey.child_columns.every(
              (column) =>
                item.parent_columns.includes(column) &&
                !keyColumns.includes(column),
            ),
        )
        .filter((parentKey) => {
          const carried = parentKey.child_columns.map(
            (column) => item.child_columns[item.parent_columns.indexOf(column)],
          );

          /* A link of the child's own on those columns follows the entry. */
          return !foreignKeys.some(
            (own) =>
              own.child === item.child &&
              own.parent === parentKey.parent &&
              own.child_columns.join() === carried.join(),
          );
        })
        .map((parentKey) => parentKey.parent);

      return {
        carries: [...new Set(carries)].sort(),
        child: item.child,
        keyColumns,
        nullable: keyColumns.every(
          (column) => item.child_nullable[item.parent_columns.indexOf(column)],
        ),
        parent: item.parent,
        unique: uniqueKeys.some(
          (key) =>
            key.child === item.child &&
            childKey.some((column) => key.child_columns.includes(column)) &&
            !holdsOwnKey(key),
        ),
      };
    })
    .filter((link) => link.keyColumns.every(Boolean));
}

const sameChange = (left, right) =>
  left.table === right.table &&
  left.id === right.id &&
  isAdded(left) === isAdded(right) &&
  (isAdded(left) || left.becomes === right.becomes);

const milestonesTable = "tracking.mainline_milestones";

/*
 * Every milestone with what the added check needs: its version group, and
 * whether it counts (a Story milestone required for completion).
 * `{ "20017": { counts: true, versionGroupId: 2 } }`.
 */
export async function readMilestones(db) {
  const { rows } = await db.query(
    `SELECT m.id::text AS id, m.version_group_id AS "versionGroupId",
       (m.is_required_for_completion AND c.category_kind = 'story') AS counts
     FROM tracking.mainline_milestones m
     JOIN tracking.mainline_categories c
       ON c.id = m.category_id AND c.version_group_id = m.version_group_id
     ORDER BY m.id`,
  );

  return Object.fromEntries(
    rows.map(({ counts, id, versionGroupId }) => [
      id,
      { counts, versionGroupId },
    ]),
  );
}

/* The version groups that have milestones, as a release records them. */
export const readMilestoneVersionGroups = (milestones) =>
  [
    ...new Set(Object.values(milestones).map((item) => item.versionGroupId)),
  ].sort((left, right) => left - right);

/*
 * What the added milestones check reports. A milestone that counts and
 * wasn't in the last release, in a game that had milestones then, needs an
 * `added` entry: devices tick it in Plays already past it. A new game's
 * milestones need none, since no Play has it yet, and neither does a new
 * ID an entry moves a shipped milestone to (its ticks move with it). Each
 * added entry names a milestone that counts and is new since the last
 * release, once.
 */
export function findAddedMilestoneProblems({
  idChanges,
  lastRelease,
  milestones,
}) {
  const problems = [];
  const shipped = lastRelease?.ids[milestonesTable] ?? {};
  const added = new Set();

  idChanges.forEach((change, index) => {
    if (!isAdded(change)) return;

    const label = `ID change ${index + 1} (${change.table} ${change.id})`;

    if (change.table !== milestonesTable) {
      problems.push(
        `${label}: only a milestone (${milestonesTable}) can be added.`,
      );
      return;
    }

    if (added.has(change.id)) {
      problems.push(
        `${label}: the milestone is already added by an earlier entry.`,
      );
    }

    added.add(change.id);

    if (index < (lastRelease?.idChanges ?? []).length) return;

    if (!milestones[change.id]?.counts) {
      problems.push(
        `${label}: added entries are for milestones that count, and this one ${milestones[change.id] ? "doesn't" : "isn't there"}.`,
      );
    } else if (lastRelease && change.id in shipped) {
      problems.push(
        `${label}: the milestone was in the last release, so it isn't new.`,
      );
    }
  });

  if (!lastRelease) return problems;

  /* Releases from before this was recorded: the games of shipped IDs still here. */
  const shippedGames = new Set(
    lastRelease.milestoneVersionGroups ??
      Object.keys(shipped)
        .map((id) => milestones[id]?.versionGroupId)
        .filter((id) => id !== undefined),
  );
  const movedTo = new Set(
    idChanges
      .filter(
        (change) =>
          !isAdded(change) &&
          change.table === milestonesTable &&
          change.becomes !== null,
      )
      .map((change) => change.becomes),
  );

  for (const [id, milestone] of Object.entries(milestones)) {
    if (
      milestone.counts &&
      !(id in shipped) &&
      shippedGames.has(milestone.versionGroupId) &&
      !added.has(id) &&
      !movedTo.has(id)
    ) {
      problems.push(
        `${milestonesTable} ${id} is a new milestone that counts in a game that shipped. Add { "table": "${milestonesTable}", "id": "${id}", "added": true, "reason": "..." } to the ID changes list.`,
      );
    }
  }

  return problems;
}

/*
 * What the ID changes check reports. The list only grows: devices remember
 * the entries they followed, so a shipped entry never changes or goes. Each
 * entry names an ID of a table user data points at, becomes an ID that
 * exists (or one a later entry changes again), and a removal or a clash
 * with a row already on the new ID only touches rows that can lose it: a
 * link that may be empty, or a table in id-change-drops.json. An ID that
 * user rows carry through another table's link (a form's species) can't be
 * followed at all.
 */
export function findIdChangeProblems({
  droppable,
  idChanges,
  ids,
  lastRelease,
  links,
}) {
  const problems = [];
  const shipped = lastRelease?.idChanges ?? [];

  if (
    shipped.length > idChanges.length ||
    shipped.some((change, index) => !sameChange(change, idChanges[index]))
  ) {
    problems.push(
      "The ID changes list changed an entry that already shipped; entries only get added at the end.",
    );
  }

  idChanges.forEach((change, index) => {
    /* The added milestones check covers these. */
    if (isAdded(change)) return;

    const label = `ID change ${index + 1} (${change.table} ${change.id})`;
    const tableLinks = links.filter((link) => link.parent === change.table);

    if (
      !tableLinks.length ||
      !(ids[change.table] || lastRelease?.ids[change.table])
    ) {
      problems.push(
        `${label}: ${change.table} holds no game data IDs user data points at.`,
      );
      return;
    }

    const parts = tableLinks[0].keyColumns.length;

    for (const id of [change.id, change.becomes]) {
      if (id !== null && id.split(":").length !== parts) {
        problems.push(
          `${label}: ${change.table} IDs have ${parts} part(s), joined with ":"; "${id}" doesn't fit.`,
        );
      }
    }

    if (change.becomes === change.id) {
      problems.push(`${label} becomes itself.`);
    }

    for (const link of links) {
      if (link.carries.includes(change.table)) {
        problems.push(
          `${label}: rows of ${link.child} carry ${change.table} IDs through ${link.parent} and can't follow it.`,
        );
      }
    }

    if (change.becomes !== null) {
      for (const link of tableLinks) {
        if (link.unique && !link.nullable && !droppable.has(link.child)) {
          problems.push(
            `${label}: a row of ${link.child} already on ${change.becomes} would be in the way, and those rows can't be dropped.`,
          );
        }
      }

      const changedLater = idChanges
        .slice(index + 1)
        .some(
          (later) =>
            !isAdded(later) &&
            later.table === change.table &&
            later.id === change.becomes,
        );

      if (!(change.becomes in (ids[change.table] ?? {})) && !changedLater) {
        problems.push(`${label} becomes ${change.becomes}, which isn't there.`);
      }
    } else {
      for (const link of tableLinks) {
        if (!link.nullable && !droppable.has(link.child)) {
          problems.push(
            `${label} is removed, but rows of ${link.child} can't lose it; give it an ID to become.`,
          );
        }
      }
    }

    /* A new entry for an ID that kept its meaning would move rows off it. */
    const before = lastRelease?.ids[change.table]?.[change.id];

    if (
      index >= shipped.length &&
      before !== undefined &&
      ids[change.table]?.[change.id] === before
    ) {
      problems.push(
        `${label} still means ${before || "the same"}; only a removed or reused ID needs an entry.`,
      );
    }
  });

  return problems;
}

/* What the schema check reports: a schema change with no device update. */
export function findSchemaProblems({ deviceUpdates, lastRelease, schemaHash }) {
  if (!lastRelease) return [];

  const problems = [];

  if (
    lastRelease.deviceUpdate &&
    !deviceUpdates.includes(lastRelease.deviceUpdate)
  ) {
    problems.push(
      `Device update ${lastRelease.deviceUpdate} shipped in the last release and is gone; devices may still need it.`,
    );
  }

  if (
    schemaHash !== lastRelease.schemaHash &&
    (deviceUpdates.at(-1) ?? null) === lastRelease.deviceUpdate
  ) {
    problems.push(
      "The schema changed since the last release, with no new device update in database/device-updates/.",
    );
  }

  return problems;
}

/*
 * What a device update does to saved rows (not in a function it makes, which
 * only runs later): the saved tables it adds to, changes or deletes from.
 */
export function readChangedSavedTables(sql, tables) {
  const statements = sql
    .replace(/--.*$/gm, "")
    .replace(/\bAS\s+(\$\w*\$)[\s\S]*?\1/g, "");

  return tables.filter((table) =>
    new RegExp(
      `\\b(?:UPDATE(?:\\s+ONLY)?|INSERT\\s+INTO|DELETE\\s+FROM|MERGE\\s+INTO|TRUNCATE(?:\\s+TABLE)?)\\s+${table.replace(".", "\\.")}\\b`,
      "i",
    ).test(statements),
  );
}

/*
 * The shape of the tables a backup holds (`tables`, userTables' names): each
 * column with its type and what a row without it gets, and each rule on them
 * with the columns it looks at.
 */
export async function readSavedData(db, tables) {
  /* Names with their schema: regclass leaves "public" out. */
  const nameOf = (oid) =>
    `(SELECT n.nspname || '.' || r.relname FROM pg_class r
        JOIN pg_namespace n ON n.oid = r.relnamespace WHERE r.oid = ${oid})`;
  const { rows: columns } = await db.query(
    `SELECT ${nameOf("a.attrelid")} AS table_name, a.attname AS name,
       format_type(a.atttypid, a.atttypmod) AS type,
       CASE WHEN NOT a.attnotnull THEN 'empty'
         WHEN a.atthasdef OR a.attidentity <> '' THEN 'default'
         ELSE 'required' END AS missing
     FROM pg_attribute a
     WHERE a.attrelid = ANY ($1::text[]::regclass[]) AND a.attnum > 0
       AND NOT a.attisdropped AND a.attgenerated = ''
     ORDER BY 1, a.attname`,
    [tables],
  );
  const { rows: rules } = await db.query(
    `SELECT ${nameOf("c.conrelid")} AS table_name, pg_get_constraintdef(c.oid) AS rule,
       (SELECT array_agg(a.attname::text ORDER BY a.attname) FROM pg_attribute a
          WHERE a.attrelid = c.conrelid AND a.attnum = ANY (c.conkey)) AS columns
     FROM pg_constraint c
     WHERE c.conrelid = ANY ($1::text[]::regclass[]) AND c.contype IN ('c', 'f')
     UNION ALL
     SELECT ${nameOf("i.indrelid")},
       regexp_replace(pg_get_indexdef(i.indexrelid), '^CREATE UNIQUE INDEX \\S+ ON \\S+', 'UNIQUE'),
       (SELECT array_agg(a.attname::text ORDER BY a.attname) FROM pg_attribute a
          WHERE a.attrelid = i.indrelid AND a.attnum = ANY (i.indkey::int2[]))
     FROM pg_index i
     WHERE i.indrelid = ANY ($1::text[]::regclass[]) AND i.indisunique
     ORDER BY 1, 2`,
    [tables],
  );

  return Object.fromEntries(
    [...tables].sort().map((table) => {
      const own = columns.filter((column) => column.table_name === table);

      if (!own.length) throw new Error(`${table} has no columns to record.`);

      return [
        table,
        {
          columns: Object.fromEntries(
            own.map(({ missing, name, type }) => [name, { missing, type }]),
          ),
          rules: Object.fromEntries(
            rules
              .filter((rule) => rule.table_name === table)
              .map((rule) => [rule.rule, rule.columns ?? []]),
          ),
        },
      ];
    }),
  );
}

/* What a row that lacks a column gets, from the easiest on older rows on. */
const strictness = ["empty", "default", "required"];

const isStricter = (now, before) =>
  strictness.indexOf(now.missing) > strictness.indexOf(before.missing);

/*
 * What the saved data check reports: a change since the last release that a
 * backup saved before it wouldn't fit, or would lose something by, with no
 * new backup format. A new table, and a new column that may stay empty or
 * has a default, need none.
 */
export function findSavedDataProblems({
  backupFormat,
  lastRelease,
  newUpdates,
  savedData,
}) {
  if (!lastRelease) return [];

  if (backupFormat < lastRelease.backupFormat) {
    return [
      `The backup format went from ${lastRelease.backupFormat} back to ${backupFormat}; backups saved since then wouldn't open.`,
    ];
  }

  if (backupFormat > lastRelease.backupFormat) return [];

  const problems = [];

  for (const [table, before] of Object.entries(lastRelease.savedData)) {
    const now = savedData[table];

    if (!now) {
      problems.push(`${table} is gone.`);
      continue;
    }

    for (const [name, column] of Object.entries(before.columns)) {
      const current = now.columns[name];

      if (!current) {
        problems.push(`${table}.${name} is gone.`);
      } else if (current.type !== column.type) {
        problems.push(
          `${table}.${name} was ${column.type} and is now ${current.type}.`,
        );
      } else if (isStricter(current, column)) {
        problems.push(
          `${table}.${name} can't be left ${column.missing === "empty" ? "empty" : "out"} any more, and older backups may.`,
        );
      }
    }

    for (const [name, column] of Object.entries(now.columns)) {
      if (!(name in before.columns) && column.missing === "required") {
        problems.push(
          `${table}.${name} is new and required, and older backups lack it.`,
        );
      }
    }

    for (const [rule, columns] of Object.entries(now.rules)) {
      if (
        !(rule in before.rules) &&
        columns.some((column) => column in before.columns)
      ) {
        problems.push(`${table} has a new rule older rows may break: ${rule}.`);
      }
    }
  }

  /* New tables too: rows an update puts there from older ones. */
  const tables = [
    ...new Set([
      ...Object.keys(lastRelease.savedData),
      ...Object.keys(savedData),
    ]),
  ];

  for (const { name, sql } of newUpdates) {
    for (const table of readChangedSavedTables(sql, tables)) {
      problems.push(`Device update ${name} changes saved rows of ${table}.`);
    }
  }

  return problems.map(
    (problem) =>
      `${problem} Raise backupFormat in src/platform/local-db/backup-file.ts, with an upgrade step that does the same to a backup.`,
  );
}

/* The device updates added since the last release, with their SQL. */
export function readNewUpdates(deviceUpdates, lastRelease) {
  return deviceUpdates
    .filter((name) => name > (lastRelease?.deviceUpdate ?? ""))
    .map((name) => ({
      name,
      sql: fs.readFileSync(path.join(deviceUpdatesDir, name), "utf8"),
    }));
}

/*
 * What the record check reports: a change this checkout's record leaves out.
 * An ID that goes live unrecorded could later go with nothing noticing.
 */
export function findRecordProblems({ recorded, release }) {
  if (!recorded) {
    return ["No release is recorded in database/game-data/last-release.json."];
  }

  const behind = Object.keys(release).filter(
    (part) => JSON.stringify(release[part]) !== JSON.stringify(recorded[part]),
  );

  return behind.length
    ? [
        `database/game-data/last-release.json is behind (${behind.join(", ")}). Run npm run game-data:build -- --release and commit it.`,
      ]
    : [];
}
