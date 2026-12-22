# Local Test Accounts

Local resets create seven test accounts, each one there for one kind of check.
Every one logs in with the password `123456`. Local Supabase only: these files
must never reach a hosted project.

| Account                  | Label            | What it holds and what it is for                                                                                                                                                                                                                                                                                   |
| ------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `new@voydex.test`        | New trainer      | Nothing: no profile, no Plays, no backup. Log in asks for a trainer, Welcome shows, every screen is empty.                                                                                                                                                                                                         |
| `journey@voydex.test`    | One journey      | One Scarlet Play halfway through the story with everything recorded: a team of six, two in reserve, one retired, one replaced, each with four moves, a held item, its ball, a Tera Type and where it was met, plus rules, tags, History and a Plan it is halfway through. It downloads one game, so it opens fast. |
| `every@voydex.test`      | Every game       | A filled-in Play for each of the 22 version groups, from the first steps to 100%, every add-on, and a blank Play beside each one. Codex, Collection, the game download and the Region Hopper title.                                                                                                                |
| `plans@voydex.test`      | Plans            | Three Plays and six Plans covering every way a Plan's Pokémon can stand in a Play (see below), Plans no Play follows and a Play with no Plan.                                                                                                                                                                      |
| `specialist@voydex.test` | Water Specialist | Three Water-heavy Plays (Red, Gold, Sword): Statistics reads Water Specialist. Records the basics only.                                                                                                                                                                                                            |
| `trainer@voydex.test`    | Pokémon Trainer  | Two Kanto Plays (Red, FireRed) with mixed types: Statistics reads Pokémon Trainer. Records as little as the app allows.                                                                                                                                                                                            |
| `long@voydex.test`       | Long and full    | The longest text the app takes (names, Play and Plan names, tags, rules, notes), 26 Plays in every status, five archived, two at 100%, a roster of twelve, 151 favourites and every game in the library.                                                                                                           |

The accounts record different amounts, like different players do:

- **Everything**: One journey's Play, Long and full's longest Play and Every
  game's 100% Scarlet Play. Every Pokémon has a level, gender, nature,
  ability, held item, ball, four moves and where it was met (the place and
  level come from the game's own encounters).
- **The usual**: most Plays. Four moves, a ball and a level, a held item on
  some, where it was met on the first Pokémon only.
- **Little**: Pokémon Trainer has no trainer name, no time played, one Play
  with no start date, and Pokémon with no gender, nature, ability or ball,
  three or fewer moves, none at all, and one with no level. Water Specialist
  has one Play with no time played and two Pokémon with two moves and none.
  Every game has two Plays with no time played (FireRed, X) and five Pokémon
  recorded with less (FireRed, Black, Ultra Sun).

Favourite Pokémon: every account but New trainer has some, from one (Pokémon
Trainer) to 151 (Long and full), forms that are not the default included. The
Games library: a few games for One journey, Plans and Water Specialist, every
game for Every game and Long and full, none for Pokémon Trainer.

The Plans account's Plans:

- **Sword main team** (Active, followed by the Sword Play): done with the same
  build, done with another build (nature, item and a move), not evolved yet,
  evolved past it, another form, never caught. Four of the Play's Pokémon are
  outside it.
- **Platinum League team** (Archived, followed by the Platinum Play): done,
  another branch of the family, another build, retired, replaced, never caught.
- **Rain team idea**, **Backup team**, **Kanto idea** and **Old Kanto team**:
  Draft, Active and Archived Plans no Play follows, some with open slots.
- The **Red** Play follows no Plan.

Every Pokémon, form, move and held item comes from the game data: a Pokémon
the game doesn't have, or a move it doesn't learn there by its level, can't be
seeded. `database/supabase/tests/040_test_accounts.sql` checks each account
still holds what it is for.

The app keeps your data on the device and only reads an account's backups, so
`npm run db:fixtures` (run on its own after `npm run db:reset`) saves each
account's rows as its one backup. New trainer gets none. Signing in to an
account on a device then brings its Plays and Plans in. Run it again to start
the accounts over from the seeds.

Under the Log in card, local development only, a select logs straight in as
any account, and `/login?as=<account>` (such as `/login?as=plans`) logs in on
opening. A device already logged in goes on to the app, so to change account
log out first (the profile menu), then log in as the next one. Logging out
backs the account up, so changes made while testing stay in its backup until
`npm run db:fixtures` runs again. The list the select shows, which
`db:fixtures` also reads, is in `src/features/auth/dev-test-accounts.ts`. Keep
it, this README and `001_test_accounts.sql` in step.
