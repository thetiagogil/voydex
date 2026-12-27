# Plans

This is the Plans part of the [Feature Contract](../feature-contract.md).

## Plans

Team plans are separate from plays.

As built (v3):

- **Team Planner** (`/app/planner`, a saved Plan at
  `/app/plans/plan?id=`, `?vg=` for the game and `&version=` for its
  version): pick a version in the path's picker, fill six slots from its Pokédexes (one range
  per Pokédex, a Pokédex filter, search, Fully evolved only, type dots; each
  species in its Pokédex form, then every other variant the group has beside
  it, as Galarian Articuno beside Articuno with The Crown Tundra; a variant
  only a transfer brings in shows its "!" like any Pokémon only from outside
  the game; where the Pokédex names no form and the game never has the
  default, the variant leads, as Hisuian Typhlosion in Legends: Arceus; what
  the group hands out beyond the Pokédexes listed comes last, one "Also in"
  range per group that does, as The Indigo Disk's treat legendaries or
  Perrserker in Scarlet / Violet, led by the form the game gives, with a
  note of what they sit outside of ("outside the Pokédex", "outside the
  Sinnoh Pokédex" where the National one has them, "only in the National
  Pokédex" where several Pokédexes are listed, as in X / Y) (the
  National Pokédex is never listed, so a game that has one puts there what
  it gives outside its regional Pokédex, as the birds that roam Sinnoh in
  Platinum or Latias in HeartGold); what only evolves or hatches from a Pokémon the game never gives
  stays out), drag to swap, Random
  and Clear, and open a slot to set its note (its role, or why it's there; Plans keep no separate roles) and build (the sheet keeps its edits until Save, and closing with unsaved ones asks "Discard your changes?"; on a locked Plan it only reads, with Unlock to edit) (ability, nature,
  gender and held item where the version group has them, four moves it
  learns), in the same sheet and fields as your team's, with its battle forms
  in a menu in the head. Team check says whether the team can be built in one save and
  reads its defensive matchups from its types. Its **Story battles** view
  runs the Plan through every battle of the game's main story (and of the
  expansions it includes) with no Play: each Pokémon joins at the first place
  the roadmap reaches where you can get it, once the game lets you (Surf, a
  rod, a swarm, a raid den's stars, the badge to catch that level, luck and
  waiting aside; a legendary from the stop where Story has you battle it, or
  the one set for it; a roaming one from the stop that sets it free), evolves and learns as the level
  allows, uses the Plan's moves once it can know them, and fights at their
  team's average level, or 2 or 5 above. It is never below the level you catch
  it at, and one caught more than 15 levels above the highest your team has
  been waits until your team is that close. A Plan's slots are no battle
  order, so where the first one there doesn't make a battle Strong, it tries
  each of the others first and keeps the one that clearly does better, named
  in the report ("Best with Kirlia first"). A Play keeps its own order. It lists the battles as
  Strong, Balanced or Challenging, as Story does. It opens each one's report, and "Who does best where" shows how
  many battles each Pokémon fights, in how many it is the best pick, and in how
  many it is Strong, Even or At risk (each count opens who those battles are
  against, and where), which ones you only get after the Story ("Only
  after the Story") or for its last half ("Late", only where Voydex is sure
  when you get it), and the five
  attacks nobody has that would help most.
  A choice the team doesn't settle counts as its hardest side, and a Pokémon
  whose place the roadmap never reaches is named and left out. While you pick, the team follows you: once the band scrolls away, the game's cover, the Plan's name, the six slots as small Pokémon (one opens its slot; in the middle of the bar from 1280px) and Save dock to the top edge. On a phone the team stands three across. The list to pick from shows each Pokémon's art, its species name and its type icons, with no number (a form's own name shows on hover and is read out), so a whole Pokédex reads at a glance: four across on a phone, as many 104px tiles as fit from 640px. A locked Plan has no list to pick from: under the team it shows the one tip, and its Team check opens in the sheet, as an unlocked Plan's does. Among what it checks: two
  Pokémon a save hands out only one of block the team, whether a one-per-save
  gift and what it becomes (Kubfu and either Urshifu, one Calyrex, each
  legendary bird of The Crown Tundra) or an either-or pick (Glastrier or
  Spectrier, Regieleki or Regidrago), from `reference.pokemon_availability_groups`.
  It reads each planned form, so Articuno and Galarian Articuno are checked
  apart. A new Plan has no title yet:
  Save Plan asks for its name and writes it; a new Plan is kept in this
  browser until saved. A saved Plan shows its name; tapping it, or Rename in
  its "⋯", renames it without Unlock, since the lock guards only the team
  Plays compare against. A Plan is a team, so it keeps no challenge rules or
  tags: those belong to Plays (and rule sets to the Library). Share (beside
  Save on a new Plan, in the "⋯" of a saved one) gives a team link
  (`/team#…`, below) of the team as it is now, its moves and build included
  (its notes stay yours). Pasting one in the same dialog, a Play's or a Plan's, makes a new unsaved Plan on
  its version. The two kinds of Plan link from before still open the same
  way: the one you can read
  (`/app/planner?version=scarlet&team=koraidon,skeledirge`) and the one with
  the team as a code after "#plan=". Switching game carries the team over, unsaved edits included, as
  the new game can have it: a Pokémon it doesn't have leaves the team, and
  one that stays loses what the game doesn't offer it (an ability, held
  item, nature, gender or a move it can't learn there). A Plan with a team always asks first ("Switch game?"), listing each Pokémon with its picture under "Leaves the team" or "Loses part of its build"; the switch waits on a save. A followed Plan opens locked ("Locked: used by 2 Plays."): its first edit asks "Unlock this Plan?", saying that a save changes how each Play compares with it, and its game stays the same while Plays follow it. See Plays in its "⋯" menu lists each Play with its current team; a card opens the Play. While a switch is checked and opens, the page stays as it was, with no spinner, until the new game's Planner replaces it.
