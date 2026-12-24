-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- History: a moment for each milestone done, each team member added, the
-- latest status and save note, and a few written by hand (an evolution, a
-- form change, a retired and a replaced Pokémon, notes, one very long).
-- Each moment is written as the app writes it: a title, and a body only
-- where the player wrote one. The last milestone that keeps a team keeps a
-- snapshot of it.
-- ============================================================================

-- A note is written as the app writes it: its first line is the title
-- (clipped at a word to fit 200 characters) and the whole text is the body
-- when the title doesn't hold all of it. Notes here leave the title empty.
WITH custom_definition (play_key, event_key, event_type_id, title, body, day_offset) AS (
  VALUES
    ('journey:scarlet', 'starter', 8, NULL, 'Picked Fuecoco' || chr(10) || 'It was the one that looked hungriest.', 0),
    ('journey:scarlet', 'retired', 4, 'Retired Lechonk', 'Thanks for the first gym.', 12),
    ('journey:scarlet', 'evolved', 3, 'Fuecoco evolved into Crocalor', NULL, 14),
    ('journey:scarlet', 'shiny', 8, NULL, 'Shiny Flamigo in South Province' || chr(10) || 'Almost ran from it.', 20),
    ('journey:scarlet', 'replaced', 5, 'Replaced Squawkabilly with Armarouge', NULL, 26),
    ('plans:sword', 'retired', 4, 'Retired Eldegoss', NULL, 10),
    ('plans:sword', 'replaced', 5, 'Replaced Boltund with Centiskorch', NULL, 18),
    ('plans:platinum', 'retired', 4, 'Retired Luxray', NULL, 22),
    ('plans:platinum', 'replaced', 5, 'Replaced Staraptor with Lucario', NULL, 30),
    ('plans:platinum', 'form-changed', 6, 'Rotom changed form', NULL, 34),
    ('long:longest', 'long-note', 8, NULL,
      'Third try at the trial, and the longest note in the app' || chr(10) || chr(10) ||
      'The plan was simple. Lead with Featherstone, switch to Stormbringer when the Totem calls for help, and keep Lanternlight back for the last hit. It went wrong from the first turn.' || chr(10) || chr(10) ||
      'The Totem called for help straight away and the ally knew a move none of us expected. Featherstone went down before it could act, Stormbringer held on for three turns and then fell too, and by the time Lanternlight came in, the disguise broke on the first hit.' || chr(10) || chr(10) ||
      'The second try was better. Copperkettle took the hits, Thunderclaps cleared the ally in two turns, and the Totem was down to a sliver of health when it healed itself. Out of Pokémon again.' || chr(10) || chr(10) ||
      'So this is the third try, and the notes for next time are: train everyone four more levels, teach Copperkettle a second ground move, leave Moonwhistler at the Pokémon Center because it does nothing against this Totem, and do not forget that the ally comes in on the first turn every time.' || chr(10) || chr(10) ||
      'Tomorrow: the four levels, then a fourth try. If that fails too, the no-items rule bends for this one trial and the notes will say so.', 40)
),
-- Where the player saved, as a pinned note.
save_note_definition (play_key, body) AS (
  VALUES
    ('journey:scarlet', 'Saved at the Pokémon Center in Levincia.'),
    ('long:longest', 'Saved in the Pokémon Center at the foot of the volcano after the third try at the trial. The team needs about four levels before the next try, and the Rotom Dex still says to head to the next island, which can wait.')
),
play_rows AS (
  SELECT mainline_plays.*
  FROM gameplay.mainline_plays
  -- Plays with nothing saved yet have no moments.
  WHERE EXISTS (
    SELECT 1
    FROM gameplay.mainline_play_settings
    WHERE mainline_play_settings.play_id = mainline_plays.id
  )
),
milestone_events AS (
  SELECT
    md5('voydex-test:event:milestone:' || mainline_play_milestone_progress.play_id || ':' || mainline_play_milestone_progress.milestone_id)::uuid AS id,
    mainline_play_milestone_progress.play_id,
    1 AS event_type_id,
    3 AS event_origin_id,
    mainline_milestones.name AS title,
    NULL::text AS body,
    mainline_play_milestone_progress.completed_at AS happened_at,
    mainline_play_milestone_progress.milestone_id,
    ROW_NUMBER() OVER (PARTITION BY mainline_play_milestone_progress.play_id ORDER BY mainline_play_milestone_progress.completed_at, mainline_play_milestone_progress.milestone_id) = 1 AS is_pinned
  FROM
    gameplay.mainline_play_milestone_progress
    JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_play_milestone_progress.milestone_id
    JOIN play_rows ON play_rows.id = mainline_play_milestone_progress.play_id
),
save_note_events AS (
  SELECT
    md5('voydex-test:event:save-note:' || play_rows.id)::uuid AS id,
    play_rows.id AS play_id,
    8 AS event_type_id,
    1 AS event_origin_id,
    NULL::text AS title,
    save_note_definition.body,
    play_rows.started_on + TIME '21:00' + INTERVAL '60 days' AS happened_at,
    NULL::integer AS milestone_id,
    TRUE AS is_pinned
  FROM
    save_note_definition
    JOIN play_rows ON play_rows.id = md5('voydex-test:play:' || save_note_definition.play_key)::uuid
),
status_events AS (
  SELECT
    md5('voydex-test:event:status:' || play_rows.id)::uuid AS id,
    play_rows.id AS play_id,
    9 AS event_type_id,
    5 AS event_origin_id,
    mainline_play_statuses.name AS title,
    NULL::text AS body,
    COALESCE(play_rows.completed_on, play_rows.started_on + 61, DATE '2026-07-01') + TIME '21:00' AS happened_at,
    NULL::integer AS milestone_id,
    FALSE AS is_pinned
  FROM
    play_rows
    JOIN gameplay.mainline_play_statuses ON mainline_play_statuses.id = play_rows.status_id
  WHERE play_rows.status_id <> 1
),
added_events AS (
  SELECT
    md5('voydex-test:event:added:' || mainline_play_pokemon.id)::uuid AS id,
    mainline_play_pokemon.play_id,
    2 AS event_type_id,
    2 AS event_origin_id,
    'Added ' || pokemon_species.name AS title,
    NULL::text AS body,
    COALESCE(play_rows.started_on, DATE '2026-07-01') + TIME '14:00' + (((mainline_play_pokemon.slot - 1) * 2) || ' days')::interval AS happened_at,
    NULL::integer AS milestone_id,
    FALSE AS is_pinned
  FROM
    gameplay.mainline_play_pokemon
    JOIN play_rows ON play_rows.id = mainline_play_pokemon.play_id
    JOIN reference.pokemon_species ON pokemon_species.id = mainline_play_pokemon.species_id
  WHERE mainline_play_pokemon.roster_state_id = 1
),
custom_events AS (
  SELECT
    md5('voydex-test:event:' || custom_definition.play_key || ':' || custom_definition.event_key)::uuid AS id,
    play_rows.id AS play_id,
    custom_definition.event_type_id,
    1 AS event_origin_id,
    custom_definition.title,
    custom_definition.body,
    play_rows.started_on + TIME '18:00' + (custom_definition.day_offset || ' days')::interval AS happened_at,
    NULL::integer AS milestone_id,
    FALSE AS is_pinned
  FROM
    custom_definition
    JOIN play_rows ON play_rows.id = md5('voydex-test:play:' || custom_definition.play_key)::uuid
),
all_events AS (
  SELECT * FROM milestone_events
UNION ALL
  SELECT * FROM save_note_events
UNION ALL
  SELECT * FROM status_events
UNION ALL
  SELECT * FROM added_events
UNION ALL
  SELECT * FROM custom_events
),
-- A note's title from its first line.
titled_events AS (
  SELECT
    all_events.*,
    COALESCE(
      all_events.title,
      CASE
        WHEN CHAR_LENGTH(SPLIT_PART(all_events.body, chr(10), 1)) <= 200 THEN SPLIT_PART(all_events.body, chr(10), 1)
        ELSE RTRIM(REGEXP_REPLACE(LEFT(SPLIT_PART(all_events.body, chr(10), 1), 199), '\s+\S*$', '')) || chr(8230)
      END
    ) AS note_title
  FROM all_events
)
INSERT INTO gameplay.mainline_play_events (
  id,
  play_id,
  event_type_id,
  event_origin_id,
  title,
  body,
  happened_at,
  timeline_order,
  milestone_id,
  is_pinned
)
SELECT
  id,
  play_id,
  event_type_id,
  event_origin_id,
  note_title,
  CASE WHEN title IS NULL AND body = note_title THEN NULL ELSE body END,
  happened_at,
  ROW_NUMBER() OVER (PARTITION BY play_id ORDER BY happened_at, event_type_id, id),
  milestone_id,
  is_pinned
