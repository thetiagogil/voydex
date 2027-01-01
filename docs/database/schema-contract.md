# Schema Contract

This document summarizes the application-facing database contract. Exact
columns, foreign keys, constraints, grants, and policies are authoritative in
`database/schema` and generated types.

## Identity And Personalization

- `public.profiles` is one-to-one with `auth.users`; the signup trigger also
  creates `public.user_preferences`. It holds the display name, the Pokémon
  icon (`icon_form_id`, a foreign key to `reference.pokemon_forms` added in the
  reference tables, which load after it) and the default trainer name.
- `public.tags` are user-owned, reusable, and attached through typed gameplay
  and planning join tables.
- `public.user_preferences` holds global defaults that are not play-specific:
  the New Play defaults (`default_track_story`, `default_pokedex_mode` as
  `caught_only` or `caught_and_seen`, `default_track_collectibles`), `motion`
  (`full` or `none`) and `search_filters_open` (lists show their
  search and filter bar on arrival). The owner reads and upserts it directly.
  Pokémon reuse is a Play's No Pokémon reuse rule.

## Reference And Tracking

- `reference` stores product families, games, content scopes, Pokémon identity,
  forms, mechanics, training values, moves, items, evolution, availability,
  learnsets, and
  Pokedex definitions.
- Generation-aware attributes preserve mechanics that changed over time. A
  single game that differs from its generation has a version-group row over it:
  `reference.move_version_group_attributes` for a move's figures,
  `reference.move_version_group_effects` for the words on what it does and
  `reference.pokemon_version_group_attributes` for base stats.
- `reference.items.effect_summary` is a short "what it does" sentence, set for
  every held item and empty for items that are never held.
  `reference.item_version_group_effects` replaces it for an older game where the
  item worked differently.
- `reference.tera_types` is the Tera Type lookup (the 18 types plus Stellar).
  `gameplay.mainline_play_pokemon.tera_type_id` points at it, and a form in
  `reference.pokemon_fixed_tera_types` accepts only its fixed Tera Type (or
  none). `views.mainline_play_team_detail` exposes the member's Tera Type and
  the form's `fixed_tera_type_*` columns.
- Application read models resolve mechanic support from one exact game,
  version-group, and generation context owned by the `reference` module.
- Optional content is modeled as content-scope deltas and dependencies instead
  of duplicating the full parent scope.
- `tracking` stores definitions for milestones, decisions, opponents (with
  `place`, where a Gym Leader, kahuna or Champion is fought), badges,
  collectibles, and snapshot policy. It does not store user progress.
