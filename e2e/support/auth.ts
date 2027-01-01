import { expect, type Browser, type Page } from "@playwright/test";

import { newDevice, testPassword } from "./accounts";
import { forTheAnswer } from "./actions";
import { passTourOffer, passTrainerStep } from "./test";

/* The account's side of Supabase (data and files), not the app or login. */
export const accountRequests = /127\.0\.0\.1:54621\/(rest|storage)\//;

/* Another device: a browser of its own that has never opened Voydex. */
export const newDeviceFor = async (browser: Browser) => {
  const context = await browser.newContext({ storageState: newDevice });
  const page = await context.newPage();

  await passTrainerStep(page);
  await passTourOffer(page);

  return { context, page };
};

/* An hour later: the login this browser keeps is due to be renewed. */
export const ageLogin = async (page: Page) => {
  const aged = await page.evaluate(() => {
    const key = Object.keys(localStorage).find((name) =>
      /^sb-.+-auth-token$/.test(name),
    );

    if (!key) return false;

    const login = JSON.parse(localStorage.getItem(key) ?? "{}");

    login.expires_at = Math.floor(Date.now() / 1000) - 60;
    localStorage.setItem(key, JSON.stringify(login));

    return true;
  });

  expect(aged).toBe(true);
};

const localHosts = new Set(["127.0.0.1", "localhost"]);

/*
 * Asks the local Supabase directly. Only ever on this machine: a test must
 * never make accounts on the hosted project.
 */
const askLocalSupabase = async (
  path: string,
  init: { body: BodyInit; headers?: Record<string, string> },
) => {
  const url = URL.parse(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key || !localHosts.has(url.hostname)) {
    throw new Error(
      "Test accounts are only made on the local Supabase (see .env.local).",
    );
  }

  const response = await fetch(new URL(path, url), {
    ...init,
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...init.headers,
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`${path} answered ${response.status}`);
  }

  return response.json();
};

/* Makes an account straight on the local Supabase, since Voydex has no Sign up. */
export const createAccount = async (email: string) => {
  await askLocalSupabase("/auth/v1/signup", {
    body: JSON.stringify({ email, password: testPassword }),
  });
};

/*
 * A new account whose one backup is this file, saved by an older Voydex
 * (`database/backup-samples`).
 */
export const createAccountWithBackup = async (
  email: string,
  { bytes, format }: { bytes: Buffer; format: number },
) => {
  await createAccount(email);

  const login = await askLocalSupabase("/auth/v1/token?grant_type=password", {
    body: JSON.stringify({ email, password: testPassword }),
  });
  const headers = { Authorization: `Bearer ${login.access_token}` };
  const objectPath = `${login.user.id}/${Date.now()}-${crypto.randomUUID()}.json.gz`;

  await askLocalSupabase(`/storage/v1/object/backups/${objectPath}`, {
    body: new Uint8Array(bytes),
    headers: { ...headers, "Content-Type": "application/gzip" },
  });
  await askLocalSupabase("/rest/v1/rpc/add_user_backup", {
    body: JSON.stringify({
      p_byte_size: bytes.byteLength,
      p_format: format,
      p_object_path: objectPath,
      p_saved_at: "2026-12-20T10:00:00.000Z",
    }),
    headers,
  });
};

export const logIn = async (
  page: Page,
  email: string,
  password = testPassword,
) => {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Email" }).fill(email);
  await page.getByRole("textbox", { name: "Password" }).fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
};

/*
 * A new account has no trainer yet: the trainer step gives it one, and
 * that change backs up a few seconds later. Wait for it, so the test's
 * next page load never cuts that first backup short (the device would
 * then take its own backup for another device's). Ends on Settings.
 */
export const waitForFirstBackup = async (page: Page) => {
  /* Your data, a page of its own on a phone. */
  await page.goto("/app/settings?section=data");
  await expect(
    page
      .getByRole("region", { name: "Your data" })
      .getByText(/Backed up today/),
  ).toBeVisible({ timeout: 30_000 });
};

/*
 * Backs up now, and waits until everything on this device is in the account,
 * so the next page load can't cut the upload short. A button whose action is
 * running stays enabled and says `aria-busy`, so `toBeEnabled` waits for
 * nothing. A press while the app's own backup runs is ignored, and then
 * that backup is the one waited for: it began after this page opened, so it
 * holds the test's last change too.
 */
export const backUpNow = async (page: Page) => {
  await page.goto("/app/settings?section=data", { waitUntil: "networkidle" });

  const yourData = page.getByRole("region", { name: "Your data" });
  const button = yourData.getByRole("button", { name: "Back up now" });

  await button.click();
  await expect(button).not.toHaveAttribute("aria-busy", "true", forTheAnswer);
  /* Finished, not failed: a backup that didn't go up says so here instead. */
  await expect(yourData.getByText(/Backed up today/)).toBeVisible();
};

/* A new account of the test's own, logged in; it lands in the app, on Home. */
export const logInToNewAccount = async (page: Page, email: string) => {
  await createAccount(email);
  await logIn(page, email);
  /*
   * Logging in can take a while under load: the account opens behind its
   * loading screen ("Bringing your account to this device"), which the app
   * itself gives up to a minute. Wait for the page as long as the test may.
   */
  await page.waitForURL("**/app");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible(
    forTheAnswer,
  );

  await waitForFirstBackup(page);
  await page.goto("/app");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
};
