# Verification

Voydex uses layered checks so the smallest credible gate can be run while
diagnosing, with complete gates available before merging.

## Application Gate

```bash
npm run verify
```

The command runs documentation validation, the retired-design guard, the
component list check, the semicolon check, formatting, lint, type-checking, architecture boundaries, the game data files
with their release checks and the Codex's pre-built files (which run every
Codex reader against the seeds), Knip, Vitest, and the production build. `design:check` fails on any reference to the journal design
that Soft Clay replaced; see [Design System](./design-system.md). It also
fails when a screen sets a shared control's corner, height, padding, edge,
fill or text, draws a raw button or link as a control, or exports a look for
others to wear, with no allow list. The browser test
`e2e/app/same-job.spec.ts` measures the same controls, and cards, rows,
sheets, dialogs and tip cards, on a desktop and on phones 360 and 390 wide; run it before merging a UI change
(`npx playwright test e2e/app/same-job.spec.ts`).
`copy:check` fails on a semicolon in app text or in the text a seed gives
the app.
`components:check` fails when the `voydex-components` skill's list is out of
date with the catalogue it is written from (`npm run components:build` writes
it), when a shared component is missing from the list, when the list names one
that is gone, or when a component's file and its row are not in the same
family. It also fails on a copy in a screen folder: a part named like a job
(Sheet, Dialog, Card, Menu, Head) that is not built on that job's shared piece
or draws its own look, and two parts built the same way. The copies still to
merge are in `scripts/design/known-copies.mjs`, each under its issue.
The gallery's own browser test, `e2e/app/gallery.spec.ts`, runs on the dev
server only and skips itself on a build. `knip` fails
on a file, export, type or package nothing uses; its settings are in
`knip.json` (the vendored primitives under `src/shared/components/ui` and the
generated database types may keep unused exports, and the Supabase CLI and
`sharp` are reached outside imports).

GitHub's Quality check on a pull request runs only the quick part of this
gate (no game data, Codex files or build), so run the full `verify` on the Mac
before merging. The build runs on GitHub only when `main` deploys. Quality
also fails a pull request that adds a component file without a line for it
under "Added" in its Components section. After editing the description, run the
check again; no new commit is needed.

Individual commands remain available:

```bash
npm run docs:check
npm run design:check
npm run components:check
npm run copy:check
npm run format:check
npm run lint
npm run typecheck
npm run architecture:check
npm run game-data:build   # then: npm run codex:build
npm run knip
npm run test
npm run build
```

## Database Gate

Start local Supabase before running the executable database checks:

```bash
npm run db:start
npm run db:verify
```

`db:verify` performs a fresh reset/seed, offline source audits, SQL format check,
database lint, pgTAP, and generated-type parity. `npm run verify:all` runs
`db:verify` followed by the application gate.

The offline `db:audit` does not require Docker; `db:verify` runs it too. This
gate runs only on the Mac: a pull request that changes the database runs
`npm run db:verify` before merging.

## Browser Gate

Meaningful UI work also requires a real browser check at desktop and mobile
widths. Verify:

- Intended loading, empty, error, disabled, and long-content states.
- Keyboard flow, visible focus, labels, semantics, and non-color status cues.
- Responsive hierarchy, overflow, and the supported V1 light theme.
- Console errors, framework overlays, and failed network requests.

Representative public routes include `/`, `/app/codex/pokemon`, `/app/codex/games`, and
game-scoped Pokémon detail. Representative authenticated routes include
`/app/plays`, an owned Play Hub, and `/app/settings`.

For data to check against, log in as a local test account: the select under
the Log in card, or `/login?as=<account>` (such as `/login?as=journey`). There
are seven, each a different kind of player (an empty one, one that records
everything, one that records little, every game, every Plan state, the
longest text), listed in
[the test accounts README](../../database/seeds/90_development/README.md).
They are for people and agents alike. Pick the one that holds the state under
test before making data by hand.

If a tool cannot reach a host-local development server, report that as an
environment limitation rather than claiming visual verification.

## Browser Tests

```bash
npm run db:start
npm run test:e2e
npm run test:e2e:report   # opens the last run's report
```

Playwright drives Chrome through the app, and axe checks each page it visits
for accessibility problems. The tests live in `e2e/`, one folder per area
(Plays, Plans, Codex, auth, Mainline). They reuse a dev server already on port
3000 or start one; `E2E_PORT=3100` runs them beside it.

