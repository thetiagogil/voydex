import { expect, test } from "../support/test";

import { expectAccessible } from "../support/accessibility";
import {
  keepOlderDevice,
  makeOlderDevice,
  readDatabaseNames,
} from "../support/older-device";
import { uniquePlayName } from "../support/plays";

/*
 * A device whose data an older version of the database library saved (#393):
 * the newer one can't open those files, so the app brings the data over the
 * first time it opens, or says why it couldn't.
 */

const playName = uniquePlayName("From before");
let device: Buffer;

/* Its trainer came along, so nobody is asked who they are again. */
test.use({ trainerStep: "stop" });

test.beforeAll(async () => {
  device = await makeOlderDevice(playName);
});

test("a device from the version before opens with its Plays @phone", async ({
  page,
}) => {
  await keepOlderDevice(page, device);
  await page.goto("/app/plays");
  await expect(page.getByText(playName).first()).toBeVisible({
    timeout: 45_000,
  });

  /* Kept until a later visit finds the new one complete. */
  expect(await readDatabaseNames(page)).toContain("/pglite/voydex");

  await page.reload();
  await expect(page.getByText(playName).first()).toBeVisible();
  await expect
    .poll(() => readDatabaseNames(page))
    .not.toContain("/pglite/voydex");
});

test("data that couldn't come over can be saved, and tried again @phone", async ({
  page,
}) => {
  await keepOlderDevice(page, device);
  await page.route("**/local-db/schema.sql.gz", (route) =>
    route.fulfill({ status: 500 }),
  );
  await page.goto("/app/plays");
  await expect(
    page.getByRole("heading", { name: "Your Plays didn't move over" }),
  ).toBeVisible({ timeout: 45_000 });
  await expect(page.getByRole("button", { name: "Start fresh" })).toBeHidden();

  const download = page.waitForEvent("download");

  await page.getByRole("button", { name: "Save a backup file" }).click();
  expect((await download).suggestedFilename()).toMatch(
    /^voydex-backup-\d{4}-\d{2}-\d{2}\.json\.gz$/,
  );
  await expect(page.getByRole("status")).toContainText("Backup saved");
  await expect(page.getByRole("button", { name: "Start fresh" })).toBeVisible();
  await expectAccessible(page);

  await page.unroute("**/local-db/schema.sql.gz");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText(playName).first()).toBeVisible({
    timeout: 45_000,
  });
});

test("a device with no connection is asked for one, then opens", async ({
  page,
}) => {
  await keepOlderDevice(page, device);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "onLine", {
      configurable: true,
      value: false,
    }),
  );
  /* The older library isn't in the offline copy, so it can't load. */
  await page.route("**/local-db/engine/*.data.gz", (route) => route.abort());
  await page.goto("/app/plays");
  await expect(
    page.getByRole("heading", { name: "You're offline" }),
  ).toBeVisible({ timeout: 45_000 });

  await page.unroute("**/local-db/engine/*.data.gz");
  await page.evaluate(() =>
    Object.defineProperty(navigator, "onLine", { value: true }),
  );
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText(playName).first()).toBeVisible({
    timeout: 45_000,
  });
});

test("a database that can't open says so instead of loading for good", async ({
  page,
}) => {
  await keepOlderDevice(page, device, "voydex-pg19");
  await page.goto("/app/plays");
  await expect(
    page.getByRole("heading", { name: "Your Plays didn't open" }),
  ).toBeVisible({ timeout: 45_000 });
});
