import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

import {
  findAddedMilestoneProblems,
  findIdChangeProblems,
  findIdProblems,
  findRecordProblems,
  findSavedDataProblems,
  findSchemaProblems,
  readChangedSavedTables,
  readDroppableTables,
  readMilestones,
  readMilestoneVersionGroups,
  readReleaseIds,
  readSavedData,
  readUserLinks,
} from "./release-checks.mjs";

const lastRelease = {
  deviceUpdate: "0001-first.sql",
  ids: {
    "reference.moves": { 1: "pound", 2: "karate-chop" },
    "reference.game_content_scopes": { "31:18": "" },
  },
  schemaHash: "a".repeat(64),
};

describe("findIdProblems", () => {
  const ids = {
    "reference.moves": { 1: "pound", 2: "karate-chop", 3: "double-slap" },
    "reference.game_content_scopes": { "31:18": "" },
  };

  it("passes before the first release is recorded", () => {
    expect(
      findIdProblems({ idChanges: [], ids: {}, lastRelease: null }),
    ).toEqual([]);
  });

  it("passes when every ID stays and new ones arrive", () => {
    expect(findIdProblems({ idChanges: [], ids, lastRelease })).toEqual([]);
  });

  it("fails when an ID disappears", () => {
    expect(
      findIdProblems({
        idChanges: [],
        ids: { ...ids, "reference.game_content_scopes": {} },
        lastRelease,
      }),
    ).toEqual(["reference.game_content_scopes 31:18 (no slug) is gone."]);
  });

  it("leaves a table user data no longer points at to the saved data check", () => {
    expect(
      findIdProblems({
        idChanges: [],
        ids: { "reference.moves": ids["reference.moves"] },
        lastRelease,
      }),
    ).toEqual([]);
  });

  it("fails when an ID is reused for something else", () => {
    expect(
      findIdProblems({
        idChanges: [],
        ids: {
          ...ids,
          "reference.moves": { 1: "pound", 2: "mega-punch" },
        },
        lastRelease,
      }),
    ).toEqual(["reference.moves 2 was karate-chop and is now mega-punch."]);
  });

  it("passes a removed or reused ID listed in the ID changes", () => {
    expect(
      findIdProblems({
        idChanges: [
          {
            becomes: "1",
            id: "2",
            reason: "Merged into Pound.",
            table: "reference.moves",
          },
        ],
        ids: { ...ids, "reference.moves": { 1: "pound" } },
        lastRelease,
      }),
    ).toEqual([]);
  });
});

describe("findIdProblems with an added entry", () => {
  it("doesn't take an added milestone's entry as saying where its ID went", () => {
    expect(
      findIdProblems({
        idChanges: [
          {
            added: true,
            id: "2",
            reason: "Added.",
            table: "reference.moves",
          },
        ],
        ids: {
          "reference.game_content_scopes": { "31:18": "" },
          "reference.moves": { 1: "pound" },
        },
        lastRelease,
      }),
    ).toEqual(["reference.moves 2 (karate-chop) is gone."]);
  });
});