- Every test starts with an empty device (a fresh browser context has its own
  IndexedDB), so a test makes the Plays it needs through the app
  (`startPlay` in `e2e/support/plays.ts`); nothing reads seeded user data.
  Every test also starts signed out: a signed-in device backs up to its
  account, so tests sharing one would mix their data. A test that needs an
  account makes its own (`e2e-…@voydex.test`) straight on the local Supabase
  (`logInToNewAccount` in `e2e/support/auth.ts`, which refuses any other
  host), since the app has no Sign up; the local Supabase stack
  is only needed for those and for the game catalogue.
- Images come from a local stand-in (`e2e/support/asset-stub-server.mjs`,
  the same 1px picture for every path, except a game's cover, a blank
  picture of the size the app lists for it): when `NEXT_PUBLIC_ASSETS_URL` (from
  the environment or `.env.local`) is on this machine, the run starts it on
  that port, or reuses whatever already serves there.
- Tests tagged `@phone` also run at phone size (Pixel 7).
- Playwright's Chrome hides scrollbars, and a Mac floats them over the page,
  so a layout that only breaks where a scrollbar takes room (Windows, a Mac
  with a mouse) never shows. `e2e/app/scrollbars.spec.ts` opens Chrome with
  Windows-style scrollbars (`classicScrollbars` in `e2e/support/scrollbars.ts`)
  at desktop, tablet and phone widths: every page keeps the bar's room, nothing
  runs under it (`measurePageEdges`) and the strip it sits in is never red.
- Tests wait for what they depend on, never for a fixed time: `waitForAction`
  (`e2e/support/actions.ts`) for a save on the device (each save counts itself
  on the page's root, `data-saves`, once it is in IndexedDB) before reloading
  or reading its result, `forTheAnswer` for what that answer draws,
  and `waitUntil: "networkidle"` on a page whose first tap must be heard.
- `expectAccessible` (`e2e/support/accessibility.ts`) fails on any WCAG 2.2 AA
  axe finding except the rules listed there as known issues; remove a rule
  from that list once its findings are fixed.
- Local Supabase allows 30 new accounts and log-ins per five minutes, so several
  full runs in a row can hit its limit; wait a few minutes.
- Tests run with service workers blocked. Two need the built app, so under
  `next dev` they skip: the offline tests (`e2e/app/offline.spec.ts`), which
  allow the service worker, and the ready tabs (`e2e/app/ready-tabs.spec.ts`),
  since only the build prefetches pages. Run `npm run build`,
  `npm run start -- --port 3200`, then
  `E2E_PORT=3200 npx playwright test e2e/app/offline.spec.ts e2e/app/ready-tabs.spec.ts`.

The suite runs only on the Mac, and how much of it depends on the change:

| Change                                                                                                                   | Browser tests                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Docs or CI only                                                                                                          | None                                                                                            |
| One area (Plays, Plans, Codex, Home, Library, Settings...)                                                               | That area's folder or file, e.g. `npx playwright test e2e/plays` or `e2e/mainline/home.spec.ts` |
| Something every screen uses: app shell, navigation, local database, login and account backups, shared components, styles | The full `npm run test:e2e`                                                                     |
| Before a deploy batch or a release                                                                                       | The full `npm run test:e2e`                                                                     |

When unsure which area a change reaches, run the full suite.

## Current Automated Coverage

- Architecture checks enforce layer, module, client/server, and raw-database
  boundaries.
- Vitest covers focused domain, mapping, navigation, auth, and tooling
  behavior. Commands that save to the device run against a real PGlite
  device database (`createTestDevice` in
  `src/platform/local-db/local-db-test-support.ts`), so its triggers and
  functions answer as they do in the app. The design check's own rules are
  tested on made-up files (`scripts/design/check-design-leftovers.test.mjs`):
  a new rule adds a case that must fail and one that must pass.
- Playwright covers New Play, Team, Story, Pokédex, History and Play
  settings, the Team Planner and following a Plan, the Codex, log in
  and Statistics, with axe on each page. `e2e/app/every-page.spec.ts` opens
  every page at desktop and phone size, empty and with a Play, and checks
  one main heading, no error and no axe finding: a new page joins its list.
- Offline database audits validate authored schema and the full deterministic
  seed corpus.
- pgTAP covers structural security, reference access, that the API roles
  reach none of your device-only tables, owner-only account backups, and
  representative transactional mutations.

Exact current counts belong in [Project Status](../project-status.md).
