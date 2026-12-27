# Play Hub

This is the Play Hub part of the [Feature Contract](../feature-contract.md).

## Play Hub

The Play Hub is the central workspace for a play.

The Play Header owns an adaptive, Play-wide Next Step action region. On desktop
it sits to the right of cover art and Play identity; on smaller screens it
stacks within the same header before the tabs. Do not repeat it as a separate
Overview banner. It shows one primary action and no more than two secondary
actions based on lifecycle and recorded data. An imported playing or paused
Play begins with `Add current team`, then promotes Story position and configured
progress as earlier actions are completed. Once enough baseline context exists,
the region evolves into a normal Play-wide action or compact utilities. Actions
specific to one Hub area remain inside that area.

Routine Play status transitions also remain available from the persistent
Header. Use contextual actions rather than a raw status dropdown: Start or
record a historical completion from Not started; Pause, Complete, or Abandon
from Playing; Resume, Complete, or Abandon from Paused; and Reopen from
Completed or Abandoned. If the adaptive Next Step promotes the same status
action, reuse or emphasize that action rather than showing a duplicate primary
CTA. Date and confirmation behavior is shared across placements.

Reopening a Completed Play is continuation, not correction. Preserve any
recorded completion date and show it as `Previously completed on ...`; do not
rewrite Progress, completion settings, or History. A completion recorded by
mistake is handled through `Correct recorded status`, which explicitly clears
the false completion date.

Start and Mark completed use focused date confirmation. Start defaults the
started date to Exact Today; Mark completed defaults the completion date to
Exact Today. Both allow another Exact date, Approximate knowledge, or `Not
recorded`. Historical `Record as completed` defaults to `Not recorded` rather
than Today and accepts optional started-date knowledge. Pause, Resume, and
Reopen are quiet immediate actions. Abandon uses a concise confirmation and
creates no abandonment date. Every transition is atomic and leaves Progress
and History unchanged.

The Play Header center keeps a stable hierarchy: Play name; lifecycle and game;
available region and generation context; conditional trainer, date, and
playtime facts; then a concise completion goal/state and defining challenge
rules. Do not show empty metadata placeholders. Completion may show zero for a
genuinely new Play, but an imported Play with uninitialized progress must show
`Progress not recorded` instead of a misleading percentage. Team counts,
detailed Pokedex counts, general tags, notes, and platform remain in Overview or
their owning detail and Settings surfaces.

It should summarize:

- Play metadata and status.
- Pokémon team preview.
- Story progression.
- Collectibles.
- Pokedex progress.
- Completion.
- Timeline highlights.
- Selected optional content such as DLC.

The current Play Hub is a tabbed workspace. Focused deep routes may be added when
a real workflow benefits from its own URL; do not create or link empty routes
for tab shells.

Current Overview direction:

- The top play section is context, not the main workspace Card.
- The tab card is the main Play Hub workspace.
- Overview should show Journey Status, Current Team, Progress Summary, and
  Recent History in three permanent cards. Journey Status and Progress Summary
  share one card while retaining distinct qualitative and numeric regions.
- Linked Team Plan context belongs to the Team tab rather than Overview. Keep
  exactly three permanent Overview cards whether or not a Plan is linked.
- Overview remains read-first. Section actions route to or invoke the canonical
  owning workflow rather than implementing a second editor.
- Journey Status shows the current or furthest known Story milestone and the
  next applicable objective when relevant. Numeric Story completion remains in
  the adjacent Progress Summary region rather than being repeated in both.
- Current Team always preserves one fixed six-slot layout. Occupied,
  confirmed-empty, and not-recorded slots use identical component geometry and
  explicit accessible state labels; only their portrait and text content
  change.
- Current Team shows the active lineup only, with a compact positive reserve
  count. Linked-Plan comparison belongs to Team. It does not use an
  Active/Reserve toggle. Recorded members open their Play-owned Team experience
  rather than navigating directly to generic reference detail.
- Team Health belongs in the Team tab until the app has a real analysis model.
- Progress Summary uses only the stable Story, Pokédex, and Collectibles groups.
  Story is always present; Pokédex and Collectibles render only when applicable
  and enabled. Each group shows a progress bar and visible normalized
  percentage, while named child tracks and native counts remain in Progress.
  Each visible row routes directly to its owning Story, Pokédex, or
  Collectibles view; Overview is the only cross-area Progress summary.
- Normalize each child track from its native units, average contributing child
  tracks equally within a group, and average enabled goal groups equally for
  the Play-wide completion result. Tracked-only groups do not affect overall
  completion, and unknown required progress is never treated as zero.
- Recent History shows only the latest three to five meaningful events. Routine
  Pokédex or Collectible updates, corrections, settings changes, and technical
  audit entries do not create preview noise.
- Recent History preserves effective or manual ordering and explicitly labels
  approximate or unknown dates. An imported Play with no Voydex history must
  not imply that nothing happened in the original save.
- Overview previews should summarize real workflows and mature tabs. Do not add
  placeholder cards just to fill space.

