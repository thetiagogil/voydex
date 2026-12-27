import { PGlite } from "@electric-sql/pglite";
import { PGlite as OlderPGlite } from "pglite-postgres-18";
import { describe, expect, it } from "vitest";

/*
 * Postgres stamps its files with this number and opens no others. The app's
 * database name (`start-local-db.ts`) stands for one of them.
 */
const readFilesVersion = async (
  db: Pick<PGlite, "query"> | Pick<OlderPGlite, "query">,
) => {
  const { rows } = await db.query<{ version: number }>(
    "SELECT catalog_version_no AS version FROM pg_control_system()",
  );

  return rows[0]?.version;
};

/*
 * When one of these fails, the installed PGlite can't open what is on
 * people's devices: they would lose sight of their Plays. Keep the PGlite
 * they have now as the older one (`older-local-db.ts`), give the new one a
 * database name of its own, then change the number here.
 */
describe("the device database's PGlite", () => {
  it("opens the files of the database it is named for (idb://voydex-pg19)", async () => {
    const db = await PGlite.create();

    await expect(readFilesVersion(db)).resolves.toBe(202610061);
    await db.close();
  });

  it("has the older one beside it for the files before (idb://voydex)", async () => {
    const db = await OlderPGlite.create();

    await expect(readFilesVersion(db)).resolves.toBe(202506291);
    await db.close();
  });
});