describe("findIdChangeProblems", () => {
  const link = (child, parent, keyColumns = ["id"], extra = {}) => ({
    carries: [],
    child,
    keyColumns,
    nullable: false,
    parent,
    unique: false,
    ...extra,
  });
  const links = [
    link("gameplay.mainline_play_pokemon_moves", "reference.moves", ["id"], {
      unique: true,
    }),
    link("gameplay.mainline_play_pokemon", "reference.pokemon_species"),
    link(
      "gameplay.mainline_play_optional_content_scopes",
      "reference.game_content_scopes",
      ["game_id", "version_group_id"],
    ),
    link("gameplay.mainline_plays", "reference.games", ["id"], {
      unique: true,
    }),
    link("gameplay.user_favourite_pokemon", "reference.pokemon_forms", ["id"], {
      carries: ["reference.pokemon_species"],
    }),
  ];
  const ids = {
    "reference.game_content_scopes": { "31:18": "", "32:18": "" },
    "reference.moves": { 1: "pound", 3: "double-slap" },
    "reference.games": { 1: "red", 2: "blue" },
    "reference.pokemon_forms": { 25: "pikachu" },
    "reference.pokemon_species": { 25: "pikachu", 26: "raichu" },
  };
  const droppable = new Set(["gameplay.mainline_play_pokemon_moves"]);
  const change = (table, id, becomes) => ({
    becomes,
    id,
    reason: "Merged.",
    table,
  });
  const check = (idChanges, release = null) =>
    findIdChangeProblems({
      droppable,
      idChanges,
      ids,
      lastRelease: release,
      links,
    });

  it("passes an empty list, a merge, a removal rows can lose and a chain", () => {
    expect(check([])).toEqual([]);
    expect(
      check([
        change("reference.moves", "2", "1"),
        change("reference.moves", "4", null),
        change("reference.game_content_scopes", "30:18", "31:18"),
        change("reference.moves", "5", "6"),
        change("reference.moves", "6", "3"),
      ]),
    ).toEqual([]);
  });

  it("fails an entry that changes or drops one already shipped", () => {
    const shipped = {
      ...lastRelease,
      idChanges: [change("reference.moves", "2", "1")],
    };

    expect(check([change("reference.moves", "2", "1")], shipped)).toEqual([]);
    expect(check([change("reference.moves", "2", "3")], shipped)).toEqual([
      expect.stringContaining("already shipped"),
    ]);
    expect(check([], shipped)).toEqual([
      expect.stringContaining("already shipped"),
    ]);
  });

  it("fails an ID to become that isn't there", () => {
    expect(check([change("reference.moves", "2", "9")])).toEqual([
      "ID change 1 (reference.moves 2) becomes 9, which isn't there.",
    ]);
  });

  it("fails a removal rows can't lose", () => {
    expect(check([change("reference.pokemon_species", "26", null)])).toContain(
      "ID change 1 (reference.pokemon_species 26) is removed, but rows of gameplay.mainline_play_pokemon can't lose it; give it an ID to become.",
    );
  });

  it("fails an ID of the wrong shape, a table user data doesn't point at, and an entry to itself", () => {
    expect(
      check([
        change("reference.game_content_scopes", "30", "31:18"),
        change("reference.colours", "1", "2"),
        change("reference.moves", "1", "1"),
      ]),
    ).toEqual([
      expect.stringContaining('"30" doesn\'t fit'),
      expect.stringContaining("holds no game data IDs"),
      "ID change 3 (reference.moves 1) becomes itself.",
    ]);
  });

  it("fails a merge where a row already on the new ID would be in the way and can't go", () => {
    expect(check([change("reference.games", "3", "2")])).toEqual([
      expect.stringContaining(
        "a row of gameplay.mainline_plays already on 2 would be in the way",
      ),
    ]);
    /* The same clash in a table whose rows can go is fine. */
    expect(check([change("reference.moves", "2", "1")])).toEqual([]);
  });

  it("fails an entry for IDs rows carry through another table's link", () => {
    expect(check([change("reference.pokemon_species", "24", "25")])).toEqual([
      expect.stringContaining(
        "rows of gameplay.user_favourite_pokemon carry reference.pokemon_species IDs",
      ),
    ]);
  });

  it("fails a new entry for an ID that kept its meaning", () => {
    expect(
      check([change("reference.moves", "1", "3")], {
        ...lastRelease,
        ids: { "reference.moves": { 1: "pound" } },
      }),
    ).toEqual([expect.stringContaining("still means pound")]);
  });
});