As built (#63): Overview opens on the team, as the Play's cards in one row
of six from 768px (on a tablet the cards take their small form, so the
objective under them is on the first screen). A card opens that Pokémon's
Roster sheet over Overview, the first open slot opens Add Pokémon the same
way, and "Open team" is the way to the Roster. Under
it, the journey card: where the objective stands in Story's own words (its
chapter and how far through it, "Next objective · DLC Story 2 of 8", the
count Story's chapter heading shows, so the same progress never reads two
ways), its title, where it
happens in two lines at most, then Record and Add a note, and in the same card (beside the words
from 1024px, under them below that) the game's stamp card with its count, as
a small badge case: stamps without words under them, in even rows of six
(nine where the card stacks from 640px), so a game with seventeen stays as
short as one with eight. Each is drawn a little inside its tap, so two
stamps never touch. Each still says its name to a pointer, the keyboard
and a screen reader.
Recording a gym, trial or League objective slaps its stamp down there, the
page's one badge moment, then the words hand over to the next objective; a
stamp opens its milestone in Story's own sheet over Overview, at every size
(what it asks, its battles, Record or Edit), so closing it leaves you where
you were with focus back on the stamp. A game with no stamps draws no
stamp card. The chapter's count appears once, in the card's eyebrow (the
partner card's "Next" line and the phone's + say the same words). A
milestone's own place ("Milestone 3 of 13") stays on its sheet, and the
toast after Record keeps the journey's count. Then Recent
moments beside the Pokédex card: a ring, caught (and seen, where the Play
tracks it; in a game whose count covers more than one Pokédex the line
starts "All Pokédexes", since the Pokédex page counts each on its own), the twelve newest catches as two rows of small Pokémon (each
species once, drawn as the form its Pokédex shows or its default form;
"Nothing caught yet" until the first), and the way on to the Pokédex. Collectibles are
not on Overview (they keep their own tab). A Play that tracks no Pokédex
draws no card and Latest moments take the row. There is no Progress card.

A brand-new Play opens on this same Overview (#496), its sections in their
usual order and empty where nothing happened yet (Latest moments keep their
half of the row and say "What happens in this Play shows up here."). Two
things are added while it is new. Start here is a small section above the
team with up to three steps (Add a Pokémon opens its sheet over the page,
the others link to the page they are done on), and a step
goes once done: "Add a Pokémon" when a second Pokémon joins, "Mark your
Pokédex" at the first mark (never offered in a Play that tracks no
Pokédex), "Already further in?" once a second milestone is recorded (never
in a Play that tracks no Story). The Pokédex step never stands alone, so a
Play with a team and a Story under way shows no Start here. Its close button
hides the rest on that device only: nothing is saved in the Play. And while
the partner is still to choose (a Play started with Decide later), the
journey card asks for it: in place of Record and Add a note it shows the
game's partners as equal tiles, each with its picture, name and type icons
(a pointer tip names the types). One tap records the partner, and its toast
offers Undo. A game that hands you your partner never asks.

The team's open places read the same on every Play: the first adds a
Pokémon, the rest are plain outlines, and the first place says "Your
partner" while that choice is pending.

On a phone (below 768px, #376) Overview opens on what you do next, and at
390 x 664 Record, the team and the stamp card show without scrolling: the
broken rules when there are any (the head's chip, since the head is folded
there), the journey card with its where on two lines at most and a button
that says "Record" alone (the title right above names the milestone, and a
screen reader still hears "Record Boulder Badge") beside a
round Add a note, the team as one row of six small Pokémon with their
levels (each opens that Pokémon, open slots dashed, the first adding
one), the stamp card standing apart, six stamps across, each a
whole tap, then the Pokédex and Latest moments. While a Play is new, Start
here sits between the journey card and the team, its steps one under the
other, and the first screen holds Record and every step. The computer
layout is unchanged.

The red + on a Play's phone bar does its four things where you are:
Record records the next objective exactly as Overview's button does (the
same moment, toast and Undo, a choice opening Story's form over the page, a
partner still to choose too), Add a Pokémon
opens Add Pokémon over the page, Mark caught or seen searches the Play's
Pokédex by name or number and marks a card with a tap (Caught or Seen,
where the Play tracks both), and Add a note opens its dialog. Each opens
once the menu has closed, so one overlay shows at a time. A mark made there
shows on the Pokédex page behind it.

