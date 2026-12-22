import type { DevTestAccount } from "@/features/auth/dev-test-account";
import { isLocalDevelopment } from "@/platform/env/local-development";

/* Every local test account shares it (database/seeds/90_development). */
const testPassword = "123456";

const testAccount = (
  key: string,
  label: string,
  description: string,
  startsEmpty?: boolean,
): DevTestAccount => ({
  description,
  email: `${key}@voydex.test`,
  key,
  label,
  password: testPassword,
  ...(startsEmpty ? { startsEmpty } : {}),
});

/*
 * The accounts the local development seed creates, each one there for one
 * kind of check, as Log in's select lists them. `npm run db:fixtures` reads
 * it too. Keep it in step with `database/seeds/90_development/README.md`.
 */
export const devTestAccounts: DevTestAccount[] = [
  testAccount(
    "new",
    "New trainer",
    "Nothing saved: the trainer step, Welcome and every empty screen.",
    true,
  ),
  testAccount(
    "journey",
    "One journey",
    "One Scarlet Play halfway through the story with everything recorded. Opens fast.",
  ),
  testAccount(
    "every",
    "Every game",
    "A Play for every game, from the first steps to 100%, and blank ones. Reads Region Hopper.",
  ),
  testAccount(
    "plans",
    "Plans",
    "Every way a Plan's Pokémon can stand in a Play, Plans no Play follows and a Play with no Plan.",
  ),
  testAccount(
    "specialist",
    "Water Specialist",
    "Three Water-heavy Plays with the basics recorded. Statistics reads Water Specialist.",
  ),
  testAccount(
    "trainer",
    "Pokémon Trainer",
    "Two Kanto Plays with little recorded: no time played, Pokémon with few or no moves.",
  ),
  testAccount(
    "long",
    "Long and full",
    "The longest names and notes, every Play status, archived Plays, two 100% runs and long lists.",
  ),
];

/*
 * The select's accounts, or null outside local development. The literal
 * `NODE_ENV` check comes first so a production build drops the list.
 */
export const readDevTestAccounts = (): DevTestAccount[] | null => {
  if (process.env.NODE_ENV !== "development") return null;

  return isLocalDevelopment() ? devTestAccounts : null;
};
