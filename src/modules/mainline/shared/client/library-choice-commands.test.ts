import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";

import {
  deleteChallengeRule,
  deleteRulePreset,
  deleteTag,
  findOrCreateChallengeRule,
  findOrCreateTag,
  renameChallengeRule,
  renameTag,
  saveRulePreset,
} from "@/modules/mainline/shared/client/library-choice-commands";
import { localUserId } from "@/platform/local-db/device-schema";
import { createLocalQueryClient } from "@/platform/local-db/local-query-client";
import {
  addTestGameData,
  createTestDevice,
} from "@/platform/local-db/local-db-test-support";

/* Voydex's own Nuzlocke rule, from `addTestGameData`. */
const nuzlockeId = "20000000-0000-4000-8000-000000000001";
const playId = "30000000-0000-4000-8000-000000000001";
const otherTrainerId = "00000000-0000-4000-8000-000000000002";

/*
 * The Library's tags, rules and presets on a real device database, so the
 * names, slugs and what the database refuses are the app's own.
 */
describe("Library choices on the device", () => {
  let db: PGlite;
  const userId = localUserId;
  const client = () => createLocalQueryClient(db);

  const count = async (sql: string, params: unknown[] = []) =>
    (await db.query<{ count: number }>(sql, params)).rows[0].count;

  /* One device for every test, its Library emptied before each. */
  beforeAll(async () => {
    db = await createTestDevice();
    await addTestGameData(db);
    await db.query(
      `INSERT INTO gameplay.mainline_plays (id, user_id, game_id, version_group_id, name)
       VALUES ($1, auth.uid(), 1, 1, 'Red run')`,
      [playId],
    );
  });

  beforeEach(async () => {
    await db.exec(`
      DELETE FROM gameplay.mainline_challenge_rule_sets;
      DELETE FROM gameplay.mainline_challenge_rules WHERE user_id IS NOT NULL;
      DELETE FROM public.tags;
      DELETE FROM auth.users WHERE id <> auth.uid();
    `);
  });

  afterAll(() => db.close());

  describe("tags", () => {
    it("makes a tag once and finds it again whatever its case", async () => {
      const made = await findOrCreateTag(client(), { name: "Shiny", userId });

      expect(made.created).toBe(true);
      await expect(
        findOrCreateTag(client(), { name: "SHINY", userId }),
      ).resolves.toEqual({ choice: made.choice, created: false });
    });

    it("keeps two names that read the same apart by their slug", async () => {
      await findOrCreateTag(client(), { name: "Mono-type", userId });
      await findOrCreateTag(client(), { name: "Mono type", userId });

      const { rows } = await db.query<{ slug: string }>(
        "SELECT slug FROM public.tags ORDER BY created_at, slug",
      );

      expect(rows).toHaveLength(2);
      expect(rows[0].slug).toBe("mono-type");
      expect(rows[1].slug).toMatch(/^mono-type-[0-9a-f]{4}$/);
    });

    it("refuses to rename a tag to another tag's name", async () => {
      await findOrCreateTag(client(), { name: "Shiny", userId });
      const { choice } = await findOrCreateTag(client(), {
        name: "Hard",
        userId,
      });

      await expect(
        renameTag(client(), { id: choice.id, name: "shiny", userId }),
      ).rejects.toThrow("You already have a tag called Shiny.");
      await expect(
        renameTag(client(), { id: choice.id, name: "Very hard", userId }),
      ).resolves.toEqual({ id: choice.id, name: "Very hard" });
    });

    it("takes a deleted tag off every Play, and says so when it was gone already", async () => {
      const { choice } = await findOrCreateTag(client(), {
        name: "Shiny",
        userId,
      });

      await db.query(
        `INSERT INTO gameplay.mainline_play_tags (play_id, tag_id, user_id)
         VALUES ($1, $2, auth.uid())`,
        [playId, choice.id],
      );
      await deleteTag(client(), { id: choice.id, userId });

      expect(
        await count("SELECT count(*)::int FROM gameplay.mainline_play_tags"),
      ).toBe(0);
      await expect(
        deleteTag(client(), { id: choice.id, userId }),
      ).rejects.toThrow("That's not in your Library anymore.");
    });
  });

  describe("rules", () => {
    it("finds Voydex's rule by name instead of making a copy", async () => {
      await expect(
        findOrCreateChallengeRule(client(), { name: "nuzlocke", userId }),
      ).resolves.toEqual({
        choice: { id: nuzlockeId, name: "Nuzlocke" },
        created: false,
      });
    });

    it("refuses a name Voydex's rules already have", async () => {
      const { choice } = await findOrCreateChallengeRule(client(), {
        name: "No items",
        userId,
      });

      await expect(
        renameChallengeRule(client(), {
          id: choice.id,
          name: "NUZLOCKE",
          userId,
        }),
      ).rejects.toThrow("You already have a rule called Nuzlocke.");
    });

    it("never renames or deletes Voydex's own rules", async () => {
      await expect(
        renameChallengeRule(client(), {
          id: nuzlockeId,
          name: "My Nuzlocke",
          userId,
        }),
      ).rejects.toThrow("Unable to rename that rule.");
      await expect(
        deleteChallengeRule(client(), { id: nuzlockeId, userId }),
      ).rejects.toThrow("That's not in your Library anymore.");
      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_challenge_rules WHERE id = $1",
          [nuzlockeId],
        ),
      ).toBe(1);
    });

    it("renames a rule with what it asks, and clears that when told", async () => {
      const { choice } = await findOrCreateChallengeRule(client(), {
        description: "No items in battle.",
        name: "No items",
        userId,
      });

      await renameChallengeRule(client(), {
        id: choice.id,
        name: "Itemless",
        userId,
      });
      expect(
        (
          await db.query<{ description: string | null }>(
            "SELECT description FROM gameplay.mainline_challenge_rules WHERE id = $1",
            [choice.id],
          )
        ).rows[0].description,
      ).toBe("No items in battle.");

      await renameChallengeRule(client(), {
        description: null,
        id: choice.id,
        name: "Itemless",
        userId,
      });
      expect(
        (
          await db.query<{ description: string | null }>(
            "SELECT description FROM gameplay.mainline_challenge_rules WHERE id = $1",
            [choice.id],
          )
        ).rows[0].description,
      ).toBeNull();
    });

    it("takes a deleted rule off every Play and every preset", async () => {
      const { choice } = await findOrCreateChallengeRule(client(), {
        name: "No items",
        userId,
      });

      await db.query(
        `INSERT INTO gameplay.mainline_play_challenge_rules (play_id, challenge_rule_id)
         VALUES ($1, $2)`,
        [playId, choice.id],
      );
      await saveRulePreset(client(), {
        description: null,
        name: "Hard mode",
        ruleIds: [choice.id, nuzlockeId],
        userId,
      });
      await deleteChallengeRule(client(), { id: choice.id, userId });

      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_play_challenge_rules",
        ),
      ).toBe(0);
      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_challenge_rule_set_rules",
        ),
      ).toBe(1);
    });
  });

  describe("presets", () => {
    it("saves a preset with its rules, then changes it in place", async () => {
      const { choice: rule } = await findOrCreateChallengeRule(client(), {
        name: "No items",
        userId,
      });
      const preset = await saveRulePreset(client(), {
        description: "For a second run.",
        name: "Hard mode",
        ruleIds: [nuzlockeId, rule.id],
        userId,
      });

      await saveRulePreset(client(), {
        description: null,
        id: preset.id,
        name: "Harder mode",
        ruleIds: [rule.id],
        userId,
      });

      expect(
        (
          await db.query<{ name: string; rules: string[] }>(
            `SELECT sets.name, array_agg(links.challenge_rule_id::text) AS rules
             FROM gameplay.mainline_challenge_rule_sets sets
             JOIN gameplay.mainline_challenge_rule_set_rules links
               ON links.rule_set_id = sets.id
             GROUP BY sets.name`,
          )
        ).rows,
      ).toEqual([{ name: "Harder mode", rules: [rule.id] }]);
    });

    it("refuses a second preset with the same name", async () => {
      await saveRulePreset(client(), {
        description: null,
        name: "Hard mode",
        ruleIds: [nuzlockeId],
        userId,
      });

      await expect(
        saveRulePreset(client(), {
          description: null,
          name: "hard MODE",
          ruleIds: [nuzlockeId],
          userId,
        }),
      ).rejects.toThrow("You already have a preset called Hard mode.");
    });

    it("refuses a rule that belongs to another trainer", async () => {
      await db.query("INSERT INTO auth.users (id) VALUES ($1)", [
        otherTrainerId,
      ]);
      await db.query(
        `INSERT INTO gameplay.mainline_challenge_rules (id, user_id, rule_type_id, slug, name)
         VALUES ('20000000-0000-4000-8000-000000000009', $1, 5, 'theirs', 'Theirs')`,
        [otherTrainerId],
      );

      await expect(
        saveRulePreset(client(), {
          description: null,
          name: "Borrowed",
          ruleIds: ["20000000-0000-4000-8000-000000000009"],
          userId,
        }),
      ).rejects.toThrow("Unable to save that preset.");
      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_challenge_rule_sets",
        ),
      ).toBe(0);
    });

    it("deletes a preset and keeps its rules", async () => {
      const { choice: rule } = await findOrCreateChallengeRule(client(), {
        name: "No items",
        userId,
      });
      const preset = await saveRulePreset(client(), {
        description: null,
        name: "Hard mode",
        ruleIds: [rule.id],
        userId,
      });

      await deleteRulePreset(client(), { id: preset.id, userId });

      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_challenge_rule_sets",
        ),
      ).toBe(0);
      expect(
        await count(
          "SELECT count(*)::int FROM gameplay.mainline_challenge_rules WHERE id = $1",
          [rule.id],
        ),
      ).toBe(1);
    });
  });
});
