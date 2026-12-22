import { randomUUID } from "node:crypto";

/*
 * The test accounts the local development seed creates
 * (database/seeds/90_development, listed in
 * src/features/auth/dev-test-accounts.ts). Tests only read their data.
 */
export const seededAccounts = {
  every: "every@voydex.test",
  journey: "journey@voydex.test",
  long: "long@voydex.test",
  new: "new@voydex.test",
  plans: "plans@voydex.test",
  specialist: "specialist@voydex.test",
  trainer: "trainer@voydex.test",
} as const;

/* Every seeded account and every throwaway account shares it. */
export const testPassword = "123456";

/*
 * A new account for each run, so tests that write never touch the seeded
 * data. `logInToNewAccount` makes it on the local Supabase, which needs no
 * email confirmation.
 */
export const newTestEmail = (label: string) =>
  `e2e-${label}-${randomUUID().slice(0, 8)}@voydex.test`;

/*
 * A device that has never opened Voydex, signed out and with no data: where
 * every test starts unless it says otherwise.
 */
export const newDevice = { cookies: [], origins: [] };
