# History And Play Settings

This is the History And Play Settings part of the [Feature Contract](../feature-contract.md).

## Play Timeline And Journal

As built, History (`/app/plays/play/history?id=`) is the one place with a
line: a dashed line joins the months, newest or oldest first, each month a
mark with its name and count, its moments as cards beside the line, and a red
mark "Started" with the day is the line's origin (shown with every kind and no
search). On phones and tablets the line runs down the left with one
column of cards. From 1024px it runs down the middle. Each month's
name is centred under its mark on a row of its own, where the line breaks, so
it is clear which moments belong to which month. Under it the cards step down
the line, left then right, each half a card below the last with a dot on the
line, so the two columns read top to bottom in order (never three across, so
each card has room for a line of text). Every moment in the app is one moment card, the same at every size
(#477, 2026-12-11): History, Overview's Latest moments (its three newest, no
line), a Pokémon's own moments, Home and a day's moments. Overview's and
Home's Latest moments are one card with those moments as its rows (#432); the
others give each its own card. Either way it holds the
moment's medallion, what happened (two lines at most, then cut), and when on
the right in line with it, quiet: on History the day ("Nov 29", the month is
above it), its time on hover. A phone gives what happened the whole width and
puts when to the right of the words under it. The medallion says
the kind, so no word repeats it. Filters split it into Story (milestones,
the League's among them), Team (every roster change; what Team History used to be),
Notes and Status (status changes and the rest), and a search still matches the
kind's word. A card in a Play says the start of the words that explain a
moment, on one line cut at the card's width, and what happened opens all of
them in a tip card, with the tip dots under it, on hover, focus or a tap. They
are only real words, never filler: a milestone its
own description from the game data, a note the rest of what was written (all
of it when its first line was cut short), a team change a line only when the
player wrote one. A card with nothing more to say has no such line and opens no tip. A card that is
a link to its moment in History (Home, a day's moments) opens no tip either:
it prints those words under what happened, two lines at most.
A status change reads "Marked as Paused."
A milestone moment (#484) says what you did, in the past tense. What you
chose comes first ("Chose Treecko", "Chose the Helix Fossil"). Then the
line the game data writes by hand (`history_title`), for a story beat no
rule can word ("Beat Giovanni at Silph Co.", "Got the Pokédex from Professor
Oak"). Then the rule of its kind: "Earned the Boulder Badge", "Cleared
Lana's Trial", "Beat Kahuna Hala", "Beat Champion Lance" (or "Beat Champion
Alder" where the milestone is named so), "Beat the Stony Cliff Titan",
"Beat Giacomo of the Dark Crew", "Quelled Lord Arcanine", "Reached Rank X".
A milestone that is one fight says who it was against: "Faced Mewtwo" for a
Pokémon (the one the milestone names, or the only one a Legendary Pokémon
milestone holds in this Play, since you may catch it or beat it), "Calmed
Rogue Mega Mawile" for a rogue one, "Beat Red" for a trainer the milestone
is named for. Else the milestone's own name. A moment saved with words of
its own keeps them (the partner you started with reads "Bulbasaur chose
you"), and Story keeps its names. A
Pokémon is one you met alone when it has no portrait and every Pokémon it
brings is the one it is named after (its forms, never an ally's team), or
when it is a totem, a titan or a noble. Where it or who you met depends on a
choice (the steed, the clan, your starter), the Play's own choice decides,
and without it the milestone keeps its name and its mark. Its medallion is
its badge's picture (an Alola trial's Z-Crystal), else who or what it was about: the Pokémon you chose,
else whoever the milestone is named for ("Red", "Mewtwo", "Lord Kleavor":
a trainer's portrait, a legend's or a noble's art), else the mark of the
place or thing it is about (a ghost for Pokémon Tower, a ship for the S.S.
Anne, a bone for Choose Fossil), never a boss or trainer it isn't named for.
A trophy with no one named (the Pokémon League) is its type's icon in gold,
the crown the stamp card shows. With no picture at all it is its icon on
the quiet blue wash, never a solid colour, and Story's route wears the same
medallions. Every
milestone opens a full tip: kind and place on its head, then who you
battled (each once, and only this version's and this choice's), what you
earned, the choice you made, your team then and your note, each only where
the title doesn't already say it, and the game's own words last. A search in front of the filters matches each moment's kind, line and
note, and a milestone's own name and place, and the filter counts follow it. `Add a note` keeps a note at the end of the timeline.
Highlights, editing, arranging and deleting entries below are accepted but
not built.

The Play Timeline is a user-facing History and journal, not a technical audit
log. Use one full-width journey timeline with a compact search, category,
Highlights, and order toolbar. The categories are All History, Story, Team, and
Memories filters rather than local navigation. Selecting an entry opens an
event-detail sheet; History does not keep a permanent selected-event panel.

**The moment rule** (decided 2026-10-19, #11): a moment is something that
changes the story of the journey, and every screen that can do the action
writes the same moment.

- **Moments**: adding or catching a Pokémon, evolving, a persistent form
  change, retiring or replacing; completing a Story milestone, from Overview
  or Story alike (the team snapshot is the optional extra); choosing the
  partner; journal notes and memories; the Play's status (started, paused,
  finished, abandoned). The Hall of Fame is the League milestone's moment,
  with the team that entered it as its snapshot, never a moment of its own.
- **Not moments**: corrections and small edits (nickname, level, moves, held
  item and other Pokémon details), roster movement and reorder, ticking
  Pokédex or Collectible entries (they show as progress), Settings changes,
  failed actions and technical records. Editing a completed milestone's note
  or decision updates its moment rather than adding one.
- **Undo removes the moment**: marking a milestone incomplete removes its
  moment and snapshot; deleting a Pokémon added by mistake removes its
  "added" moment.
- **Shown everywhere alike**: Overview's recent moments, Home's moments and
  History show every kind, status changes included.

Each entry presents its event type, title, note preview, exact, approximate, or
unrecorded date, and event-time Pokémon context. Before/after actions preserve
both identities. Team snapshots freeze six Active positions with known
Pokémon, confirmed-empty, and not-recorded states plus the member details
supported by the snapshot contract. They never rely only on current Team rows.

`Add memory` asks for a title, date certainty, optional note, optional related
Pokémon that actually belonged to the Play, and a journey position only when
date knowledge cannot place it. It does not expose technical event types, a
Team-snapshot checkbox, or a Highlight checkbox. Completed, abandoned, and
imported Plays use `Add remembered event`, default away from today, and offer
`Save and add another`; V1 has no separate bulk History importer.

One canonical journey sequence orders dated and undated events. Current events
append; known historical dates propose a position; unknown dates require a
position when other entries exist. Newest first is the default presentation,
with oldest first available for reading the adventure from the beginning.
`Arrange timeline` provides move-up, move-down, and keyboard ordering. Database
creation time never determines perceived recency.

Pinned entries are presented as `Highlights`. Highlighting does not move or
duplicate an entry and does not replace effective recency in Overview.

Manual entries may edit their narrative, date certainty, related Pokémon, and
journey position. Structured Story and Team entries may edit narrative and
ordering fields without rewriting their owning fact. A separate guarded
`Correct recorded details` workflow changes event-time identities or snapshot
evidence without rewriting current Team, Story, Progress, or Plan state.

Deleting History removes the event and its attached historical refs and
snapshot after a consequence-aware confirmation. It never reverses the Team or
Story action that originally created the event.

## Play Settings

As built (v3), Play Settings is one quiet form in cards, with a side
list of them on wide screens: General (name, trainer, start day, playtime and
status; a status change also joins History), Expansions (only for a game with
DLC: the ones you own, its own card because it changes what the Play holds),
Tracking (Story and Collectibles on or off, and the Pokédex as caught only or
caught and seen; Collectibles shows only for a game that has them),
Challenge rules (the rules you can attach, Voydex's and yours, with each
rule's options for this Play), Tags and Archive or delete (archive is reversible; delete asks first and
removes the Play and everything recorded in it). Each card saves on its own
from a footer that appears once it has unsaved changes. Turning an expansion
off hides it; nothing recorded is deleted. Turning Story off hides its tab and
page and takes its milestones out of completion (Overview and Home show no
next objective, Home never asks which partner you chose, and the Plays list
shows Story as Off). Turning Collectibles off does the same for them. Caught
only keeps the Pokédex without Seen: no Seen mode, filter or count.
Un-catching there clears the Pokémon, keeping only a Seen you marked before
catching it, so caught and seen never shows a Seen the catch alone left
behind. Turning any of them back on restores everything recorded; a switch
never deletes anything. A new Play
starts from the New Play defaults in Settings. The accepted contract below
remains the target where it goes further.

Play Settings is a low-frequency configuration workspace rather than another
dashboard. It uses General, Completion & Tracking, Rules & Tags, and Play Status
& Management sections. Desktop presents a compact local section rail beside one
focused section; narrow screens use an accessible section selector. These
sections do not add more Play Hub tabs or require separate V1 routes.

Save one section at a time with explicit `Cancel` and `Save changes` actions
when it becomes dirty. Warn before leaving with unsaved changes, retain entered
values after recoverable failure, and keep lifecycle, archive, restore, and
delete outside a global settings save.

The owning game and version scope are read-only in V1. General edits the
required Play name, optional trainer, game-compatible or custom platform,
started and completed date knowledge, cumulative playtime, and one durable
Play-notes field. It does not expose a second notes field or the deferred
next-session bookmark.

Started and completed dates support Exact, Approximate, or `Not recorded`
certainty. Approximate dates preserve a month/year or year rather than inventing
a day. A current Completed state presents completion-date knowledge as current;
a value preserved through normal Reopen is presented as `Previously completed`.
Started date appears only after starting. General corrections do not change
lifecycle, decide that completion was false, or create History.
Rules define gameplay constraints while Tags organize Plays for filtering;
descriptive rules must not imply automated enforcement. Applied rules show
their category, current Play-specific configuration, and whether `Voydex can
check this` or the rule is `Recorded only`. Checkable V1 rules produce
explainable warnings and never hard-block Team or Plan actions.

Predefined rule definitions are immutable. User-authored rules are reusable
across Plays, but applying, configuring, or detaching one remains
local to the current owner. V1 Play Settings does not rename or delete an
existing shared rule definition; detaching it from a Play never deletes it.
Rule changes do not create History. The shipped app catalogue identifies
checkable predefined rules and validates their configuration, while custom
rules remain `Recorded only`.

Tags use searchable multi-select and wrapping text-labelled chips with optional
accessible color tokens. Tags affect organization and filtering only. Removing
one from a Play detaches it. Renaming or deleting reusable Tags across Plays,
Plans, and Play Pokémon is deferred beyond the V1 Play Settings scope.

Stage new custom rules or tags, attachments, and Play-specific configuration
until the explicit section save. Save the complete Rules & Tags result
atomically, preserve staged choices after failure, and do not leave orphan
definitions after Cancel or a partial write.

The persistent Play Header owns routine named status transitions. Play Status &
Management does not duplicate them; it owns current-status explanation,
`Correct recorded status`, Archive, Restore, and Delete. Status does not freeze
the Play, and marking it completed does not mark Progress as complete. Pause and
resume remain quiet. Completion or abandonment may hand off to final-Team or
History recording after success, but the status change does not automatically
create History.

Normal Reopen preserves any recorded completion date as historical knowledge.
Only the distinct consequence-aware correction route declares that completion
was recorded by mistake and clears the false date; neither path rewrites
Progress or creates History.

Start and Mark completed use date-aware sheets with editable Exact Today
defaults. Historical `Record as completed` defaults to `Not recorded` and never
invents Today. Pause, Resume, and Reopen are immediate; Abandon requires concise
confirmation but no abandonment date. When completion Progress is incomplete
or unknown, explain that the action changes status only and do not block it.
After success, offer at most one optional handoff: `Record final team` when
appropriate, otherwise `Add a memory`.

Archive is reversible and separate from lifecycle. Delete requires typed-name
confirmation, removes Play-owned Team, Progress, and History data, and does not
delete an independently reusable Team Plan.

Completion & Tracking leads with a readable current-goal summary, completion
under that definition when known, and a route back to the game-aware recommended
goal. Optional-content scopes control available game content without silently
making every associated tracker contribute.

Main Story is always tracked and contributes. Applicable Postgame and
optional-content Story paths, each meaningful named Pokédex, and each supported
Collectible group use one of three explicit states:

- `Counts toward completion`: visible, usable, and contributing;
- `Track only`: visible and usable without affecting overall completion;
- `Not tracked`: absent from normal Progress views while recorded data remains
  preserved.

Browse-only Pokédex subsections inherit their aggregate scope. Each tracked
Pokédex can require source-required entries only or include supported optional
entries or honest named groups such as Mythical Pokémon. Species progress
remains shared across overlapping Pokédexes. Games without supported
Collectibles omit that area.

Before one atomic save, preview the goal before and after, visibility and
contribution changes, optional-content dependencies, the recalculated percentage
when knowable, and preserved data. Unknown imported progress remains `Progress
not recorded`. Child tracks normalize inside Story, Pokédex, or Collectibles,
then contributing top-level groups remain equally weighted.
