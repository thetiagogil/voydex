-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/011_bw.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Black / White shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Black / White shared by both games whose name, description or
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
  -- Dragonspiral Tower (Black)
  (110026, 11, 17, 'Dragonspiral Tower', 'Team Plasma has broken into Dragonspiral Tower. Climb past its Grunts to the top, where N wakes Zekrom. He tells you to find the second dragon and leaves on the first one''s back.', 'Climbed Dragonspiral Tower'),
  -- Dragonspiral Tower (White)
  (110026, 11, 18, 'Dragonspiral Tower', 'Team Plasma has broken into Dragonspiral Tower. Climb past its Grunts to the top, where N wakes Reshiram. He tells you to find the second dragon and leaves on the first one''s back.', 'Climbed Dragonspiral Tower'),
  -- Relic Castle (Black)
  (110027, 11, 17, 'Relic Castle', 'Alder sends you to the Relic Castle for the stone that holds the second dragon. Fight down through the Team Plasma Grunts to Ghetsis, who says it is not here. Lenora then hands you the Light Stone at Nacrene Museum.', 'Found the Light Stone in the Relic Castle'),
  -- Relic Castle (White)
  (110027, 11, 18, 'Relic Castle', 'Alder sends you to the Relic Castle for the stone that holds the second dragon. Fight down through the Team Plasma Grunts to Ghetsis, who says it is not here. Lenora then hands you the Dark Stone at Nacrene Museum.', 'Found the Dark Stone in the Relic Castle'),
  -- Legend Badge (Black)
  (110010, 11, 17, 'Legend Badge', 'Walk the dragon statues of Opelucid Gym and beat Drayden and his Dragon types. The Legend Badge makes every Pokémon obey you.', NULL),
  -- Legend Badge (White)
  (110010, 11, 18, 'Legend Badge', 'Walk the dragon statues of Opelucid Gym and beat Iris and her Dragon types. The Legend Badge makes every Pokémon obey you.', NULL),
  -- Pokémon League (Black)
  (110016, 11, 17, 'Pokémon League', 'Beat the Elite Four in any order at the Pokémon League. N has already beaten Alder, and his castle rises around the League. Climb to the throne room, where your stone becomes Reshiram. Catch it, then beat N and Ghetsis back to back.', 'Beat N and Ghetsis'),
  -- Pokémon League (White)
  (110016, 11, 18, 'Pokémon League', 'Beat the Elite Four in any order at the Pokémon League. N has already beaten Alder, and his castle rises around the League. Climb to the throne room, where your stone becomes Zekrom. Catch it, then beat N and Ghetsis back to back.', 'Beat N and Ghetsis'),
  -- Roaming Tornadus or Thundurus (Black)
  (110020, 11, 17, 'Roaming Tornadus', 'After the Legend Badge, a storm hits Route 7. Step into the house there and Tornadus starts roaming Unova. Track it down and catch or defeat it.', NULL),
  -- Roaming Tornadus or Thundurus (White)
  (110020, 11, 18, 'Roaming Thundurus', 'After the Legend Badge, a storm hits Route 7. Step into the house there and Thundurus starts roaming Unova. Track it down and catch or defeat it.', NULL);
