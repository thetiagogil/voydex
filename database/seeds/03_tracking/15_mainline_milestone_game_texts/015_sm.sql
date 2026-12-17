-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/015_sm.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Sun / Moon shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Sun / Moon shared by both games whose name, description or
-- history title differs between them. A Play reads its own game's words, so it
-- never names the other game (#542). The milestone keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Ilima's Trial (Sun)
  (150003, 15, 25, 'Ilima''s Trial', 'Find the three Pokémon hiding in the dens of Verdant Cavern, then beat the Totem Pokémon, Gumshoos. Ilima gives you Normalium Z.', NULL),
  -- Ilima's Trial (Moon)
  (150003, 15, 26, 'Ilima''s Trial', 'Find the three Pokémon hiding in the dens of Verdant Cavern, then beat the Totem Pokémon, Raticate. Ilima gives you Normalium Z.', NULL),
  -- Ultra Space (Sun)
  (150022, 15, 25, 'Ultra Space', 'Play the Sun Flute and the Moon Flute at the altar above Vast Poni Canyon. Nebby becomes Solgaleo and takes you into Ultra Space, where Lusamine has merged with a Nihilego. Beat her, then catch the legendary Pokémon back at the altar.', 'Beat Lusamine in Ultra Space'),
  -- Ultra Space (Moon)
  (150022, 15, 26, 'Ultra Space', 'Play the Sun Flute and the Moon Flute at the altar above Vast Poni Canyon. Nebby becomes Lunala and takes you into Ultra Space, where Lusamine has merged with a Nihilego. Beat her, then catch the legendary Pokémon back at the altar.', 'Beat Lusamine in Ultra Space');
