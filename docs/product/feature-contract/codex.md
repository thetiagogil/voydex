# Codex

This is the Codex part of the [Feature Contract](../feature-contract.md).

## Pokémon Browse And Detail

Codex Pokémon is a public, species-led reference surface. A Pokémon's entry
reads every changing fact (types, persistent forms, artwork, availability,
Pokédex placement, stats, abilities, evolution, matchups, learnsets, and
Mainline intent) in one explicit **version group**: a base group such as Sword
and Shield, its expansions (The Isle of Armor, The Crown Tundra) included. The
route names the group and the entry keeps it visible. V1 does not require an
account preference or database write for this choice.

Pokémon Browse must:

- keep Search, Generation (the introduced generation, as pills), Type, and
  Sort visible; category and version-group availability filters may follow in
  `More filters`;
- search species name, National Pokédex number, and applicable persistent form
  names;
- default to National number, with Name as the alternate sort, in one plain
  grid that Group can split by introduced generation, by primary type, or by
  category (Legendary, Mythical, Baby, Regular, from the species flags; Ultra
  Beasts, Paradox Pokémon, fossils and starters follow once the reference
  data has them);
- show one equal image-led result per species with artwork, National number,
  name, type, and only a concise form cue;
- open the entry in the first version group of the generation the species was
  introduced in, and expose no inline Mainline mutation;
- preserve URL-backed criteria, loaded position, scroll, and useful focus when
  moving between Browse and Detail;
- append small result batches automatically shortly before the user reaches the
  boundary, with a manual compatibility or recovery fallback when automatic
  continuation is unavailable;
- target a compact multi-column grid, three columns on common phone widths;
- use the shared initial Spinner, filtered empty and clear actions, isolated
  incremental retry, and per-result missing-data fallbacks without Skeletons.

Used, unused, planned, targeted, and never-used Browse filters or overlays are
not V1 requirements. They remain personalization follow-ups; personal usage
belongs primarily to Collection.

Pokémon Detail uses the canonical
`/app/codex/pokemon/[speciesSlug]?game=[versionGroupSlug]` address (a persistent
form as `?form=`), one pre-built page per species. A game's slug or an
expansion's child-group slug in `?game=` moves on to its base group; an
unknown group or species shows the not-found page; a group from before the
species existed moves on to the group it was introduced in. Without `?game=`
it opens the first base version group of the generation the species was
introduced in (a later `?form=` opens where that form can be found). It must:

- have an independent semantic `h1` for National number and species identity;
- retain the active version group while switching species and update the
  canonical route when switching group or persistent form;
- offer one pill per generation, always all of them, disabled where the
  species isn't, each other opening that generation's first group the
  species can be found in; the entry reads by
  generation, and only the learnset picks a group, with a game switch that
  shows but disables a group the species can't be found in;
- retain a searchable, contextual species switcher and direct Shiny artwork
  toggle;
