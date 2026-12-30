# Database Architecture

## Source Of Truth

Human-authored source lives in:

```txt
database/
  schema/
  seeds/
  supabase/
scripts/database/
```

- `database/schema` owns schemas, tables, functions, policies, grants, views,
  triggers, and table-owned indexes.
- `database/seeds` owns deterministic foundation, reference, tracking,
  gameplay-lookup, and planning-lookup data.
- `database/supabase` is the local CLI workspace. Its generated migration and
  seed entrypoints are load artifacts, not editing surfaces.
- `src/shared/types/database.types.ts` is generated from the local database and
  is the app-consumed type contract.

The local Supabase project ID is `voydex`. The nested workspace prevents the
CLI from treating the application root `.env.local` as database configuration.
Database wrappers explicitly load the separate repository-root `.env.database`
for authorized linked or remote tooling; routine local commands require no
private remote credentials.

The private file contains only `SUPABASE_DB_PASSWORD` and, when the CLI is not
already authenticated, optional `SUPABASE_ACCESS_TOKEN`. Browser configuration
uses only `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local`.

## Where The Database Runs

[ADR 0008](../decisions/0008-user-data-on-the-device.md) runs one schema in
three places:

| Place                     | What it holds                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------ |
| Local Supabase (dev only) | Everything: schema work, seeds, `db:verify`, pgTAP and building game data files      |
| The device (PGlite)       | Each user's own data, plus the game data files for the games they play               |
| Hosted Supabase           | Login (Auth) and `user_backups` with each user's private backup folder, nothing else |

- The device loads the tables, functions and views from `database/schema`.
  `auth.uid()` returns one fixed local user there, so functions that check
  the owner work unchanged.
- `reference` and `tracking` reach the device as files (see Game Data Files
  below), served by the app itself on Cloudflare, so the files always fit
  the schema of the app that serves them.
- `database/schema/07_backups` is hosted only: the account backups table,
  the private `backups` storage bucket, their size caps, the
  account deletion functions, the ids of deleted accounts and the keep-awake ping function. The device schema leaves it out
  (`stripHostedOnly` in `scripts/database/device-schema.mjs`).
- Your tables (`public` profiles, preferences and tags, `gameplay`,
  `planning` and the `mainline_` views) carry no row security, and the API
  roles get no access to them: hosted Supabase never serves them.
