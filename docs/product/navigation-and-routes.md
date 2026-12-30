# Navigation And Routes

This document defines the product navigation and route contract. Current route
availability belongs in [Project Status](../project-status.md); `src/app` and
route configuration remain implementation evidence.

## Navigation Model

Voydex has one game line today: Mainline, the playthrough workspace, with
its Codex (the Pokémon and Games reference) as one of its features. Account
and global settings stay outside it. The
app shell (`src/features/app-shell`) draws v3's bars; there is no module
switcher.

### The App Frame

The app opens for everyone: your data lives on this device
([ADR 0008](../decisions/0008-user-data-on-the-device.md)), and signing in is
only for backups. Mainline, Settings, You and the Codex take this frame.

- **Top bar (tablets and computers, from 768px):** the "V" tile and the
  name on the left (the tile alone below 1024px, so the sections fit) lead
  out to the front page (`/`), leaving the app as Leave the app does but
  without the stop on Log in; Home in the
  row is the way to Mainline Home (`/app`). The
  sections sit centred as one row: Home,
  Plays, Planner, Statistics, Collection and the Codex, and your
  account icon sits on the right. Home, Plays and Statistics are
  links. Planner, Collection and the Codex (a name, no
  icon) each open a menu of their pages, as a Play's Team and Progress
  tabs open theirs, so every page is one step away: the Planner's Plans
  (`/app/plans`) and Simulator (`/app/simulator`); the Collection's
  Pokémon, Favourites and Games
  (`/app/collection`, `?view=favourites`, `?view=games`); the Codex's
  Pokémon and Games. New Plan on Plans opens the Team Planner
  (`/app/planner`), whose back arrow on phones leads to Plans. A name is
  bold while you are on any of its pages,
  and its menu marks the page you are on. The menu is the only way
  between those pages from 768px: the Collection's views switch and the
  Simulator's button on Plans' red bar show
  only on phones, where there is no top bar.
