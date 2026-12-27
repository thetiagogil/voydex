# Mainline Home And Plays

This is the Mainline Home And Plays part of the [Feature Contract](../feature-contract.md).

## Mainline Home

Mainline Home (`/app`) is where a signed-in trainer lands and what the
"V" tile opens. It is for resuming an adventure, not for figures (those belong
to Statistics), and it owns no mutation of its own.

- **With Plays** (2026-11-20): your trainer profile.
  - **The trainer card** on the band (the same card as You and Settings):
    your icon and name, your trainer title and when you started, and four
    figures: Plays, hours played, Pokémon owned (the species the Collection
    counts) and regions travelled.
  - Then, in two columns from 1024px. On the right, **Continue** over the
    latest moments, under its own plain title: the Play you're on (the one
    `?play=` names, else the one opened or changed last among those still
    underway) as the Plays list's own card in one compact row: the cover,
    the name over its status and hours, then its team in a line with the
    overall bar right under it. The card opens the Play. It ran the
    page's full width under the trainer card until 2026-12-13, half of it
    empty. On the left, **activity history** (a square for
    each of the last 26 weeks' days, by when the moments happened: an empty
    square with a thin line for a day with none, filled in blue for any,
    deeper for more; pointing at or tabbing to a day opens its tip card:
    the day and how many moments on the frame, then each Play with a
    moment that day (its cover and name, the Play with the latest moment
    first) and, up to six moments, its moments one by one, newest first,
    each with its medallion and what happened; a busier day gives each Play
    one row with its count and its moments by kind ("Story 3 · Notes 15"),
    the first five Plays and then "and 3 more Plays", so the tip never
    scrolls; pressing a day (a tap on a phone) opens the whole day in a
    sheet: each Play under its game's cover and name, then its moments,
    newest first, each a moment card with its time and an arrow, as it goes to the moment in History; the line under it sums
    the weeks up; 13 weeks on phones), **your games** (one cover per game,
    the latest first, each opening its sheet in place as in the
    Collection's Games) and **favourite Pokémon**, each short with a link to
    the Collection; and **latest moments**: the newest five across
    every Play, in one column, each a moment card with how long ago and
    its Play's name beside it, as quiet as the date and left out while they all come from one Play; a card says the text that explains its moment, two lines at most; each opens the whole of its day in that same sheet, over
    Home, and from there a moment goes to its Play's History, which brings it into view
    and marks it with a quick flash of the blue ring. Status changes and
    notes are left out. On one column (under 1024px) Continue and the
    moments come first, then the left column.
    A row of other Plays, a Journal column and "Types you pick" (it
    repeated Statistics) were tried and dropped (2026-11-20); the Plays
    page lists every Play.
- **One Home for everyone.** A brand-new first Play gets the same Home as
  any other, with its Continue card. The page it once had (Welcome, the
  Play's partner standing on the band, tap it for "Continue with {name}",
  or tap your partner to record the choice) was removed with the old
  Welcome (2026-11-22). The partner is still chosen in New Play, or in the
  Play's Story as its first milestone.
- **With no Plays:** the same Home, empty: your trainer card with its
  figures at zero, then, right under it and across the page, the card that
  starts your first Play (`FirstPlayStart`, the same card the empty Plays list
  shows: Start a Play opens New Play over the page; Browse the Codex beside
  it), then an empty Activity history and Latest moments. The old Welcome
  page, a game shelf with the partners appearing under it once a game was
  picked, was dropped (2026-11-22): the partners arriving below read as
  odd, and New Play already asks for the game and the partner.

Home reads "last opened first": opening a Play (any of its pages)
stamps `last_opened_at`, which is not a change to the Play (`updated_at`
stays) and adds no History moment. Home orders Plays by the later of when a
Play was last opened and last changed.

## Plays

Plays are user-owned playthroughs.

The Plays area should support:

- Listing all plays as cards to pick from (#479), newest activity first:
  one across on a phone, two from 640px, three from 1280px. A card is the
  game's cover beside the Play's name (one line, a long one ends in "…"),
  its status and hours under the name, its team six across, and one thin
  bar with its figure beside it: the average of the parts it
  tracks (Story, Pokédex, Collectibles), never their raw counts added
  together and never a ring. The cover says which game, so no line repeats
  it, and the date it last changed is left to the Play. The page shows the
  Plays one way: there is no List and Grid switch, and an old link's
  `?display=` is dropped.
- Search, Game, Generation, Status, Tag and Sort are kept in the URL; rules
  and completion-state filters are later additions. The Tag filter lists the
  tags your Plays carry and is left out when none has one.
- Creating a play through New Play, from Plays, Home or a Codex game page.
- Entering a play hub.

The user should not be forced through Codex browsing to create or continue a
play.

## Play Model

A play is a concrete playthrough record for one user and one `mainline` product-family game.

Play lifecycle statuses:

- `not_started`: created as a future or imported play, but not actively underway.
- `playing`: currently in progress.
- `paused`: temporarily stopped.
- `completed`: the user considers the main playthrough complete.
- `abandoned`: stopped with no intent to continue.

Archive should be separate from lifecycle status. A completed or abandoned play can be archived without changing what happened in the play.

As built, an archived Play is hidden from Home and the Plays list. Plays
shows `Archived · N` when there are any, opening an Archived list where each
Play has Restore; an archived Play still opens (from that list or
Collection) with an "Archived" note and Restore over its pages, and its
Settings offers Restore in place of Archive. Archiving there leaves you on
Settings, with Undo in the toast. Each row of the Plays list
(not the grid) has a "⋯" with Rename, Change status and Archive (its
toast can undo it), so a Play changes without opening it. Delete stays in
the Play's Settings, where it says what goes with it.

Plays should support:

- User-owned name.
- Game.
- Lifecycle status.
- Trainer name.
- Platform or console.
- Started date.
- Completed date.
- Playtime.
- Notes and save notes.

Play names are required in stored data. New Play fills the name in from the
picked game, as the game's name and "Journey" ("Blue Journey", "Ruby Journey"),
and it follows the game until the user types a name of their own. A Play that
still reaches the create flow without a name takes the same default.

New Play has three short steps on one card. Inside Mainline every New Play
button opens it as a dialog over the current page (the address and the bar's
active link don't change). Its games, first partners and expansions are
static reference data, read once on the server through a cached reader and
handed to Mainline with its layout, so it always opens complete. The Codex's
game page and Pokémon entry host it too (their Your Plays and In your Plays
sections), so "Start a {Version} Play" and "Start a new Play" open it over the
page and only starting the Play moves on. From elsewhere outside Mainline
a link to `/app?new=<game>` (`?new=1` for no game) opens it over Home on
that game, with `&partner=<species>` already choosing
its first partner when the game offers it, and the parameters leave the
address once it is open. Either way: the game on the cover shelf, the partner in a row on the band (or
choose later), then, under the game's cover and the partner side by side on
the band, the Play's name (required), trainer name, the expansions you
own (a game with DLC only, its own field), what it tracks (Story, the
Pokédex mode and Collectibles show where their settings will go) and its
challenge rules. Start
writes the Play, its expansions and its rules in one step and opens it. The
partner must be one the game offers; it joins slot 1 and is recorded as the
game's first partner-choice milestone. Games that hand you your partner
(Yellow, the Let's Go games) have no such choice. Exact Team members, Story
position, Pokédex and Collectible progress, and History belong inside the
created Play rather than in the creation flow.

The accepted game-aware completion-goal step (counts, track only, not
tracked per scope) is not built yet.

Play-specific settings should control:

- which optional-content scopes, such as DLC, are enabled;
- whether applicable Postgame and optional-content Story paths count, are
  track-only, or are not tracked;
- whether each meaningful named Pokédex counts, is track-only, or is not
  tracked;
- whether supported optional Pokédex entries or groups count within a tracked
  scope;
- whether each supported Collectible group counts, is track-only, or is not
  tracked.

Main Story remains part of the base Play. Completion percentages are derived
from Play settings, selected optional content, and recorded progress instead of
stored as source-of-truth values. Disabling a scope preserves its existing
progress.