describe("findAddedMilestoneProblems", () => {
  const table = "tracking.mainline_milestones";
  /* Red (1) shipped with 10 and 12; 11 and 13 are new, 14 is a new game's. */
  const released = {
    ...lastRelease,
    idChanges: [],
    ids: { [table]: { 10: "brock", 12: "misty" } },
  };
  const milestones = {
    10: { counts: true, versionGroupId: 1 },
    11: { counts: true, versionGroupId: 1 },
    12: { counts: true, versionGroupId: 1 },
    13: { counts: false, versionGroupId: 1 },
    14: { counts: true, versionGroupId: 2 },
  };
  const add = (id, onTable = table) => ({
    added: true,
    id,
    reason: "Added.",
    table: onTable,
  });
  const check = (idChanges, release = released) =>
    findAddedMilestoneProblems({ idChanges, lastRelease: release, milestones });

  it("passes before the first release is recorded", () => {
    expect(check([], null)).toEqual([]);
  });

  it("fails a new milestone that counts in a game that shipped, with no entry", () => {
    expect(check([])).toEqual([
      expect.stringContaining(`${table} 11 is a new milestone that counts`),
    ]);
  });

  it("passes it with an entry, and asks none for an optional one or a new game's", () => {
    expect(check([add("11")])).toEqual([]);
  });

  it("fails an entry for a milestone that shipped, doesn't count or isn't there", () => {
    expect(check([add("11"), add("10"), add("13"), add("99")])).toEqual([
      "ID change 2 (tracking.mainline_milestones 10): the milestone was in the last release, so it isn't new.",
      "ID change 3 (tracking.mainline_milestones 13): added entries are for milestones that count, and this one doesn't.",
      "ID change 4 (tracking.mainline_milestones 99): added entries are for milestones that count, and this one isn't there.",
    ]);
  });

  it("fails an entry for anything but a milestone, or one added twice", () => {
    expect(check([add("11"), add("11"), add("1", "reference.moves")])).toEqual([
      "ID change 2 (tracking.mainline_milestones 11): the milestone is already added by an earlier entry.",
      "ID change 3 (reference.moves 1): only a milestone (tracking.mainline_milestones) can be added.",
    ]);
  });

  it("asks no entry for a new ID a shipped milestone moved to", () => {
    expect(
      check([
        { becomes: "11", id: "10", reason: "Renumbered.", table },
        add("11"),
      ]),
    ).toEqual([]);
    expect(
      check([{ becomes: "11", id: "10", reason: "Renumbered.", table }]),
    ).toEqual([]);
  });

  it("goes by the games the release recorded, even once their IDs moved", () => {
    /* Every shipped ID of Red moved: Red still shipped, so 11 needs an entry. */
    const moved = {
      ...released,
      ids: { [table]: { 50: "old-brock" } },
      milestoneVersionGroups: [1],
    };

    expect(check([], moved)).toEqual(
      ["10", "11", "12"].map((id) =>
        expect.stringContaining(
          `${table} ${id} is a new milestone that counts`,
        ),
      ),
    );
    expect(readMilestoneVersionGroups(milestones)).toEqual([1, 2]);
  });

  it("keeps passing an entry that shipped once its milestone is in a release", () => {
    const later = {
      ...released,
      idChanges: [add("11")],
      ids: { [table]: { 10: "brock", 11: "mt-moon", 12: "misty" } },
    };

    expect(check([add("11")], later)).toEqual([]);
  });
});

describe("findIdChangeProblems with an added entry", () => {
  it("leaves added entries to their own check, and holds them to what shipped", () => {
    const added = {
      added: true,
      id: "11",
      reason: "Added.",
      table: "tracking.mainline_milestones",
    };
    const check = (idChanges, release) =>
      findIdChangeProblems({
        droppable: new Set(),
        idChanges,
        ids: {},
        lastRelease: release,
        links: [],
      });

    expect(check([added], null)).toEqual([]);
    expect(
      check([{ ...added, added: undefined, becomes: null }], {
        ...lastRelease,
        idChanges: [added],
      }),
    ).toContainEqual(expect.stringContaining("already shipped"));
  });
});

describe("readDroppableTables", () => {
  it("names only tables of yours", () => {
    for (const table of readDroppableTables()) {
      expect(table).toMatch(/^(gameplay|planning)\.[a-z_]+$/);
    }
  });
});

describe("findSchemaProblems", () => {
  it("passes before the first release is recorded", () => {
    expect(
      findSchemaProblems({
        deviceUpdates: [],
        lastRelease: null,
        schemaHash: "b".repeat(64),
      }),
    ).toEqual([]);
  });

  it("passes an unchanged schema", () => {
    expect(
      findSchemaProblems({
        deviceUpdates: ["0001-first.sql"],
        lastRelease,
        schemaHash: lastRelease.schemaHash,
      }),
    ).toEqual([]);
  });

  it("fails a changed schema with no new device update", () => {
    expect(
      findSchemaProblems({
        deviceUpdates: ["0001-first.sql"],
        lastRelease,
        schemaHash: "b".repeat(64),
      }),
    ).toEqual([expect.stringContaining("no new device update")]);
  });

  it("passes a changed schema with a new device update", () => {
    expect(
      findSchemaProblems({
        deviceUpdates: ["0001-first.sql", "0002-add-notes.sql"],
        lastRelease,
        schemaHash: "b".repeat(64),
      }),
    ).toEqual([]);
  });

  it("fails when a shipped device update is removed", () => {
    expect(
      findSchemaProblems({
        deviceUpdates: ["0002-add-notes.sql"],
        lastRelease,
        schemaHash: "b".repeat(64),
      }),
    ).toEqual([expect.stringContaining("0001-first.sql shipped")]);
  });
});