On a phone (below 768px, #377) Team's Roster shows the six as collector
cards three across from a 360px phone and two on a smaller one (chosen
2026-12-04, after two across since 2026-12-03), each with its name (13px
on a card that narrow) and level whole and its types as marks (a rule a
Pokémon breaks shows on its card), the first open place as the card that
opens Add Pokémon, the reserve as the same cards with one card that opens
Add Pokémon on the reserve, then Past members, folded, as the same cards
in white for the Pokémon that retired or were replaced (each opens its
profile, read-only). The reserve never draws a row of empty places (the
count beside its title says how much room is left) and stays away until
the Play has a Pokémon. The computer's Roster follows the same two
rules, and a Pokémon dragged onto the reserve's add card takes the
reserve's first open slot. Nothing drags on a phone. A Pokémon on
the team or in reserve opens one tall sheet, its name beside the close
and its types and place on the card under it (its species too when it
goes by a nickname), where every fact Edit offers
changes in place and saves at once: its level with − and + (or typed),
its moves, nature, ability, held item, Poké Ball, Tera Type, where and at
what level you met it, nickname, gender, shiny, the Gigantamax Factor and
its notes. A pick saves when it is picked, a typed field when it is left,
a run of level taps once they stop, and the sheet's footer says what
changed with Undo. Evolve is a button in the sheet (it stays open on what it evolved
into), Move shows the twelve slots and moves or swaps at once with Undo,
Change form shows where it has forms, and More holds Replace, Retire, Open in
Codex and Delete record. Its battle forms are a menu in the sheet's head, and
the Z-Moves its crystal gives show under its moves.
Add Pokémon opens on its search with the keyboard up, and once a Pokémon
is picked on its level. The computer keeps the editor.

On a phone Plan and Analysis (#400) carry no page title, since the tab
names them. Plan pins one row under the tabs: which Plan this Play
follows, as a picker showing its name (it lists your other Plans for the
game and Make a new Plan), and an outlined Edit that opens it in the Team
Planner. Under it one line says how many targets are done (you have the
Pokémon the Plan asks for) and how many are on their way (an earlier
stage), the bar filling with the done ones, then the six targets stand as
the Roster's cards, in its grid: always the planned Pokémon, each with one
plain line under it on where you stand ("Done", "In progress", "Other
form", "Not caught"). A target that differs from the Plan wears an amber
mark. A tap opens its sheet: the two Pokémon, where to find it, its
evolution line and what the Plan sets. Outside
the Plan draws only the places that hold a Pokémon (no empty box, on the
computer either), and each opens its Roster sheet over the Plan. With no Plan the row is the picker alone, saying Follow
a Plan. Analysis keeps its one summary line and shows its four grades two
by two, so all four fit the first screen, each row's verdicts and scales
level. The matchup rows are unchanged.

On a phone (below 768px, #378) Progress is for ticking things off while
playing. The Pokédex pins its search and one Filters button under the
title bar and shows nothing else over the list: which Pokédex when there
are several, what to show (All, Missing, Caught, Seen, with the counts),
a local area where the game has them and what a tap marks, Caught or
Seen, all wait in the Filters sheet. While a tap marks Seen, a chip under
the search says so and a tap on it goes back to Caught. Its cards are
three across from 360px wide (two below), as the Roster's cards, each
name whole, so a Pokémon is found by name and marked in one tap after
typing. Each range's Mark all and Unmark all
wait behind a More button. Story opens on the next objective with its
chapter open: it scrolls only when the objective is off the first screen,
then brings it up under the title bar with the stop before it. It folds the places where nothing happens (a place
with a battle, a gift or a trade stays) and shows nothing over the
route: the objective's sheet records it, and so does the red + from any
page. A place's Pokémon beside the route are one line of small pictures,
each once with gifts, trades and Eggs among them, and See details lists
them by way, two across, name and level, a gift's giver and when said
once for the ones that share them. A Pokémon a Story choice offers (a
starter, a fossil, the Dojo's pair) is never listed as a place's gift:
its choice shows it. Which story (where the game has DLC) and every place on the way
are its options, behind one button at the end of the Story, Pokédex,
Collectibles row. On a phone that row is quiet words on a pale-blue band
under the title bar, and a page's one row of controls (the Pokédex's
search, a collectible's picker, an area's way back) joins that band. A milestone's, a place's and a
battle's sheet keeps its name, or the way back, pinned beside the close.
A battle report on a phone keeps the verdict with its one sentence, their
team as one row you swipe and your six rows. The levels, the types none
of your moves reach and the footnote stay on the computer. Collectibles
opens on one line (which collectible, and how much is found, which opens
the reward) and lists a big set's areas with what is found in each, then opens one area
with Areas (back) pinned on top beside one More button that holds Hide
collected, Mark all found and Unmark all. A set of twenty or fewer shows every area on one
page, with no Hide collected. An area is tiles five across where a number or a letter tells the
collectibles apart, rows with a big round tick where each has a place or
something it needs. A single tick shows no toast on a phone (tapping it
again undoes it), and Mark all still does, with Undo. A collectible kept
in one area opens straight on it. Mark incomplete and catch-up recording
are unchanged. The computer keeps its layouts.

The next objective's main button records it in place (v3's
Record): one tap, no form, the moment joins History, the current team is saved
with it where the milestone keeps snapshots, the stamp slaps once and the
toast offers Undo, which marks it incomplete again (the database refuses if
something recorded since depends on it). A choice milestone opens Story's
form instead. `Add a note` keeps a note in History. The partner still to
choose is the one choice recorded in place: its tiles sit in the journey
card, and a tap records it with Undo in its toast.
