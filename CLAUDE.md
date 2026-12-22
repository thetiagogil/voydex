# Voydex

Voydex is a Pokémon companion app: Next.js 16 App Router, React 19, strict
TypeScript, Tailwind v4, shadcn-style primitives on Base UI, PGlite on the
device for user data, and Supabase for login and backups.
Modules are game lines: **Mainline** owns playthrough workflows (Plays, Team,
Progress, History, Plans, Settings) and its **Codex** (the Pokémon and Games
reference, a Mainline feature); the internal **reference** module owns the
Pokémon and game contracts every line consumes. The main
session owns every task from understanding to handoff.

## Read By Scope

Read only what the task needs, plus nearby code, generated types, tests and
configuration, always:

| Task                                   | Read                                                                                                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any implementation or review           | [Engineering Guide](./.claude/engineering-guide.md): workflow, delegation, placement, reads and writes, exact-game and component-consistency gates, file hygiene                        |
| Where things stand                     | [Project Status](./docs/project-status.md): checkpoint, next slice, `Next Chat Handoff`                                                                                                 |
| Where code goes                        | [Frontend Architecture](./docs/app/architecture.md): ownership, dependency direction, file roles                                                                                        |
| Product behavior                       | [Documentation Index](./docs/README.md): behavior, navigation, data ownership                                                                                                           |
| Any UI                                 | `voydex-components` skill (which component for which job), then the [Design System](./docs/app/design-system.md) and [Soft Clay Brief](./docs/design/soft-clay-brief.md) (how it looks) |
| Team Plan comparison or planning       | [Data Ownership](./docs/product/data-ownership.md), [Schema Contract](./docs/database/schema-contract.md)                                                                               |
| Database                               | [Database Architecture](./docs/database/architecture.md), [Security](./docs/database/security.md), [Reference Data](./docs/database/reference-data.md), the `database-engineer` agent   |
| Issues, labels, branches, commits, PRs | [Workflow](./docs/app/workflow.md)                                                                                                                                                      |
| Data, phone and workflow decisions     | ADRs [0008](./docs/decisions/0008-user-data-on-the-device.md), [0006](./docs/decisions/0006-installable-web-app-first.md), [0007](./docs/decisions/0007-development-workflow.md)        |

Implementation evidence overrides stale documentation. Update the canonical
document when correcting drift is within task scope.

## Workforce

Direct work is the default. Use zero specialists for ordinary work and at most
one for an ordinary complex task; more only when the user asks for parallel
work on independent scopes. One source writer at a time; the rest of the
delegation rules are in the
[Engineering Guide](./.claude/engineering-guide.md#delegation).

| Kind     | Name                    | Use it for                                                                                |
| -------- | ----------------------- | ----------------------------------------------------------------------------------------- |
| Subagent | `product-engineer`      | Delegated implementation of a bounded Mainline, Codex or `reference` slice                |
| Subagent | `ui-engineer`           | Building or migrating a screen or component to Soft Clay, with browser checks             |
| Subagent | `database-engineer`     | `database/` schema, seeds, pgTAP, generated artifacts and types, behind authority gates   |
| Subagent | `pokemon-domain-expert` | Read-only answers on exact-game mechanics, identity, availability and reference-data gaps |
| Subagent | `code-reviewer`         | Read-only, fresh-context defect review after non-trivial or high-risk changes             |
| Subagent | `verifier`              | Running long or noisy gates (`verify`, `db:verify`) and reporting results without fixing  |
| Skill    | `voydex-product`        | Product, architecture and Pokémon-domain judgment for meaningful work in the main session |
| Skill    | `voydex-components`     | Every shared component by job: check it before building UI, add new ones to it            |
| Skill    | `shadcn`                | Vendored shadcn/ui know-how; Soft Clay rules win where they disagree                      |

## Repository Boundaries

Canonical in [Frontend Architecture](./docs/app/architecture.md). In short:
thin `src/app` routes; product code in `src/modules`, global workflows in
`src/features`, adapters in `src/platform`, only domain-neutral primitives in
`src/shared` (never revive `src/lib` or root buckets). Modules depend only
toward `reference`, never laterally. User data lives on the device
([ADR 0008](./docs/decisions/0008-user-data-on-the-device.md)): every read and
save goes through `src/platform/local-db` from `client/` folders, never
Supabase, which is for login and backups only. The app is plain files
([ADR 0009](./docs/decisions/0009-app-as-plain-files.md)): no Server Actions,
Route Handlers, proxy or request-time server code. No Supabase clients or SQL
in UI components; Client Components never import server queries or readers.

## Database Boundaries

Canonical in [Database Architecture](./docs/database/architecture.md),
[Security](./docs/database/security.md) and [Setup](./docs/app/setup.md). In
short: author only `database/schema` and `database/seeds`; rebuild generated
wrappers and `src/shared/types/database.types.ts` through `db:*` scripts.
Private values stay in `.env.database`, never in `NEXT_PUBLIC_*`. A
multi-table or History write is one database function. Remote writes,
linked-project operations, production mutation and destructive local state
each need the user's explicit approval in this conversation.

## Engineering Gate

The [Engineering Guide](./.claude/engineering-guide.md) holds the full gates.
Always:

- Small, cohesive root-cause changes; no duplicated logic, dead code,
  needless abstraction or unrelated refactors. Moving a screen or component
  family onto the shared Soft Clay pieces and deleting its old parts is in
  scope across pages.
- Preserve strict types, errors, authorization, validation, accessibility,
  responsive behavior and the light theme. Game-dependent behavior goes
  through the exact-game capability contract.
- UI: find the job in `voydex-components` before building; screens never
  re-type a component's classes; `src/shared/components/ui` primitives are
  edited in place, never wrapped. Look rules live in the
  [Design System](./docs/app/design-system.md); `design:check` and
  `components:check` enforce them.
- Unit tests sit next to the file they test. Every bug fix adds a test that
  failed before the fix.

## Verification

Smallest credible checks while developing, then `git diff --check`; before
merging `npm run verify`, plus `npm run db:verify` (local stack via
`npm run db:start`) for database work, or `npm run verify:all` for both.
Browser tests, and when they run, are in
[Verification](./docs/app/verification.md#browser-tests). Meaningful UI work
also needs desktop and phone browser checks (`voydex-dev` in
`.claude/launch.json`, port 3000) with keyboard, focus and console checks.
Report exact commands and outcomes; never claim a check that was not run. A
hook in `.claude/settings.json` blocks a `git push` until `design:check`,
`components:check` and `typecheck` pass (`scripts/agents/pre-push-check.mjs`);
another stops a new component file once and prints the existing pieces that
match its name (`scripts/agents/new-component-check.mjs`).

## Durable Knowledge

- Stable conventions go here or in the Engineering Guide; role practice in
  its agent or skill; look rules in the Design System; volatile status only
  in [Project Status](./docs/project-status.md), whose `Next Chat Handoff` is
  the only handoff; product and database facts in their canonical docs.
- Commits, pull requests and releases follow
  [Workflow](./docs/app/workflow.md): short, plain, written as the owner, and
  never mention AI (no co-author, generated-by or session lines).
- Work is tracked as GitHub Issues with `type:` and `area:` labels; explain
  any GitHub, Vercel or Supabase feature in plain words when switching it on.
- Do not add more `CLAUDE.md` files unless a real scope-specific need appears.