- **Search:** one search finds anything you can open: a Pokémon (by name,
  number or a form's name), a game, a Pokédex, and your own Plays and
  Plans, which are also found by their game and a Play by its rules, tags
  and trainer. On the top bar it is the Search button before your account
  icon (the word and its key from 1280px, the magnifier alone below); on a
  phone it is the magnifier at the end of the red bar, before the page's
  own tools. ⌘K, or Ctrl+K off a Mac, opens it from any page. Results are
  grouped, yours first (Your Plays, Your Plans, Pokémon, Games,
  Pokédexes), four of a kind with a quiet All that shows the rest in
  place. The letters you typed are blue in each name, and a result found
  by something outside its name says why on its grey line ("Rule:
  Nuzlocke", "Form: Alolan Vulpix"). A misspelt name shows the closest
  ones. With nothing typed it lists what you last opened from it, kept on
  this device. Inside a Play a Pokémon opens on that Play's game. It works
  offline: the names come with the app's files, your Plays and Plans from
  this device. Archived Plays and Plans are not found. A list page's own
  search and filters open with `/` instead (not while you type, and
  Settings can switch that key off).
- **Account menu:** Library (`/app/library`, your rules and tags),
  Settings (`/app/settings`) and one way out, the same row in the same
  place: Leave the app on a device used without an account, Log out once
  you've logged in. There is no Log in row, since both end on Log in. Log
  out asks first, wherever it is tapped: your Plays stay in your account
  and leave this device (see [Data Ownership](./data-ownership.md)). Leave
  the app goes at once and changes nothing on the device. Either way Log
  in opens, and the device has left the app, so Back home shows the front
  page and Continue without an account goes back in.
- **Title bar (phones, below 768px):** the red bar names the page and
  stays at the top: a back arrow on a page reached from another (a Codex
  entry or game back to its list, a Plan back to Plans, Statistics,
  Collection, Library and Settings back to You), the page's name, and the
  V with the name on Home, which leads out to the front page. Inside a
  Play the bar is the Play's: back to Plays, its cover and name (which
  opens the Play's head with its facts and quick edits), the search's
  magnifier, the Codex's book, which opens the Codex on the Play's game,
  and a gear for Play settings.
- **Bottom bar (phones, below 768px):** Plays, Planner, Codex and You on a
  fixed bar along the bottom edge. Plays stays current on `/app`, which is
  still where the app opens: on a phone `/app` and `/app/plays` are the one
  Plays tab (the Play you're on, then the rest), and Home's trainer profile
  is on You. Codex opens the same Pokémon and
  Games menu upward. You opens `/app/you` (the trainer card with your
  title and figures, Statistics, Collection, Library, Settings, offline
  data, your activity, games and favourites, then the way out: Leave the
  app, or Log out once you've logged in), carries the offline mark while games
  download or the device is offline, and stays current on You, Settings,
  Library, Statistics and Collection. Inside a Play the bar is the Play's:
  Overview, Team, the red + (Record the next objective, Add a Pokémon,
  Mark caught or seen, Add a note), Progress and History; Team and
  Progress switch their views at the top of the page. The bar is 56px
  over the home strip and shows icons only (each keeps its name for a
  screen reader); the current one sits in a soft pill. Toasts sit above the bar.
- Mainline's views come from `src/config/modules.ts`; nothing appears as a
  speculative `Coming soon` entry.

### The Site Frame

The website is one page, the front page (`/`), with Privacy, Terms and the
log-in pages beside it. Everything else is the app.

- **The front page:** built as every page of the app is, a bar on a band
  with the page under it, and outside the app the band is the action red
  (the door is red, the app is quiet). The band holds what Voydex is as
  its title ("A Pokédex for your playthroughs."), one paragraph and one
  white button beside an example Play, drawn as
  one of Voydex's own cards (cover, status, progress, team, badges), over
  the shelf of every game's cover, as wide as the page. From 1024px the
  whole page grows with the window, up to twice its size, so a big screen
  shows what a laptop does, only larger, and the title and the example Play
  shrink a little to fit a short window (#723). From 640px the example
  Play changes game every five seconds, one game of each generation, and the
  shelf glides along with that game's cover lit. After one round it rests on
  Red. A pointer on either holds
  it. The shelf scrolls sideways, by swipe or with its arrows, and any of its
  covers shows an example Play of that game. Picking, scrolling or tabbing
  to a cover ends the changes, and with reduced motion there are none. A
  phone hides the shelf and keeps the Red run. Its
  button reads Start a Play and opens the app (`/app`), whose empty Home
  offers Start a Play. Under the band: How it works
  (`/#how-it-works`): three numbered steps, with one Play followed through
  them and its partner growing along the way, then the Team Planner and the Codex in two small cards.
  Then Install (`/#install`): one quiet card with a drawn phone's Home
  Screen, Voydex's icon among blank ones, beside the two ways to put it
  there (iPhone and iPad; Android and computer) as numbered steps. The
  example Play throughout is a Pokémon Red run. The bar's links glide to
  their parts.
- **Top bar:** the site takes the app's own bar: the "V" tile with the
  Voydex name, How it works and Install centred, and Log in on the right.
  On a browser that is already logged in (leaving the app isn't logging
  out) that button reads Open the app and leads to `/app`, and the
  footer drops its Log in.
  On Privacy and Terms it is the quiet pill on the page's ground (the word
  drops on narrow phones). On the red band it is part of the red: no pill,
  white words and a white V tile on the band's darker top, which is as
  thin as the bar and steps down a little on the left. The name is in the
  bar on every page, so no page's title repeats it; the log-in pages drop
  Log in. The V always leads to the start page.
- **The log-in pages** follow the same pattern: the band with the
  page's title and one line at its left, where every page puts its title,
  and the way back at its top right, level with the title, saying where it
  leads: Back home, or Back to the app when a page of the app sent you
  here. Below the band the form sits on one quiet card, centred.
- **After logging in** the app opens behind the account step (see
  [Data Ownership](./data-ownership.md)): a short wait while the account's
  newest backup comes in. It asks nothing: Plays the device already had
  wait aside until you log out. It is a step, not a page: no address, no
  bars.
- **Log in offers both ways into the app** on that card: the account's
  form, then, after an "or", Continue without an account (your Plays are
  saved on this device only), which opens the app, or the page of it that
  sent you here. A browser that is already logged in goes straight on to
  the app.
- The site frame ends on the quiet site footer: a rule across the full
  width, then the "V" mark and the name, the tagline, How it works,
  Install, Codex, Log in, Privacy, Terms and the fan-project notice.
- **Coming back:** `/` always shows the front page, to a device that
  uses the app too (#488): nothing sends it on to the app. The front page's
  button and its bar lead back in, and the installed app opens on Home
  (`/app`). Settings' About Voydex links to the front page's parts.
- **The front page's button** goes by what is on the device: Start a Play
  until it holds a Play (archived ones count), Continue from then on. A
  device that opened the app but never started a Play still reads Start a
  Play. The line under it says what you have without an account, or that
  you're logged in. The front page opens neither the device's data nor the
  account: the app notes both for it (`src/config/front-door.ts`), after
  every save and on Log in and Log out.
- **Leave the app** (the account menu and You on phones, before you log
  in) opens Log in, whose Back home leads to the front page. The V in the
  app's bar goes straight to the front page and leaves you logged in.
  Nothing on the device changes: your Plays stay.
- **The trainer step** (a new device, or one whose data was cleared) is
  the only screen before the app opens that asks something, so it has
  its own way out: Back home, beside Continue, to the front page. Opening
  `/app` again shows the step again until it is saved. A new device shows it
  at once and gets ready behind it (`DeviceGate`): Continue before it is ready
  shows the start screen until then.
- **The start screen:** the app's pages (`/app`, `/app/settings`, `/app/you`
  and everything under them) open on this device's data behind one short
  start screen, alone on the page with no bars, while its database opens
  and Home gets ready, so the bars appear with a working app. The other
  tabs get ready right after, behind Home, so changing tabs rarely waits.
  Opened on another page (a Play's Story, a Plan), it waits for that page
  only, and Home gets ready behind it. It is the app's one loading
  screen: one progress bar for the whole wait, from opening the
  device to the pages being ready, and right after Log in the account's
  steps in between (reading your account, downloading game data with
  a count, putting your Plays on this device), each step a share of the
  bar by how long it takes (`startup-steps.ts`). A new device downloads
  the database's own files first, the longest wait there is: the bar
  follows the megabytes as they arrive and its line says how many are in. It shows once per visit, only
  for as long as opening takes: going
  out to the front page or Log in and back in again shows the app at
  once, with no start screen (`useOpenLocalDb`). The Log in page opens the
  device while you type (`openDeviceEarly`), so logging in, or going on
  without an account, doesn't wait for it. Every move between the
  site and the app is a link, never a page load. Nothing sends you to log
  in.

### Inside A Module

- **Codex pages:** the Pokémon and Games lists open on their own title; the
  bar's Codex menu moves between them, since every module will bring its own
  Codex pages. A page inside a list starts with the path back to it (for
  example `Games / Sword and Shield / Galar Pokédex`).
- **A Play** keeps its header and tabs (Overview, Team, Progress, History,
  Settings) under the top bar; its docked bar returns when the header scrolls
  away.

### Entry

The address says where you are: the website is `/` (with Privacy, Terms and
the log-in pages beside it), and the app is everything under `/app`, the
Codex included. `/app` is Home.

1. A validated destination wins when you return from logging in
   (`/login?next=`): the app page that sent you there.
2. Otherwise logging in and the front page's button land on Home
   (`/app`).
3. Only addresses under `/app` (and the reset page) are accepted as a
   destination; anything external, malformed or outside the app falls back
   to Home.

A later module (a second game family) takes its own prefix under `/app`;
today's pages stay where they are.

## Module Views

Mainline owns:

- Home (`/app`).
- Plays, New Play and the Play Hub.
- Plans: the Team Planner and Plans.
- Collection.
- Statistics.
- The Codex: Pokémon browse and game-scoped detail; Games, game detail, and
  game Pokedex browsing.

Only implemented views should appear in navigation. Generations remain useful
reference/filter context; they are not currently a required top-level view.

## Route Families

```txt
/                       the front page: #how-it-works, #install
/privacy, /terms
/team                   #code: a shared team, open to anyone

/login                  ?next= (Log in only; there is no Sign up for now)
/forgot-password        ?sent=
/reset-password         where the reset link lands
/auth/callback          every email link

/app                    Home: ?play= puts one of your Plays on the Continue card,
                        ?new= opens New Play over it (a game slug, or 1),
                        with ?partner= its first partner already picked
  /plays                ?view=archived lists archived Plays, each with Restore
    /play               ?id= names the Play, on every view below
      /team             ?pokemon=, ?add= (with ?form=)
        /plan
        /analysis
      /progress         redirects to Story
        /story          ?record=
        /pokedex
        /collectibles
      /history
      /settings
  /planner              the Team Planner on a blank Plan: ?vg=
  /plans                Plans
    /plan               ?id= names the Plan, ?vg=
    /import             #code: saves a shared team as a new Plan, then opens it
  /simulator            the battle simulator: ?version= names the game
  /statistics
  /collection           ?species=
  /library              ?tab=rules|tags
  /settings
  /you
  /codex
    /pokemon
      /[speciesSlug]    ?game= names the base group, ?form=
    /games
      /[versionGroupSlug]
      /[versionGroupSlug]/pokedexes/[pokedexSlug]
```

`src/config/routes.ts` builds every address. Thin route adapters compose feature-owned page entry points. Every
route above is mounted, and every page is a plain file made at build time
([ADR 0009](../decisions/0009-app-as-plain-files.md)): an id the build can't
know (a Play, a Plan) rides in the query, and the Codex has one page per
Pokémon, base game and Pokédex. The Game List from the [Feature Contract](./feature-contract.md)
has no route yet.

The Codex reads by **version group**: a base group (Sword and Shield) with its
expansions' child groups (The Isle of Armor, The Crown Tundra) included. Every
version-group segment resolves through one rule
(`resolveVersionGroupRoute` in the reference module): a base group's slug is
canonical; a game's slug or a child group's slug moves on to its base group
in the browser; an unknown slug shows the not-found page.

Pokémon Browse lives at `/app/codex/pokemon` (a stray query redirects to the bare
path). Each species card opens
`/app/codex/pokemon/[speciesSlug]?game=[versionGroupSlug]` in the first base group
of the generation it was introduced in. A persistent form rides as `?form=`. A
game's or child group's slug in `?game=` moves on to its base group. An entry
in a group from before the species existed, and `/app/codex/pokemon/[speciesSlug]`
with no `?game=`, open the introduced generation's first base group the
species can be found in (Legends: Arceus for Wyrdeer, Let's Go for Meltan),
the same rule as the entry's generation pills, and the address stays as it
is. Without `?game=`, a legacy `?versionGroup=` names the group instead and a
legacy `?generation=` the generation, when the species exists there; without
those, a later `?form=` opens the first base group that form can be found in
(Hisuian Arcanine in Legends: Arceus, Partner Pikachu in Let's Go), or a
battle form's generation's first group (Mega Charizard X in X and Y).
Collection's Favourites links this way. Back or an explicit return to Browse
should restore criteria, result position, scroll, and useful focus.

Games Browse keeps Search (`q`) and the kind of game (`kind`) in URL state
under `/app/codex/games`. A game opens its version group's page,
`/app/codex/games/[versionGroupSlug]?version=[gameSlug]`, with that game picked in
the version switch; an unknown `version` falls back to the group's first game.
An old game address redirects there, keeping the game it named.

Game Pokédex uses
`/app/codex/games/[versionGroupSlug]/pokedexes/[pokedexSlug]` as the complete
public scope; its expansions' Pokédexes and its own National Pokédex (386 in
Ruby and Sapphire) appear under the base group, National last. The
selected named Pokédex is route identity, not a hidden filter; an unknown
Pokédex is a 404. Search, Type, optional Sort, and loaded-result position
should use validated URL state. Switching between a group's base or
expansion Pokédexes preserves valid criteria and resets only invalid position
state. Returning to the version group's page or opening a Pokémon's entry in
that group preserves the useful origin for navigation and focus recovery.

Cross-session or cross-device persistence of a Codex context is a later
convenience, not a V1 routing or database requirement.

## Primary Entry Flows

### Continue A Play

```txt
Mainline Home (the journey card, your other Plays) or Plays -> Play Hub
```

### Create A Play

```txt
Mainline Home (no Plays: the empty profile) -> Start a Play -> New Play dialog -> Play Hub
Plays or Home -> New Play dialog (game, partner, details) -> Play Hub
Codex game page -> Start a {Version} Play -> New Play dialog over the page, game picked
The front page -> Start a Play -> the start screen -> Mainline Home (no Plays:
  the empty profile, with Start a Play)
```

Codex is an optional contextual entry, never a required funnel.

### Plan A Team

```txt
Team Planner (/app/planner) -> Save -> /app/plans/plan?id=
Plans -> a Plan -> Team Planner
Planner menu (on a phone, Plans' red bar) -> Simulator (/app/simulator)
A Play's Team -> Plan -> Follow a Plan, or Plan a team (the Planner on the
  Play's version group)
A team link (/team#code) -> Import as a Plan -> /app/plans/import#code ->
  /app/plans/plan?id= (Back returns to the shared team)
```

Creating a Play from a Plan is not built. A Play follows at most one Plan; its
Team menu's `Plan` reads the automatic comparison.

### Use Codex Context

```txt
Codex game page -> Your Plays -> Start a {Version} Play -> New Play dialog, then the new Play
Codex game page -> Your Plays -> a Play of this version group
Codex Pokémon entry -> Add to a Play -> Add Pokémon over the entry, on the
  species and form; a toast offers Open the roster
Codex game page -> Your Plays -> Plan a team -> the Team Planner over the page,
  on that game; leaves the Codex only when the Plan is saved
Codex Pokémon entry -> In your Plays -> a Play's Roster on that Pokémon
```

The Codex routes draw these pieces from Mainline through the Codex's slots;
each reads your Plays on this device and shows once the device database is
open. Add to a Play, Plan a team and
Start a Play all open over the Codex page: closing one (its close button,
Escape or a tap outside) leaves you exactly where you were, and the Codex is
left only for what was created (the new Play, the saved Plan) or by choosing
Open the roster. Still accepted but not built:
Create a Plan and Add to Game List from a game page, and Add to Plan or View
in Collection from an entry, each resuming through login with its context and
returning to the same Codex page on cancel or failure without partial user
data.

### Authenticate Or Recover

```txt
Settings' Account, the account menu or You -> Log in (only for backups)
  -> /login?next=[path] -> the destination
Log in -> Forgot password -> /forgot-password (sent state)
  -> the email's link -> /auth/callback -> /reset-password -> next
```

`/login` owns Log in; Voydex makes no new accounts for now, so there is no
Sign up and no email confirmation. Reset your password (`/forgot-password`)
and Choose a new password (`/reset-password`) are their own routes; `?next=`
travels through all of them. A signed-in request to Login redirects to the validated destination or
normal app entry.

Every email link returns through `/auth/callback`: a reset continues to
`/reset-password`, an email change to Settings. A failed or expired reset link returns to `/forgot-password` with
its reason; any other failed link to Log in. External, protocol-relative,
malformed or unsupported continuation targets fall back safely.

Codex supplies reference context; Mainline selects the destination, validates
ownership, roster capacity, reuse policy, availability, form validity,
optional content, and plan/play state, then owns the mutation. Planned V1
actions are defined in the [Feature Contract](./feature-contract.md). Later
recommendation and target concepts remain in the [Backlog](./backlog.md).

## Routing Principles

- Top-level product routes represent modules or global account areas.
- Play-specific tasks remain under the owning play.
- Team Analysis remains a focused child of Play Team and keeps Team as the
  active Play section.
- Team is a compound primary destination. Its parent route opens Team Roster;
  Plan and Analysis are route-backed child views selected from the attached
  Team menu while the shared Play shell remains visible. The Roster takes
  `?pokemon=[playPokemonId]` (`appRoutes.mainlinePlayTeamPokemon`) to open with
  that Pokémon selected, as a Play's row on a Codex entry links; on phones and
  tablets its detail sheet opens straight away. `?add=` opens Add Pokémon, on
  one species (and `?form=`) when given. Inside the app Add Pokémon opens over
  the page you are on instead.
- Team Analysis reads the team as a whole; how it fares in each Story battle
  lives in Story, in the battle's milestone sheet.
- Progress owns only Story, Pokédex, and Collectibles. Its parent route opens
  Story, the always-supported default destination. The attached Progress menu
  switches directly between the three route-backed child views while Progress
  remains active; it does not list an Overall destination. Named Pokédex and
  Collectible-group selectors stay inside their owning child views.
- The contextual Team Plan comparison is a focused view inside the active Team
  section at `/app/plays/play/team/plan?id=`. The Play shell and primary
  navigation remain visible. It shows the Plan's name, how many targets are
  done and on their way, and the targets as cards, each the planned
  Pokémon with a line on where you stand. A target opens its sheet: what this Play
  has beside it, then where to find it (one plain line per stage this
  game has, with its places), its evolution line (from the earliest of
  those, or from yours once caught) and what the Plan sets, ticked or still
  to do.
- History is the Play's History tab at `/app/plays/play/history?id=`;
  its search and its Story, Team, Notes and Status filters are local state. Team History is
  retired: its old address is gone and its events are History's Team filter.
- Settings is one route with four local cards (General, Tracking, Challenge
  rules, Archive or delete); they add no routes.
- An archived Play leaves Home and the Plays list but keeps its address: its
  Hub opens with a quiet "Archived" note and Restore, and Plays links to an
  Archived list (`/app/plays?view=archived`) where each Play restores.
- Standalone Plans live under `/app/plans` because they exist without a
  Play. The contextual comparison does not add another primary Play tab.
- Global Settings remains one `/app/settings` page (the trainer card, Look and
  feel, New Play defaults, Account, Your data); there is no data export.
  On phones `/app/you` gathers the trainer card, Statistics, Collection,
  Library and Settings, and carries the trainer profile Home shows from
  768px.
- The Library (`/app/library`) is not in the main bars: the account
  menu, the You page and every rule or tag picker's "Manage in Library"
  reach it.
- Site not-found states keep the site frame. An app resource that isn't on
  this device keeps the app frame and returns to the nearest owning library.
- Compatibility routes redirect rather than duplicate feature logic.
- Log in preserves a validated `next` path.
- Route helpers and product contracts never imply implementation status.
- The Play navigation always exposes the five areas: Overview, Team, Progress,
  History and Settings. Collectibles appears in the Progress menu only for a
  game that has them.