- A story chapter (`tracking.mainline_categories`) carries `chapter_kind`
  (`main-story`, `post-game` or `side-content`) and `plays_in_any_order` for
  chapters played beside each other (Scarlet / Violet's three paths). A
  side-content milestone names the beat that opens it with an `opens-after`
  prerequisite, which places it on the route and never blocks recording; only
  `required` and `story-unlock` prerequisites block.
- A milestone's `location_id` is the place it happens at, one of its version
  group's places (a composite key to `reference.location_version_groups`),
  and pins it on the Story roadmap. `views.mainline_play_milestone_detail`
  exposes `location_id` and `location_name`, and each `badge_refs` entry its
  `badge_sort_order` (its place in the badge case, which can differ from
  Story order). A badge names the milestone that hands it out
  (`tracking.mainline_badges.milestone_id`), one badge per milestone at most.
- `tracking.mainline_battles` holds every Story battle once, with its own
  fixed id (`version_group_id` × 1000 + n). A battle that is a milestone (a
  Gym Leader, the League's Elite Four) names `milestone_id` and its
  `sort_order` there. Every other battle names no milestone: it sits on its
  own roadmap step (`battle_id`) right after the place it is fought at, and
  counts toward the next required milestone after that step that its game
  reaches, or past the last one the next milestone of any kind. Nothing
  stores that milestone: `views.mainline_story_battles` works it out, with
  the battle's place, game and order there (the ones on the way first), and
  each `opponent_refs` entry of the milestone detail carries its
  `battle_id` and place. A person fought more than once is one opponent
  with several battles (Hop on Route 2 and in Motostoke); pgTAP holds that
  no two opponents are copies and that no battle is left off the Story.
- `tracking.mainline_roadmap_steps` is a version group's Story roadmap in
  walkthrough order (`sort_order` 1, 2, 3, unique per version group). A step
  has its own fixed id (`version_group_id` × 1000 + n), since a Play's passed
  places point at it: it keeps that id when steps are added before it, and a
  new step takes the group's next free number. Each
  step is either a place you pass (`location_id`, one of the version group's
  places), a battle fought on the way (`battle_id` with its place, and no
  note) or a milestone (`milestone_id`, of the same version group, which
  carries its own place), never two of these. Places may repeat for revisits; a
  milestone appears once, and a version group with a roadmap lists every one
  of its milestones. A place found in only one game of the version group
  (Ruby's Team Magma Hideout, Sun's Lake of the Moone) names that game in
  `game_id`, and a Play of the other game skips the step, as it does a battle
  step of the other game (Ho-Oh at the Bell Tower in HeartGold). Signed-in
  read only, like the other Story tables. Battles and opponent teams are
  readable signed out too, for the Codex game page's leaders.
- `tracking.mainline_encounter_unlocks` holds the roadmap step after which a
  version group lets you meet or catch some of its wild Pokémon (Surf with its
  badge, a rod, swarms, a raid den's stars, a place across water, what sets a
  roaming Pokémon free), so the Team Planner knows when a planned Pokémon can
  join. A row covers every encounter that fits its way, place, species and
  lowest level (null names no limit), and an encounter waits for the last of the rows that cover it. One with none
  needs nothing but being there, and an expansion follows its base game's rows
  too. `998_encounter_unlocks.sql` holds every game to it.
- A Play is one game, so its Story never names the other game of its pair
  (#542). A milestone or place step both games share keeps one row and one
  ID, and where its words differ between the two games each game gets its
  own: `tracking.mainline_milestone_game_texts` (name, description, history
  title, by milestone and game) and `tracking.mainline_roadmap_step_game_notes`
  (a place step's note, by `version_group_id`, `sort_order` and game).
  `views.mainline_play_milestone_detail` (with `history_title`),
  `views.mainline_play_timeline_detail`, a recorded moment's title and the
  Story roadmap read the Play's game's words. A shared row has them for every
  game of its version group or for none, and a battle's note never tags its
  game, since a Play only shows its own game's battles.
  `876_story_text_per_game.sql` holds all of it.
- An opponent's team in a Story battle and the team of an ally fighting
  beside the player there share `tracking.mainline_opponent_team_members`,
  keyed on the battle (`battle_id`):
  an ally's rows name it in `ally_opponent_id` (an opponent of the same
  version group, role `ally` when it never battles the player), are their own
  side for slots, choices and variants, and never count as the opponent's.
- A team follows a Play choice (`decision_milestone_id` with
  `decision_option_slug`), something Voydex doesn't record (`variant_slug`
  with `variant_label`), or both: a rival whose team depends on your starter
  and on which rival you have carries the starter as the choice and the
  rival as the variant, so Story narrows by the recorded starter and asks
  only for the rival. A variant's label never repeats a recorded choice.
- `team_size_limit` on `tracking.mainline_battles` is how
  many of their own Pokémon the player may bring to that battle (1-5), only
  where they battle with their own team; NULL means the whole team. The
  game's own rule wins (Emerald's Space Center Multi Battle lets the player
  choose half the party).
- `held_item_id` on those rows is what each Pokémon holds in that battle, from
  the game's own data where it is public (Gen 2-4 trainer data, wild Pokémon's
  species data), else from trainer tables checked against Bulbapedia. NULL
  means it holds nothing; the few items no source names are listed with a
  reason in the header of the game's team seed file.

## Plays And Teams