describe("readReleaseIds", () => {
  it("reads the seeded IDs user data points at, with their slugs", async () => {
    const db = await PGlite.create();

    await db.exec(`
      CREATE SCHEMA reference;
      CREATE SCHEMA gameplay;
      CREATE TABLE reference.moves (id integer PRIMARY KEY, slug text NOT NULL);
      CREATE TABLE reference.scopes (game_id integer, version_group_id integer,
        PRIMARY KEY (game_id, version_group_id));
      CREATE TABLE reference.colours (id integer PRIMARY KEY, slug text NOT NULL);
      CREATE TABLE gameplay.picks (
        id integer PRIMARY KEY,
        move_id integer REFERENCES reference.moves (id),
        game_id integer,
        version_group_id integer,
        FOREIGN KEY (game_id, version_group_id) REFERENCES reference.scopes);
      INSERT INTO reference.moves VALUES (2, 'karate-chop'), (1, 'pound');
      INSERT INTO reference.scopes VALUES (31, 18);
      INSERT INTO reference.colours VALUES (1, 'red');
    `);

    /* Colours are game data no user row points at, so they may change. */
    await expect(readReleaseIds(db)).resolves.toEqual({
      "reference.moves": { 1: "pound", 2: "karate-chop" },
      "reference.scopes": { "31:18": "" },
    });
    await db.close();
  });
});

describe("readReleaseIds with a link that carries more", () => {
  it("keeps the carried columns beside the slug", async () => {
    const db = await PGlite.create();

    await db.exec(`
      CREATE SCHEMA reference;
      CREATE SCHEMA gameplay;
      CREATE TABLE reference.forms (id integer PRIMARY KEY, slug text NOT NULL,
        species_id integer NOT NULL, UNIQUE (id, species_id));
      CREATE TABLE gameplay.picks (form_id integer, species_id integer,
        FOREIGN KEY (form_id, species_id) REFERENCES reference.forms (id, species_id));
      INSERT INTO reference.forms VALUES (100, 'bulbasaur', 1);
    `);

    await expect(readReleaseIds(db)).resolves.toEqual({
      "reference.forms": { 100: "bulbasaur, species_id 1" },
    });
    await db.close();
  });
});

describe("readMilestones", () => {
  it("reads each milestone's game and whether it counts", async () => {
    const db = await PGlite.create();

    await db.exec(`
      CREATE SCHEMA tracking;
      CREATE TABLE tracking.mainline_categories (id integer, version_group_id integer,
        category_kind text);
      CREATE TABLE tracking.mainline_milestones (id integer, version_group_id integer,
        category_id integer, is_required_for_completion boolean);
      INSERT INTO tracking.mainline_categories VALUES (1, 1, 'story'), (2, 1, 'collectible');
      INSERT INTO tracking.mainline_milestones VALUES
        (10, 1, 1, true), (11, 1, 1, false), (12, 1, 2, true);
    `);

    await expect(readMilestones(db)).resolves.toEqual({
      10: { counts: true, versionGroupId: 1 },
      11: { counts: false, versionGroupId: 1 },
      12: { counts: false, versionGroupId: 1 },
    });
    await db.close();
  });
});

