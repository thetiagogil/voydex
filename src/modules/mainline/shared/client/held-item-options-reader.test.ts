import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import { createLocalQueryClient } from "@/platform/local-db/local-query-client";
import { createTestDevice } from "@/platform/local-db/local-db-test-support";

import { readHeldItemOptions } from "./build-option-readers";

describe("readHeldItemOptions", () => {
  let db: PGlite;

  beforeAll(async () => {
    db = await createTestDevice();
    await db.exec(`
      INSERT INTO reference.generations (id, name, slug, start_year, sort_order)
        VALUES (2, 'Generation II', 'gen-2', 1999, 2), (9, 'Generation IX', 'gen-9', 2022, 9);
      INSERT INTO reference.version_groups (id, generation_id, name, slug, description, sort_order)
        VALUES (3, 2, 'Gold / Silver', 'gs', 'Gold and Silver', 1), (23, 9, 'Scarlet / Violet', 'sv', 'Scarlet and Violet', 1);
      INSERT INTO reference.item_categories (id, slug, name, description, sort_order)
        VALUES (2, 'held_item', 'Held Items', 'What a Pokémon can hold', 2);
      INSERT INTO reference.items (id, slug, name, primary_category_id, introduced_generation_id, sort_order, effect_summary)
        VALUES (312, 'charcoal', 'Charcoal', 2, 2, 1, 'Raises Fire by 20%.'), (403, 'leftovers', 'Leftovers', 2, 2, 2, 'Restores HP.');
      INSERT INTO reference.item_category_memberships (item_id, category_id)
        VALUES (312, 2), (403, 2);
      INSERT INTO reference.item_availability (id, item_id, version_group_id)
        VALUES (1, 312, 3), (2, 403, 3), (3, 312, 23), (4, 403, 23);
      INSERT INTO reference.item_version_group_effects (item_id, version_group_id, effect_summary)
        VALUES (312, 3, 'Raises Fire by 10%.');
    `);
  });

  afterAll(() => db.close());

  const readEffects = async (versionGroupId: number) =>
    (
      await readHeldItemOptions(createLocalQueryClient(db), {
        gameIds: [],
        versionGroupIds: [versionGroupId],
      })
    ).map((item) => [item.name, item.effect]);

  it("says what an item does in the game asked for", async () => {
    await expect(readEffects(3)).resolves.toEqual([
      ["Charcoal", "Raises Fire by 10%."],
      ["Leftovers", "Restores HP."],
    ]);
  });

  it("uses the item's own words where the game has none", async () => {
    await expect(readEffects(23)).resolves.toEqual([
      ["Charcoal", "Raises Fire by 20%."],
      ["Leftovers", "Restores HP."],
    ]);
  });
});