`gameplay.mainline_plays` is the user-owned root for a concrete playthrough.
Lifecycle status and archival are separate. `last_opened_at` records when the
owner last opened the Play (Home's order); an update that sets only it
leaves `updated_at` alone, so opening is never a change or a History moment. Completion is derived from settings,
selected scopes, and sparse progress.

`gameplay.mainline_plays` carries the Play's own tracking switches:
`story_tracking_enabled`, `pokedex_mode` (`caught_only` or `caught_and_seen`)
and `collectibles_tracking_enabled`, beside the completion choices. Story off
leaves milestones out of the completion counts and totals; collectibles off
leaves entries out (and `include_collectibles_in_completion` must then be
false). Recorded progress is never deleted. `views.mainline_play_overview`
exposes the three settings, `mainline_play_milestone_detail` and
`mainline_play_collectible_detail` mark `is_included_in_completion` from them.

Current roster rules are authoritative and distinct from planning groups:

- Active Pokémon use slots 1–6.
- Reserve Pokémon use slots 7–12.
- Retired and replaced Pokémon have no current slot.
- One Pokémon per current slot, checked at the end of each statement
  (deferrable), so one update can swap two Pokémon.
- Current move slots are normalized and limited to four.

Play Pokémon rows represent current mutable identity. Timeline Pokémon refs and
team snapshots preserve event-time identity so evolution, form changes,
retirement, replacement, and later corrections do not erase history.

## Favourites

`gameplay.user_favourite_pokemon` holds the Pokémon each user hearted in the
Codex: one row per user and form (the primary key), with its species checked
against the form (a composite key to `reference.pokemon_forms`). It is
independent of Plays and usage. Owners may read, add and delete their own rows
and never update one; a heart is on or off. The Server Action writes the one
row directly; no function is needed.

## Progress And History

- Milestone, collectible, and Pokedex progress is sparse; absence means the
  default incomplete state.
- Pokedex progress is species-level: a row is a Pokémon seen, and `is_caught`
  marks the ones caught too.
- A place ticked as passed on Story's route is a row of
  `gameplay.mainline_play_roadmap_step_progress` for its roadmap step, so one
  visit of a place is ticked, not the place. The database refuses a step that
  is a milestone or a battle, or that the Play's game doesn't walk. A place
  before a recorded milestone counts as passed with no row.
- Timeline events are user-facing history, not a technical audit log.
- Exact timestamps may be absent for imported historical plays; play-local
  ordering remains explicit.
- Team snapshots belong to timeline events and copy the visible active roster
  and moves at that moment.

## Planning

- Team plans exist independently of plays and remain reusable.
- A play can link to at most one focused Team Plan.
- Creating a play from a plan does not populate the current team.
- A Plan owns one to six ordered planned targets. Species and form are required;
  ability, nature, held item, gender, and moves are optional.
- Plan comparison is computed at read time. No per-member status or manual
  Plan-member-to-Play-member relationship is persisted.

## App-Facing Mutations

Use reviewed security-invoker functions for atomic workflows:

- `gameplay.create_mainline_play` starts a playing Play for the caller with its
  settings, owned expansions (non-base content scopes of that game), challenge
  rules (each once, with its options; the rule-scope trigger refuses another
  trainer's rule, an option the rule lacks, or a type the game doesn't have)
  and optional partner in one transaction. `p_track_story`, `p_pokedex_mode`
  and `p_track_collectibles` set the tracking switches; left out (NULL), they
  come from the caller's `user_preferences` defaults, else on / `caught_and_seen`
  / on. An unknown Pokédex mode is refused (22023). When the game's first Story milestone
  with a Pokémon decision offers the partner (exact form, else species), the
  partner joins slot 1 and that milestone is completed with its decision and a
  "<Species> chose you" moment; otherwise the partner joins slot 1 with its own
  Added moment.
- `gameplay.save_mainline_challenge_rule_set` makes or changes one of your
  presets (`gameplay.mainline_challenge_rule_sets`) and its rules, each once
  and in no order, in one transaction; a preset needs at least one rule and
  holds only Voydex's rules and your own.
- `gameplay.add_mainline_play_event` adds a free-form moment (journal note or
  status change, manual or recorded-action origin) at the next timeline place
  under the Play's advisory lock. Milestone and Pokémon moments stay with
  their own functions.
- `gameplay.update_mainline_play_general_settings` saves a Play's name,
  trainer, start day, playtime and status (every field is written) and, only
  when the status changes, adds one recorded-action status-change moment
  titled with the new status, in one transaction.
- `gameplay.choose_mainline_play_partner` records a Play's partner from a
  decision option: `gameplay.find_mainline_partner_milestone` resolves the
  game's partner milestone (the rule `create_mainline_play` uses): the game's
  first milestone in Story order, only when its decision is a choice of
  Pokémon. A game that hands you your partner (Yellow, the Let's Go games)
  has none, so a later choice of Pokémon (a fossil) is never the partner.
  The option must be one of its Pokémon choices and the milestone not yet completed; an
  empty team gets the partner in slot 1 with no Added moment, and the
  milestone is completed with the decision and one "<Species> chose you"
  moment. `gameplay.undo_mainline_play_partner` marks that milestone
  incomplete through `mark_mainline_play_milestone_incomplete` (refused when
  anything recorded since depends on it) and deletes the partner Pokémon the
  choice added, in one transaction.
- `gameplay.add_mainline_play_pokemon` and related lifecycle functions.
- `gameplay.update_mainline_play_pokemon` saves a Play Pokémon's editable
  details (every field is written) and replaces its current moves in slot
  order, at most four, in one transaction. It is not a moment. Where it was
  met is a place of the game (`met_location_id`) or a place typed by hand
  (`met_location_label`): a picked place clears the typed one, and the table
  never holds both.
- `gameplay.move_mainline_play_pokemon` moves a team or reserve Pokémon to
  another slot (1–6 team, 7–12 reserve; the state follows the slot) and swaps
  it with the Pokémon already there, in one statement. It refuses to leave the
  team empty and is not a moment. That rule belongs to moves only: retiring or
  removing the last team Pokémon is allowed. It locks the rows, then the Play,
  in the order every roster function does.
- `gameplay.remove_mainline_play_pokemon` deletes a Pokémon recorded by
  mistake; when it undoes an add it also deletes that Pokémon's own Added
  moment in the same transaction. Its other moments stay, with the Pokémon
  link cleared.
- `gameplay.complete_mainline_play_milestone` distinguishes omitted detail
  values from explicit replacement, so a submitted `Not recorded` decision or
  empty note clears the existing value without changing unrelated milestone
  evidence. `p_record_earlier_milestone_ids` records Story's "the N before it"
  in the same call: each must be a required milestone or a choice (decision type) of the same journey
  before the target in Story order (category, then milestone order), the
  journey must not be open world (`reference.version_groups.is_open_world`),
  and ones already recorded keep their record. They get no moment, note or
  decision; `completed_milestone_ids` returns what was newly recorded. Snapshot replacement writes member rows before move rows, so each move
  row's snapshot already exists.
- `gameplay.mark_mainline_play_milestone_incomplete` recomputes the completed
  transitive `required` and `story-unlock` dependent closure of the milestone
  and of `p_also_clear_milestone_ids` (Story's "the N after it", or an Undo's
  "the N before it"), validates it
  against the user-previewed milestone IDs, and atomically deletes affected
  progress, notes, decisions, milestone-linked History events, snapshots, and
  snapshot moves. Suggested and unrelated branches are not part of the
  correction.
- `planning.link_mainline_team_plan_to_play` links a Play to a Plan of the
  same owner and version group (a Plan is for either game; the link keeps the
  Play's game), moving an existing link when asked; plus plan-member
  realization helpers.
- `planning.save_mainline_team_plan` creates (no Plan id) or rewrites a Plan's
  row, ordered members, planned move slots and expansions in one transaction.
  The app always passes the Plan's version, so it saves for that version.
  With no game it still saves for either version (`is_either_version`,
  stored under the group's first game), which only Plans saved before #381
  carry; the app opens those on that first game. It refuses a version group change while a Play follows the Plan;
  the version may change, since each Play checks its own game. Build validation against reference data stays with the
  caller.

Database constraints and function transactions remain authoritative even
when the app performs earlier validation.

## Derived Views

The `views` schema exposes play, completion, team, timeline, Pokedex,
collectible, plan, collection, dashboard, stats, and resolved-reference read
models. These are query surfaces, not mutation targets. Derived values may be
cached later for measured performance needs without changing their source of
truth.