describe("readUserLinks", () => {
  it("reads each link from user data to a keyed table, and whether it may be empty", async () => {
    const db = await PGlite.create();

    await db.exec(`
      CREATE SCHEMA reference;
      CREATE SCHEMA gameplay;
      CREATE TABLE reference.moves (id integer PRIMARY KEY);
      CREATE TABLE reference.scopes (game_id integer, version_group_id integer,
        PRIMARY KEY (game_id, version_group_id));
      CREATE TABLE reference.regions (id integer PRIMARY KEY);
      CREATE TABLE reference.forms (id integer PRIMARY KEY,
        region_id integer REFERENCES reference.regions, UNIQUE (region_id, id));
      CREATE TABLE gameplay.picks (
        id integer PRIMARY KEY,
        move_id integer REFERENCES reference.moves (id) UNIQUE,
        game_id integer NOT NULL,
        version_group_id integer NOT NULL,
        region_id integer NOT NULL,
        form_id integer NOT NULL,
        FOREIGN KEY (game_id, version_group_id) REFERENCES reference.scopes,
        /* Holds the row's own key: never a clash. */
        UNIQUE (id, game_id),
        FOREIGN KEY (region_id, form_id) REFERENCES reference.forms (region_id, id));
    `);

    await expect(readUserLinks(db)).resolves.toEqual([
      {
        carries: ["reference.regions"],
        child: "gameplay.picks",
        keyColumns: ["id"],
        nullable: false,
        parent: "reference.forms",
        unique: false,
      },
      {
        carries: [],
        child: "gameplay.picks",
        keyColumns: ["id"],
        nullable: true,
        parent: "reference.moves",
        unique: true,
      },
      {
        carries: [],
        child: "gameplay.picks",
        keyColumns: ["game_id", "version_group_id"],
        nullable: false,
        parent: "reference.scopes",
        unique: false,
      },
    ]);
    await db.close();
  });
});

describe("findSavedDataProblems", () => {
  const plays = {
    columns: {
      id: { missing: "default", type: "uuid" },
      name: { missing: "required", type: "text" },
      notes: { missing: "empty", type: "text" },
    },
    rules: { "CHECK ((name <> ''::text))": ["name"] },
  };
  const before = { backupFormat: 3, savedData: { "gameplay.plays": plays } };
  const find = (now) =>
    findSavedDataProblems({
      backupFormat: 3,
      lastRelease: before,
      newUpdates: [],
      savedData: before.savedData,
      ...now,
    });
  const withPlays = (change) => ({
    savedData: { "gameplay.plays": { ...plays, ...change } },
  });

  it("passes when nothing changed", () => {
    expect(find({})).toEqual([]);
  });

  it("passes a new table and a new column a backup may lack", () => {
    expect(
      find({
        savedData: {
          "gameplay.plays": {
            columns: {
              ...plays.columns,
              place: { missing: "empty", type: "integer" },
            },
            rules: {
              ...plays.rules,
              "FOREIGN KEY (place) REFERENCES reference.places(id)": ["place"],
            },
          },
          "gameplay.ribbons": {
            columns: { id: { missing: "required", type: "uuid" } },
            rules: {},
          },
        },
      }),
    ).toEqual([]);
  });

  it.each([
    ["a table that goes", { savedData: {} }, "gameplay.plays is gone."],
    [
      "a column that goes",
      withPlays({
        columns: { id: plays.columns.id, name: plays.columns.name },
      }),
      "gameplay.plays.notes is gone.",
    ],
    [
      "a column that changes type",
      withPlays({
        columns: {
          ...plays.columns,
          notes: { missing: "empty", type: "jsonb" },
        },
      }),
      "gameplay.plays.notes was text and is now jsonb.",
    ],
    [
      "a column that may not be empty any more, even with a default",
      withPlays({
        columns: {
          ...plays.columns,
          notes: { missing: "default", type: "text" },
        },
      }),
      "gameplay.plays.notes can't be left empty any more, and older backups may.",
    ],
    [
      "a column that loses its default",
      withPlays({
        columns: {
          ...plays.columns,
          id: { missing: "required", type: "uuid" },
        },
      }),
      "gameplay.plays.id can't be left out any more, and older backups may.",
    ],
    [
      "a device update that fills a new table from older rows",
      {
        newUpdates: [
          {
            name: "0002-notes.sql",
            sql: "INSERT INTO gameplay.notes SELECT id FROM gameplay.plays;",
          },
        ],
        savedData: {
          ...before.savedData,
          "gameplay.notes": { columns: {}, rules: {} },
        },
      },
      "Device update 0002-notes.sql changes saved rows of gameplay.notes.",
    ],
    [
      "a new required column",
      withPlays({
        columns: {
          ...plays.columns,
          mode: { missing: "required", type: "text" },
        },
      }),
      "gameplay.plays.mode is new and required, and older backups lack it.",
    ],
    [
      "a new rule on a column older rows have",
      withPlays({ rules: { ...plays.rules, "UNIQUE (notes)": ["notes"] } }),
      "gameplay.plays has a new rule older rows may break: UNIQUE (notes).",
    ],
    [
      "a device update that moves saved rows",
      {
        newUpdates: [
          {
            name: "0002-move.sql",
            sql: "UPDATE gameplay.plays SET notes = 1;",
          },
        ],
      },
      "Device update 0002-move.sql changes saved rows of gameplay.plays.",
    ],
  ])("fails %s with no new backup format", (_, now, problem) => {
    expect(find(now)).toEqual([
      expect.stringContaining(`${problem} Raise backupFormat`),
    ]);
    expect(find({ ...now, backupFormat: 4 })).toEqual([]);
  });

  it("fails a backup format that goes back", () => {
    expect(find({ backupFormat: 2 })).toEqual([
      expect.stringContaining("went from 3 back to 2"),
    ]);
  });
});

