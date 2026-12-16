import { describe, expect, it } from "vitest";

import { createAuditContext } from "./context.mjs";
import {
  addDuplicateErrors,
  assertContiguousSortOrder,
  compareRowsByColumns,
  hasMutationOutsideInserts,
  parseInserts,
  sourceVerifiedRowsetFingerprint,
  splitTupleValues,
  splitTuples,
} from "./core.mjs";

const seedPath = "database/seeds/02_reference/fixture.sql";

describe("seed audit SQL parsing", () => {
  it("parses commas, escaped apostrophes, nulls, booleans, and integers", () => {
    const context = createAuditContext();

    expect(
      splitTupleValues(
        context,
        "1, 'Farfetch''d, Kanto', NULL, TRUE, false, -7",
      ),
    ).toEqual([1, "Farfetch'd, Kanto", null, true, false, -7]);
    expect(context.errors).toEqual([]);
  });

  it("splits multiple tuples without treating quoted commas as separators", () => {
    const context = createAuditContext();

    expect(splitTuples(context, "(1, 'A'), (2, 'B, C')")).toEqual([
      [1, "A"],
      [2, "B, C"],
    ]);
    expect(context.errors).toEqual([]);
  });

  it("maps insert columns to parsed row values", () => {
    const context = createAuditContext();
    const rows = parseInserts(
      context,
      "INSERT INTO reference.types (id, slug, name) VALUES (1, 'normal', 'Normal'), (2, 'fire', 'Fire');",
      seedPath,
    );

    expect(rows).toEqual([
      {
        filePath: seedPath,
        table: "reference.types",
        row: { id: 1, slug: "normal", name: "Normal" },
      },
      {
        filePath: seedPath,
        table: "reference.types",
        row: { id: 2, slug: "fire", name: "Fire" },
      },
    ]);
    expect(context.errors).toEqual([]);
  });

  it("reads decimal values as numbers", () => {
    const context = createAuditContext();

    expect(splitTupleValues(context, "1, 5.1, -0.5, NULL")).toEqual([
      1,
      5.1,
      -0.5,
      null,
    ]);
    expect(context.errors).toEqual([]);
  });

  it("records malformed and unsupported input as diagnostics", () => {
    const context = createAuditContext();

    splitTupleValues(context, "1, ARRAY[1, 2]");
    splitTuples(context, "(1, 'unterminated)");

    expect(context.errors).toEqual([
      "Unsupported SQL value token: ARRAY[1",
      "Unsupported SQL value token: 2]",
      "Unbalanced tuple or string while parsing seed VALUES block.",
    ]);
  });
});

describe("seed audit reusable rules", () => {
  it("produces a stable rowset fingerprint independent of source order", () => {
    const rows = [
      { row: { id: 2, slug: "fire" } },
      { row: { id: 1, slug: "normal" } },
    ];
    const reversed = rows.toReversed();
    const compareRows = compareRowsByColumns(["id"]);

    expect(
      sourceVerifiedRowsetFingerprint(rows, ["id", "slug"], compareRows),
    ).toBe(
      sourceVerifiedRowsetFingerprint(reversed, ["id", "slug"], compareRows),
    );
  });

  it("reports duplicate values and non-contiguous sort order", () => {
    const context = createAuditContext();
    const rows = [
      { filePath: seedPath, row: { id: 1, sort_order: 1 } },
      { filePath: seedPath, row: { id: 1, sort_order: 3 } },
    ];

    addDuplicateErrors(context, "reference.fixture", rows, "id");
    assertContiguousSortOrder(context, "reference.fixture", rows);

    expect(context.errors).toHaveLength(2);
    expect(context.errors[0]).toContain("duplicate id 1");
    expect(context.errors[1]).toContain("sort_order must be contiguous from 1");
  });
});

describe("seed audit mutations", () => {
  const referenceSeed = "database/seeds/02_reference/001_types.sql";
  const developmentSeed =
    "database/seeds/90_development/008_fixture_profiles.sql";

  it("refuses schema changes and mutations in a seed", () => {
    for (const sql of [
      "CREATE TABLE reference.extra (id integer);",
      "DELETE FROM reference.types;",
      "UPDATE reference.types SET name = 'Bird';",
    ]) {
      expect(hasMutationOutsideInserts(sql, referenceSeed)).toBe(true);
    }
    expect(
      hasMutationOutsideInserts(
        "INSERT INTO reference.types (id, slug) VALUES (1, 'normal');",
        referenceSeed,
      ),
    ).toBe(false);
  });

  it("lets a development fixture fill in the profile signing up made", () => {
    const fixtureProfiles = [
      "WITH fixture_profiles (email, display_name) AS (",
      "  VALUES ('fixture@voydex.test', 'Voydex Fixture')",
      ")",
      "UPDATE public.profiles AS profile",
      "SET display_name = fixture_profiles.display_name",
      "FROM fixture_profiles;",
    ].join("\n");

    expect(hasMutationOutsideInserts(fixtureProfiles, developmentSeed)).toBe(
      false,
    );
    expect(hasMutationOutsideInserts(fixtureProfiles, referenceSeed)).toBe(
      true,
    );
    expect(
      hasMutationOutsideInserts(
        "UPDATE gameplay.mainline_plays SET name = 'Run';",
        developmentSeed,
      ),
    ).toBe(true);
  });
});
