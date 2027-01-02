# Progress

This is the Progress part of the [Feature Contract](../feature-contract.md).

## Progress Navigation And Ownership

Progress contains three focused route-backed views in stable order: Story,
Pokédex, and Collectibles. It has no separate Overall child view. The Play
Overview Progress Summary owns the cross-area normalized summary and routes
each visible row directly to its detailed Progress view. Settings owns tracking,
completion contribution, and optional-content scope.

Story is always present and is the default Progress destination. Pokédex and
Collectibles appear only when supported by the selected game and enabled by the
Play's tracking configuration. A supported but disabled destination may remain
visible as unavailable with a Settings handoff; a concept unsupported by the
game is omitted.

Every focused view owns its native summary, next step, detailed records, and
updates. Meaningful Story events belong in History; routine Pokédex and
Collectible updates remain quiet. Opening any child keeps Progress active and
uses the compound label `Progress - Story`, `Progress - Pokédex`, or
`Progress - Collectibles`. The Progress parent route opens Story, and the
attached Progress menu switches directly between the three siblings.

Overall completion remains derived only when every contributing area has enough
recorded context. Do not add Story milestones, Pokédex species, and Collectible
units into a cross-category raw count. Imported missing progress remains `Not
recorded`, not zero.

## Story Progression

Story progression is game/version-group-specific milestone tracking.