describe("readChangedSavedTables", () => {
  const tables = ["gameplay.plays", "gameplay.play_tags"];

  it("finds the saved tables an update writes to, not longer names", () => {
    expect(
      readChangedSavedTables(
        `UPDATE
           gameplay.plays
         SET name = '';
         DELETE FROM gameplay.play_tags_old;`,
        tables,
      ),
    ).toEqual(["gameplay.plays"]);
  });

  it("leaves out comments and what a function it makes would do", () => {
    expect(
      readChangedSavedTables(
        `-- DELETE FROM gameplay.plays
         CREATE FUNCTION gameplay.clear () RETURNS void LANGUAGE sql AS $$
           DELETE FROM gameplay.plays;
         $$;
         ALTER TABLE gameplay.plays ADD COLUMN mode text;`,
        tables,
      ),
    ).toEqual([]);
  });

  it("reads a block the update runs itself", () => {
    expect(
      readChangedSavedTables(
        "DO $$ BEGIN DELETE FROM gameplay.play_tags; END $$;",
        tables,
      ),
    ).toEqual(["gameplay.play_tags"]);
  });
});

describe("readSavedData", () => {
  it("reads each column and rule of the tables a backup holds", async () => {
    const db = await PGlite.create();

    await db.exec(`
      CREATE SCHEMA gameplay;
      CREATE TABLE gameplay.plays (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
        name text NOT NULL CHECK (name <> ''),
        notes text,
        length integer GENERATED ALWAYS AS (char_length(name)) STORED);
      CREATE UNIQUE INDEX plays_one_name ON gameplay.plays (name) WHERE notes IS NULL;
      CREATE TABLE gameplay.other (id integer);
      CREATE TABLE public.settings (motion text);
    `);

    await expect(
      readSavedData(db, ["public.settings", "gameplay.plays"]),
    ).resolves.toEqual({
      "public.settings": {
        columns: { motion: { missing: "empty", type: "text" } },
        rules: {},
      },
      "gameplay.plays": {
        columns: {
          id: { missing: "default", type: "uuid" },
          name: { missing: "required", type: "text" },
          notes: { missing: "empty", type: "text" },
        },
        rules: {
          "CHECK ((name <> ''::text))": ["name"],
          "UNIQUE USING btree (id)": ["id"],
          "UNIQUE USING btree (name) WHERE (notes IS NULL)": ["name"],
        },
      },
    });
    await db.close();
  });
});

describe("findRecordProblems", () => {
  const release = {
    ids: { "reference.moves": { 1: "pound" } },
    schemaHash: "a",
  };

  it("passes when the last release holds what this one does", () => {
    expect(findRecordProblems({ recorded: release, release })).toEqual([]);
  });

  it("fails when an ID went live without being recorded", () => {
    expect(
      findRecordProblems({
        recorded: { ...release, ids: { "reference.moves": {} } },
        release,
      }),
    ).toEqual([expect.stringContaining("is behind (ids)")]);
  });

  it("fails when no release is recorded", () => {
    expect(findRecordProblems({ recorded: null, release })).toHaveLength(1);
  });
});