FROM titled_events;

-- The Pokémon each added moment is about.
INSERT INTO gameplay.mainline_play_event_pokemon_refs (
  id,
  event_id,
  play_id,
  play_pokemon_id,
  role,
  species_id,
  form_id,
  nickname,
  level,
  sort_order
)
SELECT
  md5('voydex-test:event-ref:added:' || mainline_play_pokemon.id)::uuid,
  mainline_play_events.id,
  mainline_play_pokemon.play_id,
  mainline_play_pokemon.id,
  'subject',
  mainline_play_pokemon.species_id,
  mainline_play_pokemon.form_id,
  mainline_play_pokemon.nickname,
  mainline_play_pokemon.level,
  1
FROM
  gameplay.mainline_play_pokemon
  JOIN gameplay.mainline_play_events ON mainline_play_events.id = md5('voydex-test:event:added:' || mainline_play_pokemon.id)::uuid;

-- The Pokémon in the moments written by hand: before and after for an
-- evolution or a form change, the one retired, the one replaced and the one
-- that took its place.
WITH ref_definition (play_key, event_key, sort_order, role, species_slug, form_slug, record_key) AS (
  VALUES
    ('journey:scarlet', 'evolved', 1, 'from', 'fuecoco', NULL, NULL),
    ('journey:scarlet', 'evolved', 2, 'to', 'crocalor', NULL, 'crocalor'),
    ('journey:scarlet', 'retired', 1, 'subject', 'lechonk', NULL, 'lechonk'),
    ('journey:scarlet', 'replaced', 1, 'replaced', 'squawkabilly', NULL, 'squawkabilly'),
    ('journey:scarlet', 'replaced', 2, 'replacement', 'armarouge', NULL, 'armarouge'),
    ('plans:sword', 'retired', 1, 'subject', 'eldegoss', NULL, 'eldegoss'),
    ('plans:sword', 'replaced', 1, 'replaced', 'boltund', NULL, 'boltund'),
    ('plans:sword', 'replaced', 2, 'replacement', 'centiskorch', NULL, 'centiskorch'),
    ('plans:platinum', 'retired', 1, 'subject', 'luxray', NULL, 'luxray'),
    ('plans:platinum', 'replaced', 1, 'replaced', 'staraptor', NULL, 'staraptor'),
    ('plans:platinum', 'replaced', 2, 'replacement', 'lucario', NULL, 'lucario'),
    ('plans:platinum', 'form-changed', 1, 'from', 'rotom', 'rotom', 'rotom'),
    ('plans:platinum', 'form-changed', 2, 'to', 'rotom', 'rotom-wash', 'rotom')
)
INSERT INTO gameplay.mainline_play_event_pokemon_refs (
  id,
  event_id,
  play_id,
  play_pokemon_id,
  role,
  species_id,
  form_id,
  nickname,
  level,
  sort_order
)
SELECT
  md5('voydex-test:event-ref:' || ref_definition.play_key || ':' || ref_definition.event_key || ':' || ref_definition.sort_order)::uuid,
  md5('voydex-test:event:' || ref_definition.play_key || ':' || ref_definition.event_key)::uuid,
  md5('voydex-test:play:' || ref_definition.play_key)::uuid,
  play_pokemon.id,
  ref_definition.role,
  pokemon_species.id,
  pokemon_forms.id,
  play_pokemon.nickname,
  play_pokemon.level,
  ref_definition.sort_order