Story opens inside the Progress context as one route, read as a roadmap:
every milestone of the open journey as a stop down one
line that runs through the chapters in order (each chapter a sign on the
line), with chapters played in any order (Scarlet / Violet's three paths) as
bands the line turns into. Where Voydex has a game's roadmap (its
walkthrough's places and milestones in order, `tracking.mainline_roadmap_steps`),
the route follows it: the places the story passes sit between the milestones
as quiet stops (Route 1, Viridian City, back to Pallet Town for the Pokédex),
a place coming back as often as the story returns to it, and side content
where the walkthrough meets it. A place's mark on the line is its tick: one
tap passes that place and every place before it that isn't passed yet, never
a milestone, and the toast says so ("Mt. Moon and the 6 before it passed")
with Undo, which takes back exactly those. A tap on a place you ticked takes
that one tick off. A place before a recorded milestone is passed by itself
and has no tick to take off. Ticks change no count: Story's percent is its
milestones. A place opened from the map has no tick, since it stands for the
place and not one visit, and the map draws a ticked place as passed. The whole list is one card with one line down
it: each chapter is a sign on that line that folds, only
the one you're in starts open, and a folded one shows how far along it is as
a percent, with a line for its optional milestones. The list opens on what
comes next: the rows that were behind you when you came are rolled up into
one stop at the head of the line ("9 recorded", from the first of them to
the last), and pressing it opens them under it (the page stays where it
is and the next step moves down) and folds them back. The roll stops at the first row still to do, so a milestone you
skipped never hides, what you record on this visit stays where it is, a
stop opened from the map unrolls the rows it is under, and a chapter with
nothing left shows whole. There is no switch to hide recorded milestones.
The line is solid behind you and dashed ahead; stops still
ahead are quieter, and everything past your next objective, in its chapter and the chapters after it, is grey and lighter until you point at a row or open it, so how far you've come and what comes next read at a glance. The page head shows normalized Story
completion, and a game with DLC switches journeys there. A stop or place
opens beside the route from 1024px (your next objective until you pick
another), with Record or Edit across from its name, and in a bottom sheet
below, with them at its foot: a milestone with its battles inside,
one line per battle with its verdict, and the battle's full report in the
same place with a way back; a place with its full note, the battles fought
there and the Pokémon found there (read with the Story, so a place opens with
them at once). On the route a place shows only its name, with its battle
count on the right; its note is in its detail. A Gym or the League lists only
its own battles; a rival met on the way sits on the place where you meet
them. While the choice that picks an opponent's team isn't recorded (Blue's
team follows your starter), the battle's report switches between every team
they could bring, starting on the first, and its row shows the range of
verdicts (Strong to challenging). There is no separate list of battles
anywhere.

Where a journey's region has a map (Kanto for Red / Blue, Yellow and Let's
Go, Johto for Gold / Silver, Crystal and HeartGold / SoulSilver, Hoenn for
Ruby / Sapphire and Emerald; a region joins when its map is drawn), Map and
List switch Story between the same journey on the map (`RegionMap`) and the
route, the choice kept on the device. The switch stands beside the Story's
count on a computer and in Story options on a phone, so the map gets the room. Until you pick one, a journey whose
map is drawn in the charted look (Red / Blue and Yellow so far) opens on the
map, and the others open on the list (#698). The map is Voydex's own drawing, kept in code
(`src/modules/reference/features/maps`) and keyed by each location's slug,
and a journey gets it only when the map has every one of its places
(FireRed / LeafGreen wait for the Sevii Islands). One region's games share
its drawing and each shows only its own places. A game that walks two
regions (the Johto games reach Kanto) has them side by side on one map,
joined by the road between them (Route 27 runs from New Bark Town into
Kanto), with a switch on the map's corner that slides from one to the other:
the map opens on the region you are in, and a milestone opened from the
badge row slides to its region. A town is a small round picture (buildings
for a city, houses for the rest), blue once you've passed it. Each region
gets one map for each generation (#690), drawn in the charted look, and
Kanto of Generation I (Red / Blue and Yellow) is the first. It sits on the
squares of the region's in-game map, and its land is that map's own
background with the roads taken off, nothing added or moved. The towns,
places and roads are that generation's own. On it a town is a block, big for
a city, white with a grey edge until you've been there and blue after, a road is grey until
you walk it and ends at a town, a way over the water is dots, Viridian
Forest is an area, and your partner stands where you
are, as in the games: in a town in its picture's place, on a cave's mark, in
the middle of a road. Red is only what is open. Your next badge waits on the
corner of its town. Every road starts and ends where it does in the games, and
the square two roads turn on belongs to one of them (`corners`), so the other
stops straight at its edge. A road is one width whether grey, walked or open,
and each colour's roads are drawn as one shape, so no line shows where two
meet. A place entered through a town (the S.S. Anne in
Vermilion City, the Safari Zone in Fuchsia City) has no mark of its own: the
open town lists it under "Access to", and the place opened from there shows
the town under its name, with an arrow back to it. A place with no visit and
no Pokémon of its own opens the milestone that happens there (the S.S. Anne),
but a Gym is not listed, since its badge stands on its town. An Underground
Path is entered from both routes it joins (`alsoInside`): both list it, both
are red while it is open, and the arrow goes back to the one you came from.
Only a place with its own
ground (a cave, a forest, the Power Plant, the Seafoam Islands) has a mark.
A place on the map stands for the place, not for one time the story comes
there: opened from the map, a place the story comes to more than once
(Route 1, four times) lists every visit in order under "Visits", numbered,
the ones behind you in blue and the next one marked "Next", with the battles
of them all. A row of the list is one visit and opens that one.
The other maps keep the first look until each is drawn again. The Milestones
button on the map's corner, off at first and kept on the device, puts the
story on the drawing: each place's milestones as marks in a white pill, every
one the same small size, a badge told by its picture (a choice or a
legendary you may skip has no mark). On a charted map a mark is round, as a
badge is, on the map itself: white with a grey edge ahead, your next one
edged blue, and solid blue once recorded, so what is done reads as strongly
as a town you've been to. A place with several (a city's Gym and its tower)
joins them in one thin capsule in the road's colour, blue once you've been
there, so they read as one stop. The mark you opened
stands over its neighbours. Off, a place's panel and the list still name
them.
Names are off at first, so only where you are, the open place and a lit one
are named; the Names button on the map's corner shows every name, and the
device remembers it. On a charted map a town's name stands over it unless
another place is in the way, and the drawing leaves room at its edges, so no
name is cut. A cave at the end of a dotted way (Cerulean Cave) opens alone:
only the cave turns red, not the way to it. A cave with two mouths (Diglett's
Cave) shows a faint dashed line between them while it is open, for the
tunnel. At a phone's width the two buttons are icons (a flag,
a tag). Pointing at a place shows its name and nothing more: what happens
there is in the list and in its panel. A road's name stands over it, and
under it where the map's buttons would cover it. The open road is the road
itself in red where it was grey or blue, ending flush where it meets a town
or another road, with no glow round it: a soft shadow along a road is only
for the pointer. Roads and places you've passed are blue, a tunnel is
dotted, and your first team member stands where you are (your next
objective's place). A road, a town or a cave opens the same detail the list
opens, and so does a mark; the open town lists what it gives access to (its
tower, its Safari Zone) in its detail, each a row that opens. The map stays
on the story: where a
Pokémon is found is not asked here. Below 640px of room the map keeps its
size, opens centred on where you are and drags, with a button back to you.
Below 1024px no panel stands beside the map, so the story's steps stand
under it as a row of cards in the list's order, choices and legendaries you
may skip included, and the map is kept short enough for both to fit the
screen. The row opens on your next objective, a swipe settles on a card and
the map moves to where it happens, and a card opens its milestone's sheet.
Recording a step moves the row on to the next objective.
From 1024px a map that opens first (Red, Blue and Yellow) has the list
beside it, with no Map and List switch: the list on the left, the map on the
right, following the scroll. A step or a place, opened from the list or the
map, stands where the list was, under "All steps", which leads back to the
list where you left it (or to the row of a step reached another way, in the
middle of the screen). The row you come back to flashes the blue ring of
every landing. A step has two arrows beside it
that name the steps before and after, in the list's order, places too
(#725). The list holds no open step at first,
so your next objective has its Record on its own row, a round check that
records it at once (recording with your team is in the opened step), and
recording there keeps the list. Pointing at a row, or moving the keyboard onto it, draws its
place on the map as the open one, and pointing at a place on the map lights
its rows in the list. A map still behind the switch keeps the panel beside
it, which starts with two buttons that name the steps before and after, in
the same order, and from a place the map opened there is one, back to the
step you were on. The panel beside the list (a game with no map, or List
picked) starts with the same two buttons. Below 1024px they are the last
row of the step's sheet, each on its side, under Record on a milestone. On
a phone the ways go over the places its list folds away.

A step of the story and a place on the map share one layout (what happens
there, its battles, the Pokémon found there) and read apart by their head
(#725). A step is a row of the list, or one the arrows reach: a milestone
wears its marker and a place its tick, which ticks from there as on its
row. A step opens nothing else (chosen 2027-01-02: a second level inside a
step was too much, and the arrows and the map already reach those places).
It has no Access to list and no button back to a town. Under its name it
says the town it is inside as plain words ("In Celadon City"), and a step
the map draws itself has "See on the map" while the list stands in the
map's place: the map comes with that place drawn as the open one, beside
the step from 1024px and with the sheet closed below it. A place the map
opened wears the pin, has no arrows and lists the places entered through
it under Access to. One of those, opened from its town, has a round way
back to the town where its mark would stand, and says where it is under
its name. Overview's milestone sheet has no arrows.

Story holds story beats, not one milestone per battle. A beat is a required
visit where the story stops you: a Gym, trial or League match; a confrontation
with a named boss (Giovanni's hideouts, Mt. Chimney, the Galactic HQ, Lysandre
Labs, the Mossdeep Space Center); the legendary the story forces you to face
(Spear Pillar, the Cave of Origin, Ultra Space); or a landmark event (S.S. Anne,
the Burned Tower, the Iki Town festival, waking Rayquaza). Rival fights, admin
fights and grunt raids never make a beat of their own. A battle fought at a
beat's place belongs to that beat (Blue in Oak's lab on Choose Starter,
Jupiter in Eterna City on Forest Badge, Hugh at the Driftveil tournament on
Quake Badge). Every other battle sits on the roadmap itself, on a step of its
own right after the place it is fought at (Red / Blue's rival on Route 22,
Silver at Cherrygrove, Ho-Oh at the Bell Tower), shows on that visit of the
place and no other, and counts toward the next required beat (past the last
one, the next beat of any kind, as Tapu Koko after the League). A battle step
that doesn't follow its place is a place on the route of its own (Petrel at
the Radio Tower, before Silver in the Underground). Overview's badge
case keeps the game's badge order even where the walkthrough reaches the gyms
in another. A beat with no fight of its own never carries later battles, a
rematch is never a Story battle, and a character fought twice before one beat
is one opponent with a battle each time.

Every story chapter says what it is to the journey (`chapter_kind`): main
story runs to the credits, the League included; post game continues after
them; side content hangs off the route and never counts. A beat is required
when the credits need it; what comes after them is optional, except Johto's
Kanto badges through Red, the game's second half. Chapters played beside
each other in any order (Scarlet / Violet's three paths) are flagged
(`plays_in_any_order`) so Story draws them as forks that join back. A
side-content beat says what opens it (one `opens-after` prerequisite): that
places it on the route after the moment that opens it and never locks
recording. The only beats without one are open from the start (Scarlet /
Violet's shrines).

A legendary the story makes you face is a Boss battle on its story beat.
Optional and roaming legendaries are optional Side Content beats (never
counted), one per legendary and named after it (Regirock, Regice and
Registeel each open after the Sealed Chamber), with its level and the place
it waits at or roams from, so a map can put each one where it is. Where Story already has the place (Ramanas Park, Stark Mountain) or
the choice (Emerald's roaming Lati), the battle sits there. Event-only
legendaries stay out, unless a re-release hands them out in normal play
(FireRed / LeafGreen's island tickets on Switch, Crystal's GS Ball on 3DS); the
seed header says so.

Overview's badge case stamps every Gym badge in its
type and then the League in gold. Alola has no Gyms, so Sun / Moon (7 trials,
4 Grand Trials) and Ultra Sun / Ultra Moon (8 and 4) stamp each island trial
and Grand Trial with its Z-Crystal's picture on its type's wash, as a gym's
stamp wears its badge, a Grand Trial with a gold ring. Stamps carry no
words under them; each names itself to a pointer and a screen reader. A trial that hands out no Z-Crystal (Ilima's
bonus trial) gets no stamp. Recording one stamps it as it does a badge.
Story has no stamp card of its own: its badges are the stops of its list and
the marks of its map.

A stop shows completion state, identity and one quiet line (the date it was
recorded, Next objective, Locked or Optional). The sheet owns where it
stands as one badge (Recorded with its date, Next objective or Locked), the
description, what blocks it (or what opens side content), the recorded
decision, the team saved with it, notes, the battles and the actions, and
closes back to the stop that opened it. It does not repeat its chapter, its
kind (Gym, Legendary) or the milestone before it: the list says them
(chosen 2027-01-02).

**One count.** A journey (one version group: the main game, or one DLC)
counts its required milestones only, and the same count reads everywhere: the
head's ring, the panel's "Milestone 3 of 16", the sheet, Overview's next
objective and the record toast. Required milestones are numbered 1 to N in
Story order; an optional one has no number and reads "Optional" (its marker
shows who waits there, greyed, or its type's icon).

Explicit prerequisite relationships determine what blocks recording. Story
order is the order you play, except in an open-world game
(`reference.version_groups.is_open_world`, set for Scarlet / Violet), where it
is only a suggestion. Nonlinear games never receive an action that invents a
linear path.

Important milestones can optionally support team snapshots:

- Gym leaders.
- Rival battles.
- Elite Four.
- Champion.
- Major bosses.
- Final story milestones.

Snapshots must be optional. Users logging already-completed games should be able to bulk-complete milestones without being forced to attach snapshots.

Selecting a milestone changes only its detail. `Record` is the routine action
and is a moment in History (the moment rule). When required or story-unlock
prerequisites are missing, the milestone is locked and names them. Decisions
may remain `Not recorded` for forgotten or imported history.

Important milestones may separately offer `Record snapshot`. That deliberate
path creates one History event with the current Active Team snapshot. Recording
it again replaces that event's snapshot rather than creating another event.
Ordinary completion does neither. `Mark incomplete` is an explicit correction:
derive every currently completed transitive dependent connected through
`required` or `story-unlock`, preview the complete affected milestone and
recorded-data set, and require one confirmation. One atomic write then removes
those completion rows and their milestone-owned notes, decisions, History
events, Team snapshots, and snapshot moves. Suggested dependencies and
unrelated branches remain unchanged. The database must recompute the impact and
abort a stale confirmation rather than delete a set the user did not review.
Focused milestone editing uses a compact Dialog on desktop and a bottom Sheet
on narrow Play layouts. `Mark incomplete` uses a desktop confirmation Alert
Dialog before the correction is submitted.

**Catching up in a linear game.** Recording a milestone also records the
required milestones and choices (Choose Fossil) before it that are still open,
by default: its detail
says so ("Recording it also records the 3 before it"). Only your next step
wears the red Record. One further on has a quiet Record, on the map's panel
and the list alike, that asks first and says how many ("Record 4
milestones?", Cancel or Record 4), and the Record arrow
offers `Record only this one` for the rare out-of-order case (a choice
milestone's form asks in its place, with `Also record the N before it`, ticked). One database call
records them all; only the milestone you picked becomes a moment, the earlier
ones get no moment or note, a choice's decision stays `Not recorded`, and an
optional milestone that isn't a choice is never recorded this way. The toast's Undo clears the whole set. `Mark incomplete`
likewise offers `Also clear the N after it`, ticked (every milestone recorded after
it in Story order), and its preview lists the whole set before the one
confirmed write. Open-world games do neither.

Story progress rows should track milestone completion. If a milestone has a player decision, such as a starter choice or fossil choice, the selected option should be stored separately from simple completion.

Absence of a progress row should mean incomplete by default. The app should not need to pre-create every possible progress row for every play.

## Pokedex Progress

Pokedex progress is tracked per play.

Product rules:

- Completion is species-level.
- Seen/caught states are supported.
- Optional DLC Pokedex scopes are controlled by play settings.
- Optional Pokedex scopes are controlled by play settings.
- Optional Pokedex entries are controlled by play settings.

Pokedex progress is stored per play and species. Reference Pokedex definitions and entries decide which species count for each game/content scope, including optional DLC, National, and special Pokedex scopes.

The focused tracker presents one named Pokédex at a time and keeps its selector
as a prominent orientation element. Do not merge overlapping Pokédexes into one
raw count. Because state is stored per Play and species, changing one species
updates every applicable Pokédex view containing it.

Each entry is a card in the collector card's shape, so a row stands level
whatever its states: caught in its type's colour with the Poké Ball, seen in
white with the eye and nothing behind the picture, missing as a dashed
outline round the silhouette. Its number sits on the top line and the card
shows the species' name, wrapping to a second line rather than cut; a form's
own name ("Galarian Slowpoke") shows on hover, as in the Team Planner. The
whole card is the button that marks it, named by its form where it has one
("Mark Galarian Slowpoke as Caught"); it pops when marked and settles back
when unmarked, and it never tilts. Search still finds an entry by its form's
name.

Marking is silent, so a run of ticks stays quick. Taking a mark away never
is: a tap that clears a Pokémon ("Caterpie unmarked"), one that marks a
caught Pokémon Seen ("Caterpie set back to seen") and a range's Mark all or
Unmark all ("28 unmarked in 001 – 060") each show a toast with Undo. Undo
puts back what was recorded with the days the Pokémon was first seen and
caught, and clears what had no mark before. There is no confirm dialog. A
range's Unmark all waits behind its More button, never beside Mark all.

Use one purpose-built scope overview band for orientation. When multiple named
completion-relevant Pokédexes apply, use the shared Navigation Menu at content
width, preserve selection in the route, close it after selection, and show each
choice’s name, entry count, and Pokédex kind without adding search.
Browse-only local Pokédexes covered by the active aggregate scope do not appear
as peer destinations. Expose them through an optional Select control in the
entry-filter row; filtering preserves the parent scope’s numbering, summary,
route, and completion denominator. An adjacent information action explains
that these local scopes do not count separately. When only one independent
scope applies, show its name and entry count without an inactive menu or
redundant kind metadata. Keep orientation
and the continuous progress sentence on one responsive row, followed by one
full-width progress rail. Do not add a decorative icon, eyebrow label, internal
divider, or `All Pokédexes` pseudo-scope.

For the active Pokédex, show one continuous
`Caught · Seen · total · percentage` progress readout with the normalized
percentage inline in the same summary sentence. Completion-relevant scopes use
only included entries as their denominator and label the percentage
`Completed`. A browse-only local filter never replaces or recalculates the
aggregate completion summary. Use primary emphasis for the
Caught number, the established Seen-species secondary color for the Seen
number, and normal foreground for the total and percentage. Caught is the only
bold metric; Seen, total, and percentage use regular weight above a slightly
thicker-than-default progress rail. Do not divide those values into Story-like
metric tiles. Support search, state
and required/optional filters, Missing filtering, fixed Pokédex-number order,
and responsive Grid/List views using the established shared control sizes and
Button Group treatment. Keep Search and filters in the browse-control row, and
place the compact Seen/Caught mode and Grid/List groups together as actions in
the entries Card header. Prefix the Seen/Caught group with the non-interactive
label `Mark mode`.
Grid is the desktop default and presents five or six compact species entries
per row at wide Play widths. List is the narrow-screen default and is a
separate flat, full-bleed divided data list rather than a horizontal Grid Card.
It uses the entries section's full content width without a nested Card border,
radius, or side gutters. Each row shows number, framed portrait, name,
exact-generation types with visible names, explicit Seen/Caught status, and
the separate Codex action. Keep Active Team membership out of this browser
because it belongs to the Team workflow. Spread these desktop columns across
the available width rather than clustering metadata at the right. Seen and Caught rows use their matching
translucent state background without a state border color. Both presentations
use the shared actionable-row hover surface. A shared
`Seen`/`Caught` Button Group chooses the action applied by selecting a species
Card. Selecting Caught always includes Seen. Toggling off the active Caught or
Seen state returns the species directly to Missing. Otherwise, the selected
mark type overrides the Card's current state: Seen changes Caught to Seen, and
Caught changes Seen to Caught.
Absence stays an internal `Missing` state represented by the neutral base Card;
it may be filtered but is not a visible Card status or update action. Seen uses
a stronger secondary surface and Eye icon, while Caught uses the established
primary selected surface and Poké Ball icon. Each shadowless Grid Card keeps one
bottom-aligned footer with number and name at the left and the separate Codex
action at bottom-right, while the state icon stays at top-right; every
List row keeps the same action in its trailing column, so navigation never
triggers a progress update. Keep the filter toolbar stretched across the
available width, let search absorb width changes, and show the visible-entry
count immediately beneath it.

For an initialized known-zero scope, absence of a progress row means the species
is neither Seen nor Caught. For an imported scope with unknown coverage,
knowledge state must keep absence as `Not recorded` until the player initializes
or deliberately reconciles the scope.

`Catch up Pokédex` supports `Record what I know` and a reviewed `Completed this
Pokédex` proposal. Normal `Mark multiple` selects Seen or Caught and exact
species, previews every change, and applies the batch atomically. A future
reviewed clear-progress action may return exact species to the internal absence
state without exposing `Missing` as a routine status option. Do not accept only
an overall in-game count. Pokédex progress never creates History.

## Collectibles

Collectibles are game-specific groups with interactions determined by their
tracking definition. The focused area uses a family-grouped list-detail
workspace on desktop and a group-list-to-focused-detail flow on narrow screens.
Hide a redundant group navigator when only one group applies.

Show normalized page-level completion across active groups. Each selected group
owns its native collected/total and remaining counts, percentage, completion
context, and tracker. Play settings own which supported groups contribute.

The head of each group also says, in one line led by `Reward`, what completing
the whole group earns in that game (the Pokémon, move or encounter it unlocks).
The line comes from `tracking.mainline_collectibles.reward_summary` and is
written in Voydex's own words.

Identifiable-entry groups use searchable and location-filterable rows with a
direct collected control. They support canonical-order and location sorting.
Group-level inclusion is not repeated on every entry. Routine changes never
create timeline events.

Imported progress supports exact-entry recording, an honest count-only total,
or a reviewed complete-group action. Count-only state must not assign arbitrary
entry identities or claim which locations are missing. When exact entries are
also known, distinguish the reported total from the identified subset and
require reconciliation before fully exact tracking. Quantity-only definitions
use a native count tracker without requiring fabricated entries.

Normal `Mark multiple` chooses Collected or Not collected, selects exact
entries, previews the change set, and applies it atomically. Avoid an immediate
filter-dependent `Mark visible collected` action.

Within initialized exact tracking, absence of an entry-progress row means
uncollected. Imported uninitialized or count-only groups preserve `Not recorded`
semantics through their group knowledge state. Collectible completion is
derived from selected game/optional-content scopes, per-Play group selection,
the group's tracking mode, and recorded progress.