- show a form selector only for persistent forms valid or meaningful in the
  current context, cosmetic ones (Vivillon patterns, Unown letters) included,
  grouped by form class
  (Variants, Forms, Battle forms); battle forms (Mega, Primal, Ultra Burst,
  Gigantamax) join it only in the games that have their mechanic, reading
  where to find and learnsets from the form that reaches them; Where to find
  lists each game's places in story order under its ways, with how the
  Pokémon is met there, at what level and for what price; a game whose
  map is drawn (Red, Blue, Yellow and the Let's Go games on Kanto's, the
  Johto games on Johto's with Kanto beside it, Ruby, Sapphire and Emerald on
  Hoenn's) offers See on the map, which opens that map in a sheet with the
  Pokémon's places lit and listed under it by how it is met, each one
  showing its place on the map when picked (the map's switch between two
  regions counts the lit places of each, and a place picked in the list
  slides the map to its region); a place's tip on that map says how the
  Pokémon is met there;
- organize reference content as identity/context, overview, evolution/forms,
  selected-game availability, type matchups, learnset, and Pokédex placement;
- show the evolution methods the open game has and no other: a method a
  later generation replaced stays in its games (Mt. Coronet does not follow
  Magneton into Sword), a game's own rows win for the pair they cover, and an
  evolution into a Pokémon the game never hands out is not shown;
- omit absent optional facts instead of filling important space with `Unknown`;
- keep learnset mechanics game-correct and use a semantic table on wide screens
  with labelled stacked rows on narrow screens;
- preserve identity and unaffected sections when a secondary read fails;
- use real heading hierarchy, keyboard-operable selectors, visible focus,
  labelled Shiny state, and non-color type and matchup meaning.

As built, a signed-in entry offers `Add to a Play` (a picker with a search, each Play
with its game's cover, of your Plays whose Pokédex lists this species; picking one opens Add Pokémon over the entry on
this species and form, and once added a toast offers `Open the roster` and
Undo; with none, Start a Play) and an `In your Plays` card listing every one of this species on
your rosters. The hero reads what the open game's Pokédex says about the
shown form, verbatim: one paragraph when the game pair agrees (Red and
Blue), one per version named by it when they differ (Sword, Shield); a form
without words of its own reads its species' default form's. The hero's eyebrow reads the Pokédex category of the form shown
(its own where it differs, as Hisuian Growlithe is the Scout Pokémon), and
its sentence the form's height and weight, leaving out a size the games
don't give. The entry's Details card has a row each for abilities, training, breeding and the regional Pokédex numbers. Training reads what the open game gives for the form: the EV yield where the game counts one (not Let's Go, not Legends: Arceus, nor Generation I and II), the catch rate, base friendship (none in Generation I), base experience and the growth rate with what level 100 takes, each from that game's own data (Yellow's Pikachu is harder to catch; Sword / Shield lowered most base friendship to 50). Breeding shows egg groups and egg cycles where the game
has breeding, and the gender ratio (the split,
or male only, female only or genderless; a form that is always one gender,
such as Meowstic's female form, reads as that gender) where the game has gender. Pokédex numbers
name each regional Pokédex, on a line for each game when two number one differently. The hero's heart saves the shown form as
a favourite (Undo in the toast) and lists it in Collection's Favourites;
signed out, it is a link to log in that returns to the entry. The accepted handoff below
remains the target.

Authenticated Pokémon Detail exposes one `Use in Mainline` entry with four
branches:

- `Add to Plan`, choosing an eligible Plan or continuing to Create Plan;
- `Add to Play`, choosing an eligible Play and Active or Reserve destination;
- `Check in my Plays`, inspecting availability without writing;
- `View my history`, opening Collection Pokémon Detail.

Creating a Plan is a branch of `Add to Plan`, not a duplicate top-level action.
The handoff preserves the version group, species, persistent form,
availability or content context, and intent through authentication. Mainline owns destination
selection, ownership, roster capacity, reuse policy, form and availability
validation, optional content, plan/play state, warnings, and every mutation.
Codex never writes Plan, Team, Play, or Collection truth directly. Cancellation
and failure return to the same Detail context without partial user data.

On a phone (below 768px, #380) the entry is for looking something up mid
game: rows that open, each a card of its own (Where to find, Evolution,
Type matchups, Details, Learnset, Base stats, Pokédex entry). What the game
doesn't have yet is one line in Details ("Start in Generation III"). A closed row
shows its answer, Where to find is open the first time and the rows you
open stay open on the next Pokémon. The generation is the path's last
step (Pokémon / Pikachu / Generation VIII), a menu with each generation's
games. Where to find leads with the game the entry is read in (its
versions as one row when they read the same, each row's first two places
with Show all), an expansion in the same block as its games and a thin
line between blocks, and folds the generation's other games. A row whose
games have a map ends in See on the map,
which opens the map in a sheet from the bottom. Evolution
reads across for two stages and down for three, past three branches the
stage over all of them in one row on a wide screen, and on a narrow one
a group for each generation they arrived in, each led by the stage again,
and never puts an arrow between two branches. Each arrow points from the
middle of one card to the middle of the next. Its arrows show a mark (an item, a level, a trade)
and say the words in a tip, each thing it needs on a line of its own, all of them needed at once,
as a player reads them ("Level up at night", "Level up at Eterna Forest"). The Learnset opens on Level up, its game a menu, with the other
ways and All beside it. Nothing on the entry scrolls sideways. Pokémon
Browse keeps its search and one Filters button under the red bar, as every
list does on a phone.

## Games Browse, Game Detail, And Game Pokédex

Codex Games is a public, cover-led catalogue of the exact traditional mainline
and Legends-style games supported by Voydex. Games Browse keeps Search and the
kind of game (Core series, Companions and remakes, Legends) in the URL, plus a
newest or oldest order, and one plain grid that can be grouped by generation
or region. It uses one game
card (`GameShelfCard`) with cover, short name, release year, and region,
opening its version group's page with that game picked. The V1 catalogue does
not require pagination, personal overlays, or inline Mainline actions. It
targets compact multi-column density on desktop and two phone columns.

Game Detail explains one base version group at
`/app/codex/games/[versionGroupSlug]`, with a version switch for its games
(`?version=[gameSlug]`; an unknown version falls back to the group's first
game). A game's slug or an expansion's child-group slug redirects permanently
(308) to the base group, keeping the game it named; an unknown slug is a 404.
The page carries structured identity, base and optional-content scopes, named
Pokédexes, the group's Pokémon, and only trustworthy related releases. `Start a Play` is its clear primary action;
`Create a Plan` and `Add to Game List` are supporting Mainline actions.
Reference links remain distinct from personal mutations. As built, the page
also shows the region the picked game is set in, in a few lines of its own,
with its first partners, then its Gym Leaders and Champion (Alola's kahunas)
in the order you meet them, each with the ace of your first battle (the
highest level of the lowest-level team seeded for them, counting only the
Pokémon they bring whatever you chose when the team follows your starter, the
last in the party on a tie, shown as its stored form rather than a Gigantamax
or Mega form), where you face them and their type; a leader fought again
under the same role is listed once, at that first battle; a game without
them (the Legends games) leaves the leaders out. The head reads a few lines on what
sets the games apart. Then the version
exclusives: one column per game of the pair, the picked game first, counting
only what each game gives you itself. Its head has no actions; signed in,
the last section, Your Plays, lists your Plays of these games with `Start a
{Version} Play` and `Plan a team` beside its title; `Plan a team` opens the Team Planner over the page on
that game (its game picker switches in place, and there is no Plans link),
and only saving the Plan leaves the Codex. Games Browse stays reference: one
toolbar row (Search, Kind, Group: none by default, or generation or region,
Sort) and no mark
for the games you've played.

Named Pokédexes are listed under the base group (as pills with their counts
in the page's head, the same pills the Pokédex page switches with), its own
first and then its expansions', so seeded DLC scopes are not lost merely because their Pokédex
rows belong to a child version group. `Available species` is shown only when it is a
distinct-species count from the resolved game/content availability model. It
must never reuse the largest listed Pokédex size. Related releases require an
explainable paired or otherwise reference-supported relationship; sharing only
a generation or region is insufficient.

Game Pokédex uses the canonical
`/app/codex/games/[versionGroupSlug]/pokedexes/[pokedexSlug]` route (an expansion's
Pokédex is read under its base group; old game or child-group addresses
redirect permanently, unknown ones are a 404) and makes the named Pokédex its
prominent page scope. The selector groups Base game and applicable
optional-content Pokédexes, keeps the active name obvious without opening a
menu, and preserves valid URL-backed Search, Type, Sort, and loaded position
when switching.

Game Pokédex defaults to local Pokédex number and supports Search plus Type; an
optional simple Sort may offer Name and National number. Wide screens use a
semantic comparison table for local number, species, National number, types,
abilities, and base stats. Narrow screens use compact labelled species rows or
cards that keep identity and the Pokémon's entry in this version group visible
without requiring horizontal scrolling. Large Pokédexes use explicit `Load
more`, with full-result filtering, isolated retry, and no Skeletons.

Game-origin Mainline actions preserve the picked game, intended action, and
originating Detail route through authentication. `Start a Play` resumes the
accepted Create Play flow with fixed game context and ends at Play Overview.
`Create a Plan` resumes the concise Create Plan flow and ends at one new Draft
Plan Detail. `Add to Game List` edits the existing entry when present or creates
one focused status-and-note intent, then may remain on Game Detail with a link
to Game List. Mainline owns authentication, validation, duplicate prevention,
atomic personal writes, and every success destination; Codex owns no user-data
mutation.

On a phone (below 768px, #380) Game Detail shows the version exclusives one
game at a time behind a switch between the two, the page's own game first,
with no heading repeating the game the switch names. `Plan a team` is a link
to the Planner tab, open on that game, since a phone has no room for a
Planner over a page. The Game Pokédex is cards only, three across with the
name, number and types, a game with several Pokédexes picks one from a menu
at the end of the path, and Games Browse and the Game Pokédex keep their
search and one Filters button under the red bar.

## Codex Browse

Codex browse is the public-readable reference surface, not a required product
funnel.

Current Codex browse views:

- Pokémon.
- Games.

Generations remain useful reference context for filters, grouping, and future
detail pages, but they are not the required path for creating or continuing
plays.