FROM
  ref_definition
  JOIN reference.pokemon_species ON pokemon_species.slug = ref_definition.species_slug
  JOIN reference.pokemon_forms ON pokemon_forms.species_id = pokemon_species.id
    AND pokemon_forms.slug = COALESCE(ref_definition.form_slug, ref_definition.species_slug)
  LEFT JOIN gameplay.mainline_play_pokemon AS play_pokemon ON play_pokemon.id = md5('voydex-test:pokemon:' || ref_definition.play_key || ':' || ref_definition.record_key)::uuid;

-- The team as it stood at each Play's latest milestone that keeps one (a
-- choice keeps none).
WITH snapshot_events AS (
  SELECT DISTINCT ON (mainline_play_events.play_id)
    mainline_play_events.id AS event_id,
    mainline_play_events.play_id
  FROM
    gameplay.mainline_play_events
    JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_play_events.milestone_id
    JOIN tracking.mainline_snapshot_policies ON mainline_snapshot_policies.id = mainline_milestones.snapshot_policy_id
  WHERE mainline_snapshot_policies.slug <> 'none'
  ORDER BY mainline_play_events.play_id, mainline_play_events.timeline_order DESC
)
INSERT INTO gameplay.mainline_play_event_team_snapshots (
  id,
  event_id,
  play_id,
  play_pokemon_id,
  position,
  species_id,
  form_id,
  nickname,
  level,
  gender,
  is_shiny,
  nature_id,
  ability_id,
  held_item_id,
  notes
)
SELECT
  md5('voydex-test:snapshot:' || snapshot_events.event_id || ':' || mainline_play_pokemon.slot)::uuid,
  snapshot_events.event_id,
  snapshot_events.play_id,
  mainline_play_pokemon.id,
  mainline_play_pokemon.slot,
  mainline_play_pokemon.species_id,
  mainline_play_pokemon.form_id,
  mainline_play_pokemon.nickname,
  -- No level stays none: GREATEST would turn it into 1.
  CASE WHEN mainline_play_pokemon.level IS NULL THEN NULL ELSE GREATEST(1, mainline_play_pokemon.level - 4) END,
  mainline_play_pokemon.gender,
  mainline_play_pokemon.is_shiny,
  mainline_play_pokemon.nature_id,
  mainline_play_pokemon.ability_id,
  mainline_play_pokemon.held_item_id,
  NULL
FROM
  snapshot_events
  JOIN gameplay.mainline_play_pokemon ON mainline_play_pokemon.play_id = snapshot_events.play_id
    AND mainline_play_pokemon.roster_state_id = 1;

INSERT INTO gameplay.mainline_play_event_team_snapshot_moves (
  snapshot_id,
  slot,
  move_id
)
SELECT
  mainline_play_event_team_snapshots.id,
  mainline_play_pokemon_moves.slot,
  mainline_play_pokemon_moves.move_id
FROM
  gameplay.mainline_play_event_team_snapshots
  JOIN gameplay.mainline_play_pokemon_moves ON mainline_play_pokemon_moves.play_pokemon_id = mainline_play_event_team_snapshots.play_pokemon_id;