- **A shared team** (`/team#…`, #271): the page a team link opens, for anyone,
  with no account and without opening the app. It shows the game and each
  Pokémon with its form, types and moves, and all its sender recorded: a Play's
  team has nicknames, levels, shiny, Poké Balls and Tera Types on top of the
  ability, nature, held item and gender a Plan has too. What wasn't recorded
  isn't mentioned. The team is laid out as the Roster's is (see
  [Team](./team.md)): Compact, with every build and move written out, or
  Comfortable, a card each, six across from 1024px. It opens on Compact, since
  a link is for reading the whole team, and keeps the choice on the device. A
  phone has the cards alone. Pressing a Pokémon opens its sheet: who it is, its
  moves, then its details. Import as a Plan opens the app and saves the team
  there as a new Plan ("Shared Shield team") for its version, never over
  another and never linked to whoever sent it. A Plan keeps what its game's
  Planner can have: its moves, abilities, natures, held items and genders. The
  import says how many Pokémon, moves or details it left out, a form a Pokémon
  can change to comes in as its own species' form (Heat Rotom as Rotom), and
  nicknames, levels and the rest stay on the page, since a Plan has none. A
  link cut short, changed or made by a newer Voydex says so. The whole team is
  in the link, after the "#", so no server ever sees it: each Share is a copy
  of the moment, and a later change needs a new link. The format
  (`team-share-code.ts`) starts with its version, holds ids that never change
  meaning, and takes about 24 letters for six Pokémon, 80 with their moves and
  150 with full builds. A new version of it must keep reading the old ones.
- **The Planner** (`/app/plans`, titled "Planner" as its tab is, #479):
  every Plan as a card to pick from, team first so it never reads as a
  Play: its six Pokémon three by two in square slots, straight on the card
  (open slots dashed), then its name on one line (a long one ends in
  "…"), then one last line: the version it is for as a small
  tag (a small cover and the short name), how many Plays use it at the
  end ("Used by 2 Plays", nothing when none does) and the card's "⋯"
  after it. A card under 280px wide (three across on a tablet) shortens
  the count to "2 Plays". A card under 224px wide (two across on a phone)
  sets "Used by 2 Plays" on a line of its own over the game's, which
  keeps the "⋯" beside it, and lets the name take a second line. The
  Team Planner counts them in the same words ("Used by 2 Plays. Saving
  updates their comparison."). Two across on a
  phone, three from 768px, four from 1280px.
  They are filtered by version and sorted by
  update, name or game; New Plan asks for the game first, on New Play's card
  and cover shelf ("Which game is this Plan for?"); Plan a team opens the
  Planner on it (on that version, for a game with two: you play Scarlet,
  so the Plan is for Scarlet). Plan a team from the Codex or a Play
  already knows its version and skips the shelf. Archived Plans leave the list for their own (`?view=archived`, behind "Archived · N"), as archived Plays do. Each Plan has one "⋯" menu, on its card and in the Planner, grouped by what each action does: See Plays and Share (on a card it shares the saved six straight away: the phone's share sheet, or the clipboard on a computer); then Rename and Archive (or Restore); then Delete; Archive in the Planner waits until unsaved changes are saved or undone. An archived Plan doesn't open: its card stays shut, its link leads back to the archived list, it keeps its Play links, and the save refuses it until it's restored.
- A Plan is for one version, as a Play is (#225, made simpler in #381): you
  play Scarlet, so the Plan is for Scarlet. The Planner's head is a path,
  as a Codex game page's is: "Plans / Scarlet", the version a quiet picker
  listing every version once, with its cover and generation; the other
  version of the same game keeps the team as it is, another game asks
  first. There is no version control besides it. The Plan saves and
  reopens with its version, stored under that version's game; a Plan saved
  for either version before this opens on its game's first version. While
  Plays follow the Plan its game stays, so the picker keeps to its own
  versions (the step only reads, with why, when there is one). Under the
  path the Plan's name, then Share (a new Plan) or its "⋯" (a saved one)
  and Save at the row's end, the main action last as New Plan on Plans; on
  a phone Save (or Unlock) is on the red bar where Plans has its "+". The
  version's own exclusives need nothing, and the other version's read
  "Sword only: trade for it" on the tile and as one Team check step. Any
  Play of the game can follow it, and a following Play checks the Plan
  against its own version (#23). A Plan made from a Play, the Codex or a
  share link opens on that version. A team every Pokémon of which can be
  caught in one save reads "All catchable in one save". Plan Detail,
  Create Play from a Plan, cloning, drafts and the Game List below are
  accepted but not built.

The V1 standalone Plans family has three responsibilities:

- Plans Hub contains two obvious URL-backed sibling views: Team Plans, the
  default reusable-plan library, and Game List, the independent game-intent
  library. Each keeps its own controls and results rather than mixing records
  into one feed.
- Create Plan collects only game, editable suggested name, applicable optional
  content, and source context supplied by Codex or a Play. It creates a Draft
  and opens Plan Detail rather than asking the user to build a team in a modal.
- Plan Detail owns reusable target authoring, setup, checks, lifecycle, Play
  usage, and Create Play from Plan. Team owns the contextual automatic
  comparison for one linked Play and provides its compact Play-level entry.

Plans Hub summarizes game identity, lifecycle, up to six ordered target
positions, target count, relevant optional-content or
organization context, updated time, and linked-Play count. Archived Plans are
excluded from current work by default but remain readable through explicit
status filtering. Normal results open Plan Detail and do not expose inline
member editing, delete, lifecycle mutation, adherence, or Team scoring.

Plans reuse the Plays family where the task is equivalent: the shared centered
canvas, plain heading and one Create action, visible Search/Status/Game/Sort,
More filters with URL-backed chips, explicit Load more, and one cover-led result
per row in a responsive single-column library. Plan rows substitute lifecycle,
up to six ordered target positions, capacity/check context, organization,
usage, and
recency for Play Journey, actual Team, and Progress. Create Plan reuses Create
Play's focused contextual surface but remains one step. Plan Detail reuses the
responsive cover/identity/action Header structure without adding Play Hub tabs.

Game List records one explicit intent and optional note per game. It supports
Want to Play, Planned, Playing, Completed, and Skipped; game search; status and
generation filtering; and recent-update, name, generation, or status sorting.
Rows show game identity, intent, note preview, updated time, and quiet Plan/Play
counts for navigation. They may start canonical Create Plan or Create Play
flows without changing intent automatically.

Plans should support:

- Planning a team before a play exists.
- Planning target/final Pokémon.
- Planning optional content scope such as DLC availability.
- Required target forms plus optional notes, abilities, natures, held
  items, gender, and moves.
- Creating a play from a plan.
- Keeping the plan as a persistent reference after a play is created.

Creating a play from a plan should not auto-fill the active team. The play starts with an empty current team, and the user can add planned Pokémon into the play when they are actually obtained.

Creating a Play from a Plan keeps the game and source Plan visible in the
accepted Create Play flow. The Plan's optional-content scope prefills the
Play's enabled content; the normal game-aware Completion Goal recommendation
then decides how that content participates unless the user customizes it.
Plans keep no Rules or Tags, so a new Play starts with none from its Plan.
The copied values become independently Play-owned after creation: later Plan edits do not silently synchronize into
the Play, and later Play Settings edits do not rewrite the Plan.

The Play, its initial settings, copied content, and focused Plan link are
created atomically. The Plan
remains reusable, and the actual Active and Reserve Team positions remain
empty. A failed operation must leave no partial Play or Plan link.

The authored Plan is never changed automatically to match the actual Team.
Adding an unplanned Pokémon changes only Play-owned Team state. Plan targets,
forms, preferences, and notes change only through an explicit Plan edit;
unlinking a Plan from a Play does not delete the standalone Plan.

A Plan contains one to six ordered targets. Species and form are
required. Ability, nature, held item, gender, and up to four moves are optional
constraints; level and ball are not part of V1 comparison. There are no
alternate targets or manually maintained Plan-member-to-Play-member links.

A play has one focused linked Team Plan. The comparison is computed at read
time and never writes progress state. Matching is deterministic and one-to-one:
exact species/form wins first, then alternate form, earlier or later evolution,
and another branch in the same evolution family. Active and Reserve members
receive full build comparison. Retired and replaced records establish only
that the planned family was previously used; hard-deleted members are absent.

The contextual Team Plan view remains inside the active Team tab and presents a
compact `planned Pokémon → computed status → matched Play Pokémon` list.
On desktop, selecting a row updates a persistent comparison panel beside the
list. Tablet and phone open the same focused comparison in a sheet. Accepted
statuses are `Exact match`, `Build differs`, `Alternate form`, `In progress`,
`Evolved beyond plan`, `Branched evolution`, `Previously used · retired`,
`Previously used · replaced`, and `Not found`. Unplanned members are summarized
only; they are not displayed as inspectable comparison rows. As built, the
view is the Plan's targets as cards and each opens the comparison dialog; the
phone layout is described in the [Play Hub](./play-hub.md) contract.

Editing a reusable Plan outside a Play warns when multiple Plays are linked.
Editing from inside a Play clones the Plan and relinks only that Play before
applying changes. V1 comparison itself is read-only and exposes no manual
association controls.

Standalone Plan Detail uses one to six ordered target rows. Each member owns a
required species and form plus optional role, nature, ability, held item,
gender, four ordered moves, and notes. Add, edit, move, swap, and remove actions
are atomic and provide a keyboard alternative to drag and drop. Reusable edits
disclose every linked Play that may be affected but never change an actual Team
member.

Plan checks warn about game/content availability, invalid persistent forms
and reuse policy. They do
not produce a completion percentage or overall score and do not block creative
planning unless the underlying identity or ownership is invalid. Plan notes
and optional content remain separate editable responsibilities.

Draft means the Plan is being explored; Active means the user keeps it as a
current or reusable Plan. Both are editable and may create a Play. Archived
Plans remain readable with existing Play links intact but require explicit
reactivation before editing or creating new links. Deleting a Plan is a guarded
separate action: it never deletes linked Plays, actual Team members, Progress,
or History, and must fail without partial detachment if those consequences
cannot be preserved safely.

Standalone Plan Detail lists every linked Play with a concise comparison
summary and can enter that Play's comparison context directly. `Link to existing Play` offers only
owner-scoped Plays of the same version group (either game) and no other focused Plan.
Linking changes no Team member and stores no member association.