- The hosted project was made new on 2026-11-12 with only `07_backups` on
  it, so there is no old data to reset before launch. The Codex reads
  pre-built files (#256, below), so no page reads hosted game data.

### The Device Database

`src/platform/local-db` holds what the device runs (#245):

- `device-schema.sql` runs first on a new device: the `anon`,
  `authenticated` and `service_role` roles, a small `auth.users` and
  `auth.uid()`, and the `device` schema that records the installed schema's
  hash and the installed game data files. The built migration follows in the
  same transaction, without its `CREATE EXTENSION pgcrypto` (nothing uses
  it, and the device would download 1 MB for it).
  `scripts/database/device-schema.mjs` writes both, with their hash, to
  `public/local-db/` before every `dev` and `build`; a returning device only
  fetches the hash.
- `device-trims.sql` runs last and leaves out what only the server needs
  (#349): the whole database sits in memory while the app is open, so the
  device keeps one learnset lookup by form and version group instead of the
  server's seven learnset indexes (about 110 MB with every game's
  learnsets). The release build loads the schema without the trims, so the
  seeds still meet every uniqueness guard. `npm run db:device-size`
  installs every game and learnset the way the app does and prints the
  sizes: 40 MB empty, 68 MB with every game, 127 MB with every learnset,
  153 MB once a release update has run (measured 2026-11-23).
- `game-data.ts` installs game data files (below): `installGame` puts the
  base file and a game's file on the device once, with progress, and
  `installGameLearnsets` adds the game's learnsets after, for the background.
  A game already on the device downloads nothing. Files go in with triggers
  and foreign key checks off, one transaction per file.
- PGlite runs no background work, so the device never learns on its own how
  big its tables are, and without that Postgres reads the Play views the slow
  way (12 s to open the app with 44 Plays, about 1.5 s with it, #362).
  `table-stats.ts` runs `ANALYZE`: on the game data's tables once game data
  goes in, on yours once a backup or a file goes in, and on every table as
  the device opens when one was never looked at, or was empty then and has
  rows now. Everyday saves don't need it.
- The database runs in a worker (`local-db-worker.ts`) stored in IndexedDB as
  `/pglite/voydex-pg19`; one tab leads and the others send their queries to
  it. A worker that never says a word is replaced by a new one (after 10,
  then 20, then 30 seconds), and a database that can't start, or goes quiet
  for a minute, says so on screen with Try again (`worker-start.ts`), never a
  start screen that stays. Tabs get the device ready one at a time
  (`prepareDevice`, a browser lock), so a device update runs once.
- PGlite's file system bundle (`pglite.data`, 6 MB, which the host sends
  uncompressed) is read from a gzipped copy the build writes to
  `/local-db/engine/` (`scripts/database/pglite-bundle.mjs`, about 2 MB),
  named by its content so browsers keep it.
- **A PGlite with a newer Postgres can't open the files an older one left**,
  so the app brings the older one along (`pglite-postgres-18`, PGlite 0.5)
  and moves the data once, on the first visit after the update
  (`carry-device.ts`). The older library brings its database (`/pglite/voydex`)
  up to the app's schema and reads every table out as text, then the newer one
  takes it all in, in one transaction (`carry-data.ts`): your data, the game
  data and the device's own notes. Only the older library itself downloads (about
  6 MB, left out of the offline copy), so that visit needs the internet. The older
  database is kept until a later visit finds the new one complete. When the
  move fails, the older one stays as it was and the screen offers Try again
  and a backup file, then a fresh start once you have the file.
- **Updating PGlite:** Dependabot leaves it alone. `local-db-engine.test.ts`
  fails when the installed one no longer opens the files its database name
  stands for. Then the PGlite people have becomes the older one, the new one
  gets a database name of its own, and `e2e/app/older-device.spec.ts` checks the
  move in a browser. Remove an older PGlite only when nobody can still have its
  data.
- Saves answer before they reach IndexedDB (relaxed durability), so they feel
  instant; the worker writes them right after, through one queue
  (`durable-writes.ts`). `notifyLocalSave` redraws the screen at once, then
  waits for that write (`waitForWrites`, over a broadcast channel to the tab
  that leads) before counting the save on the page's root (`data-saves`).
  Leaving the page before it lands asks first in desktop and Android
  browsers; an iPhone can't be asked, and closing the tab that leads loses
  another tab's unwritten saves.
- **Each write keeps the database's files as they were at one moment**
  (`file-writes.ts`): it lists the files, reads the changed ones and hands
  them to IndexedDB with no wait in between, as one change that is kept whole
  or not at all. PGlite's own write waits for IndexedDB between listing and
  reading while the database works on, so a reload during a game download
  left files of two moments and the device never opened again. Writes nobody
  waits for are at least 100 ms apart (`spaceWrites`), because each one lists
  every file. `e2e/app/reload-while-downloading.spec.ts` reloads during the
  download in a browser that keeps its data on disk, the only kind that
  showed it.
- `/device-check` starts it with Sword / Shield and times start, install and
  saves, for the phone test.

### Game Data Files

`npm run game-data:build` builds them from the seeds without Docker
(`scripts/database/game-data/`, about 40 seconds). It loads the device schema
and the seeds (no development fixtures) into an in-memory PGlite, runs the
release checks, and writes to `public/game-data/` (ignored by Git):

| File                              | What it holds                                                                                      |
| --------------------------------- | -------------------------------------------------------------------------------------------------- |
| `base.<hash>.json.gz`             | Every row that belongs to no single game: Pokémon, moves, items, types, the game list and lookups  |
| `<slug>.<hash>.json.gz`           | One game's rows: a version group with its expansions, its Pokédex, availability, Story and battles |
| `<slug>-learnsets.<hash>.json.gz` | That game's learnsets, most of its rows, installed after the game                                  |
| `versions.json`                   | The version list: each file's name, hash, size and rows, the schema it fits and the ID changes     |

- Every row lands in exactly one file; a row that would land in two or in
  none fails the build.
- A file's name carries a hash of its content. Columns filled at insert time
  (`created_at`) are left out, so the same seeds always give the same files
  and a device downloads a file again only when its rows changed.
- `cf:deploy` builds the files first, so a deploy always ships files that
  fit its schema.
- The device checks a downloaded file against the hash in the version list,
  and refuses files built for another schema.

### Game Data Updates

A device keeps every game data file it has from one release. When the
version list names another hash for any of them (or no longer names one),
the device swaps all its game data for the new release in one transaction
(`replaceGameData` in `src/platform/local-db/game-data.ts`):

- It downloads the new release of every file it has, plus the file it was
  asked for, before it changes anything. A failed download leaves the device
  as it was.
- It empties every game data table (each table that isn't in `userTables`,
  and the rows Voydex ships in a table that also holds yours, its own
  Challenge rules) with triggers and foreign key checks off, and copies the
  new files in. Your rows stay. Tables only game data points at (the
  learnsets, most of it) are truncated; the ones your rows point at (games,
  Pokémon, moves) are deleted from and rewritten (`VACUUM FULL`) after the
  update commits, so the database stays the same size release after
  release instead of keeping the old rows.
- Your rows follow the release's ID changes the device hasn't had yet (see
  [ID Changes](#id-changes)), in the same transaction.
- It refuses the release, leaving the device as it was, when one of your
  rows would point at game data that isn't there or can't follow an ID
  change, and doesn't download that release again unless you pick Try again
  (the same files with a longer ID changes list count as a new release).
  The ID check stops a release that would do that before it merges.
- The background downloads a new release while you use the app
  (`next-game-data.ts`; it asks for the list on opening and at most every 30
  minutes after), and the next open puts it in before the screens, with
  nothing left to download (a bar on the start screen, shown only then). An
  open that finds it still downloading doesn't wait. If it can't go in, the
  screens keep the release the device has:
  a game already on the device opens as it is, and a new game's download
  tries the update again. A game download asks for the version list again
  first, so a tab opened before a deploy downloads the files the server has
  now. A background learnsets download never swaps releases, and a file
  never goes in after another tab moved the device to another release.

### ID Changes

`database/game-data/id-changes.json` is the ordered list of what became of
each game data ID a release removed or reused (`{ table, id, becomes,
reason }`; a two-column key joins with ":", as `"31:18"`), and of each
milestone that counts added to a game that already shipped (`{ table, id,
added: true, reason }`). Every release ships the whole list in
`versions.json`, and your rows follow it
(`src/platform/local-db/id-changes.ts`):

- **Becomes another ID** (renumbered or merged): every row of yours that
  pointed at it points at the new one, and rows of yours that point at
  those follow too (a Play's new game moves its Plan link). Columns the link
  carries come from the new row (a form's species). When a row already on
  the new ID is in the way (both milestones ticked), that one stays and this
  one clears its link (a History moment keeps its title) or goes, if it only
  marks progress.
- **Becomes nothing** (removed): a link that may be empty is cleared; a row
  that only marks progress goes (the tables in
  `src/platform/local-db/id-change-drops.json`: ticked milestones,
  decisions, collectibles, Pokédex marks, move slots, content scopes,
  chosen rules, favourites, rules in a set). A Play, Pokémon or History moment never goes.
- **Added** (a new milestone that counts): a Play already past it gets it
  ticked, with no notes and no History moment, so a finished Play stays
  complete. Past it means a later milestone that counts, of the same
  version group and for the Play's game, is ticked (Story's order: chapter,
  then the milestone's own order; a chapter played in any order beside the
  milestone's isn't later), and the tick takes the first one's time. A new
  last milestone of a chapter is also ticked when every one that counts
  before it in the chapter is, at the last one's time. A Play that hasn't
  got there sees it as its next milestone, and a Play without the DLC the
  milestone belongs to isn't touched. Added entries run after the moves
  listed with them, on the ID the moves after them leave, so a device or
  backup several releases behind ends up where an up-to-date one is.
- An ID change isn't your edit: change records move with their rows and
  keep their times, and an added tick has none, so an account backup never
  counts it as new.
- The device keeps the entries its rows followed in `device.id_changes`
  (`device-id-changes.ts`), and follows the rest during a game data update,
  or on opening when the release only added entries for files it doesn't
  have. A new device starts with every entry of the release it installs.
  Most devices have no rows on a changed ID, and then only the list is
  recorded.
- A backup (file format 4) carries how many entries its rows had. Restoring
  one, or merging the account's backup, brings it up to date first; one
  from newer game data waits until the device takes that release. Older
  backups had none, since the list was empty until this existed.

When a seed edit removes, merges or renumbers an ID that saved rows can
point at (a milestone, a move, a form), or adds a milestone that counts to a
game that shipped, add an entry at the end of the list in the same change.
An app from before added entries can't read a list that has one, and takes
no new release until it reloads. The release checks hold the list to what devices can
follow (see [Release Checks](#release-checks)).

### Background Downloads

`game-data-background.ts` downloads the games a device should have before
anyone waits for them; `watchBackgroundDownloads` (in `game-downloads.ts`)
starts it from the device gate.

- What: the missing learnsets of the games in use, then the games of your
  Plays (open ones first), Plans and archived Plays, each with its
  learnsets, then every other game, then every other game's learnsets.
  That covers a Play or Plan whose game isn't on the device (restored, or
  taken from the account, while offline), learnsets that didn't finish, and
  New Play, the Planner and the move pickers on a game never opened,
  offline. "In use"
  also counts a game a screen opened this visit (New Play, the Planner).
  On mobile data only the games in use download.
- Size: every game's file adds about 28 MB to the device database and every
  game's learnsets about 60 MB, since the device keeps one learnset index
  (see [The Device Database](#the-device-database)).
- Then the pictures the images site lists (about 41 MB, kept by the
  service worker's picture cache, not the database; see the app's
  Architecture, The Offline Copy). On mobile data or data saver only the
  games in use download, until Download now in the bar's status.
- When: 3 seconds after the app opens, 3 seconds after the last of a run of
  saves, and when the connection comes back. A run only asks for the version
  list when the device is missing something by the one it knows.
- How: one file at a time, each in its own transaction, so a run cut short
  keeps what it finished and the next run picks up the rest. Before each
  file it waits for any download someone is waiting for (New Play, the
  Planner) and for a quiet moment on the page, asks the browser for a low
  priority, and stops when the browser goes offline or data saver comes
  on. Learnsets and the other games go in without telling the screens one by
  one: the run says once that the data changed after the games in use, and
  once at its end. A file that fails (or
  takes over two minutes) is left out, with its game's learnsets, until the
  connection comes back or the app opens anew; a full device stops the
  background for the visit. It brings its own version list, so a release
  that came out during the visit still waits for its update.
- Learnsets a game download starts right after the game count as waited
  for too, so the background never fetches the same file beside them.
- The games a backup needs (Log in, Restore, Import) go in together
  (`ensureVersionGroupsData`): their files download at once and are put in
  with one transaction (`installGames`), and the device
  looks at its tables and tells the screens once, after the last. Their
  learnsets are left to the background, except on data saver, which has none.
- Only the games in use on mobile data or a 2G connection, where the
  browser says so (Chrome); Safari doesn't, so an iPhone on mobile data
  brings every game (about 1.7 MB).
- Never: offline, on data saver, in two tabs at once (tabs take turns with a
  Web Lock), or on a device from another release than the list's: the swap
  stays with the update on opening or a game download.

### Codex Files

`npm run codex:build` (`scripts/codex/build-codex-data.mts`, run with `tsx`,
about 35 seconds after `game-data:build`) installs every game data file into
an in-memory device database, exactly as a device would, runs the Codex's
`server/` readers (and the Team Planner's and a shared team's, `planner-files-build.ts` and
`shared-team-file-build.ts`) over it
and writes one gzipped JSON file per page to `public/codex-data/` (ignored by
Git). The Codex pages, every game picker and the Team Planner download their
file in the browser; no page reads a database for game data it only shows.

| File                              | What it holds                                                         |
| --------------------------------- | --------------------------------------------------------------------- |
| `pokemon/<species>.json.gz`       | A species' entry rows, every game's (the page builds and scopes them) |
| `pokemon.json.gz`                 | Pokémon browse                                                        |
| `pokemon-menu/<group>.json.gz`    | The species picker of a base version group, every Pokémon in it       |
| `games.json.gz`                   | Games browse rows (the page applies its filters)                      |
| `games/<group>.json.gz`           | A base version group's page rows, every game of it                    |
| `games/<group>/<pokedex>.json.gz` | One Pokédex of a base version group or its expansions                 |
| `version-groups.json.gz`          | Every game and version group, which Codex addresses resolve against   |
| `game-catalogue.json.gz`          | The game pickers' catalogue (New Play, Home, Collection)              |
| `planner.json.gz`                 | The games a Plan can be for, and the base group each address opens    |
| `planner/<group>.json.gz`         | The Team Planner's Pokémon of a base version group and its expansions |
| `shared-team.json.gz`             | The names, types and moves a team link's ids stand for, in every game |

- Image addresses depend on where the app runs, so a file keeps them as
  `voydex-asset:/…` paths and reading it fills in the app's own assets site
  (`src/platform/prebuilt-data`). Row timestamps are left out, so a file
  only changes when its data does.
- `cf:deploy` builds the game data files, then these, then the app.
  `npm run verify` and GitHub's quality checks build both before the app,
  because the app's build reads them: it makes one page per Pokémon, base
  game and Pokédex ahead of time, with its title and description, so
  search engines and links see a real page.
- A page draws itself in the browser from its file. An address that names
  no page or file shows the not-found page, and a game's or an
  expansion's old address moves on to its base group with a client-side
  redirect (no 404 or 308 status from the server).
- `npm run dev` warns when these files or the game data files are missing, or
  when the game data was built for an older schema
  (`scripts/codex/check-codex-data.mjs`): a device refuses that data, so a new
  one can't open and one in use keeps saying its game data is out of date.
- `architecture:check` keeps Codex pages and routes off any database client
  and keeps the Codex's `server/` readers out of the app: only the build
  runs them.

### Release Checks

`npm run game-data:check` runs them alone, on every pull request too
(GitHub's quality check). `npm run game-data:build` runs them before writing,
so `npm run verify` and the deploy do. They compare against the last release,
recorded in `database/game-data/last-release.json`: its IDs, device schema,
saved tables and backup format.

Every merge to `main` goes live, so every change to one of those is a
release. After such a change, run `npm run game-data:build -- --release` and
commit the file it updates. It records nothing while a check fails, and the
checks fail while the file is behind.

A branch is compared with the record on the `main` it left (GitHub: the `main`
it merges into), not with its own, so recording twice on a branch is fine and
a conflict in the file is solved by taking either side and recording again.

- **ID check:** every seeded ID that a user table points at (a foreign key
  from `public`, `gameplay` or `planning`) must stay and keep its slug, and
  the columns a link carries with it (a form's species). An ID
  that goes or is reused needs an entry in
  `database/game-data/id-changes.json` (`{ table, id, becomes, reason }`,
  where `becomes` is the new ID or `null`). The list ships in
  `versions.json` and only grows: an entry that shipped never changes or
  goes. Each entry must name an ID of a table user data points at, become
  an ID that exists (or one a later entry changes again), and a removal
  must only touch links that may be empty or tables in
  `id-change-drops.json`; so must a merge where a row already on the new
  ID could be in the way. An ID that user rows only carry through another
  table's link (a favourite's species, through its form) can't be followed,
  and neither can a new entry for an ID that kept its meaning (see
  [ID Changes](#id-changes)).
- **Added milestone check:** a milestone that counts (a Story milestone
  required for completion) that wasn't in the last release, in a game that
  had milestones then (recorded with the release), needs an `added` entry.
  Each added entry names one such milestone, once. A new game's milestones
  need none, and neither does a new ID a shipped milestone moved to.
- **Schema check:** a device schema that changed since the last release
  needs a new device update in `database/device-updates/` (a `.sql` file,
  run in name order), and a shipped device update is never removed.
- **Saved data check:** a device update changes only the device's own rows,
  so a change that older backups wouldn't fit needs a new `backupFormat` with
  an upgrade step that does the same to a file (`backup-file.ts`), and an ID
  changes entry for each new number. That is a saved table or column that
  goes or changes type, a column that may no longer be empty, a new required
  column, a new rule on a column older rows have, or a device update that
  writes to saved rows. A new table, and
  a new column that may stay empty or has a default, need none.
- **Backup samples:** files older versions of the app saved, in
  [`database/backup-samples/`](../../database/backup-samples/README.md), are
  opened and must bring back what they held. Every backup format has at least
  one, and `--release` saves the ones a new format needs.

## Schema Responsibilities

| Schema      | Responsibility                                                               | Client access               |
| ----------- | ---------------------------------------------------------------------------- | --------------------------- |
| `public`    | Profiles, preferences and tags (device); `user_backups` (hosted)             | Backups: owner only         |
| `reference` | Games, Pokémon identity/mechanics, availability, learnsets, and Pokedex data | Client read-only            |
| `tracking`  | Story, milestone, collectible, decision, and snapshot definitions            | Client read-only            |
| `gameplay`  | Plays, teams, progress, timeline, history, and rules                         | None (device only)          |
| `planning`  | Reusable plans and plan-to-play realization                                  | None (device only)          |
| `views`     | App-facing derived read models                                               | `reference_resolved_` only  |
| `private`   | Internal triggers and validation helpers                                     | Not exposed to client roles |

Schemas describe data responsibility, not frontend module structure. Tables
whose behavior is specific to the active product family use explicit
`mainline_` names.

## Source And Generated Boundaries

`npm run db:artifacts:build` concatenates ordered schema and seed sources into
the Supabase load entrypoints. `npm run db:artifacts:check` rejects stale tracked
artifacts. Never edit generated wrappers or database types by hand.

Schema and seed ordering comes from numeric folder/file prefixes. Active
secondary indexes live beside the owning table rather than in a separate index
tree.

## Changing The Database

The schema and seed sources are the database's source of truth: a fresh
database built from them alone must match every environment.

- **Before launch** (now): fix schema and data by editing the source files
  directly, then rebuild artifacts and reset. `database/supabase/migrations`
  holds only the generated baseline; the earlier patch migrations were folded
  into it on 2026-10-19. Do not add patch migrations; a change to `07_backups`
  is run on the hosted project by hand, with the owner's approval.
- **After launch**: every change to the hosted tables ships as a patch
  migration under `database/supabase/migrations` **and** the matching schema
  edit in the same change, so source and migrations never drift. A
  user-table change also ships as a device update that saves a copy first,
  restores it on failure, and is tested against an old backup. A game data ID
  never disappears or changes meaning silently: the change goes in the
  ordered ID changes list shipped with the game data, and the release check
  fails without it. The device, backup and ID parts of this hold already,
  since the live site has saved data (see [Release Checks](#release-checks)).

Every data fix adds a pgTAP check that failed before it (see
`database/supabase/tests/080_reference_data_regressions.sql`).

## Application Integration

- The device database is started and queried only through
  `src/platform/local-db`; every user-data read and save goes there once its
  screen has moved (see
  [Frontend Architecture](../app/architecture.md#where-data-lives)).
- Browser and server Supabase clients are created only under
  `src/platform/supabase`, for login and account backups.
- UI components do not issue raw schema queries.
- Public reads use `reference`, `tracking`, and safe `views` contracts.
- User-owned reads and saves run on the device, where the one local user
  owns every row; simple direct CRUD is acceptable where one table owns the
  change.
- Multi-table or history-producing mutations use the reviewed gameplay or
  planning functions listed in [Schema Contract](./schema-contract.md),
  one function per write; `local-db` calls stay thin adapters over them.

## Local Workflow

```bash
npm run db:start
npm run db:verify
npm run db:stop
```

`db:verify` rebuilds local artifacts, resets and seeds the local database, runs
offline audits, checks SQL formatting, runs Supabase database lint and pgTAP,
and verifies generated type parity. It never targets a linked project. SQL is
formatted with pgFormatter 5.11 (`brew install pgformatter` on a Mac, or point
`PG_FORMAT_BIN` at its `pg_format`); the GitHub check pins the same version.

Local resets also create the seven local test accounts documented in
`database/seeds/90_development/README.md`, each one there for one kind of
check: a new trainer with nothing saved, one journey with everything filled
in, every game, every Plan state, the two Statistics titles, and the longest
text and lists the app takes. Their game-valid teams, progress, History and
Plans cover the gameplay and planning surfaces without turning UI tests into
manual database setup. The app reads an account's data only from its backups,
so after each reset `npm run db:fixtures` saves every test account's rows as
its one account backup (New trainer gets none). Signing in to an account then
brings them to the device.

Day-to-day development points `.env.local` at the local stack. Reference images
(Pokémon, game covers, item sprites, move category icons, trainer portraits and gym badges) don't live in the database: they come from the
separate `voydex-assets` site set in `NEXT_PUBLIC_ASSETS_URL`. A new game needs
its cover added there as `games/covers/<game-slug>.webp`, and a new held item
or Poké Ball its sprite as `items/<item-slug>.webp`. An opponent's portrait is
`trainers/<sprite_slug>.webp`; `tracking.mainline_opponents.sprite_slug` is set
only where that file exists (the site caches a missing file's 404 for 30 days),
so add the file before seeding its slug, and deploy the assets before the app.
A gym badge's picture is `badges/<sprite_slug>.webp` from
`tracking.mainline_badges.sprite_slug`: one file per badge design, so a badge
that returns in a later game keeps its slug, and Galar's and Paldea's
type-named badges carry their region (`galar-grass-badge`). The Z-Crystal an
Alola trial hands out in place of a badge has its picture there too
(`normalium-z`), a wide drawing the app lets sit closer to the round's edge.
A missing picture never breaks a page (it shows a letter or the type icon), so
run `npm run assets:check` after adding a form, game, portrait or badge: it
compares the seeds with a `voydex-assets` checkout (`../voydex-assets`, or the
folder in `VOYDEX_ASSETS_DIR`) and lists every picture that isn't there. The
few that exist nowhere yet are listed with why in
`scripts/assets/check-asset-images.mjs`. It also holds the app's list of
cover sizes (`game-cover-sizes.json` in the reference module) to the stored
covers: a cover stands at its listed size before its art loads, so a new or
replaced cover needs its width and height there.

The local Auth fixture must never be loaded into a linked project. When hosted
development data is explicitly authorized, apply only gameplay seed files `002`
through `006` to the dedicated fixture owner inside an owner-scoped transaction, then
verify linked migration parity and hosted row counts.

Use `db:types:linked` only for an explicitly authorized remote comparison.
