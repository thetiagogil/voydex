-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/010_hgss.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon HeartGold / SoulSilver shared
-- milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of HeartGold / SoulSilver shared by both games whose name,
-- description or history title differs between them. A Play reads its own
-- game's words, so it never names the other game (#542). The milestone keeps
-- one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Radio Tower (HeartGold)
  (100029, 10, 15, 'Radio Tower', 'Take the Goldenrod Radio Tower back from Team Rocket. Get in dressed as a Grunt, beat Petrel posing as the Director for the Basement Key, free the real Director under the city for the Card Key, then beat Proton, Ariana and Archer on the way to the top. The Director gives you the Rainbow Wing.', 'Took back the Radio Tower'),
  -- Radio Tower (SoulSilver)
  (100029, 10, 16, 'Radio Tower', 'Take the Goldenrod Radio Tower back from Team Rocket. Get in dressed as a Grunt, beat Petrel posing as the Director for the Basement Key, free the real Director under the city for the Card Key, then beat Proton, Ariana and Archer on the way to the top. The Director gives you the Silver Wing.', 'Took back the Radio Tower'),
  -- Kimono Girls (HeartGold)
  (100030, 10, 15, 'Kimono Girls', 'Beat the five Kimono Girls one after another at the Ecruteak Dance Theater. They give you the Clear Bell, and their dance calls Ho-Oh to the roof of the Bell Tower. Catch it or defeat it.', 'Beat the Kimono Girls'),
  -- Kimono Girls (SoulSilver)
  (100030, 10, 16, 'Kimono Girls', 'Beat the five Kimono Girls one after another at the Ecruteak Dance Theater. They give you the Tidal Bell, and their dance calls Lugia deep in the Whirl Islands. Catch it or defeat it.', 'Beat the Kimono Girls'),
  -- Roaming Latias or Latios (HeartGold)
  (100033, 10, 15, 'Roaming Latias', 'Steven stops you outside the Pokémon Fan Club in Vermilion City when you fetch Copycat''s Lost Item. Latias then roams Kanto. Track it down and catch or defeat it.', NULL),
  -- Roaming Latias or Latios (SoulSilver)
  (100033, 10, 16, 'Roaming Latios', 'Steven stops you outside the Pokémon Fan Club in Vermilion City when you fetch Copycat''s Lost Item. Latios then roams Kanto. Track it down and catch or defeat it.', NULL),
  -- Kyogre or Groudon (HeartGold)
  (100050, 10, 15, 'Kyogre', 'After you beat Red, Mr. Pokémon gives you the Blue Orb. Take it to the Embedded Tower on Route 47 for Kyogre. Catch or defeat it.', NULL),
  -- Kyogre or Groudon (SoulSilver)
  (100050, 10, 16, 'Groudon', 'After you beat Red, Mr. Pokémon gives you the Red Orb. Take it to the Embedded Tower on Route 47 for Groudon. Catch or defeat it.', NULL);
