-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/016_usum.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Ultra Sun / Ultra Moon shared
-- milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Ultra Sun / Ultra Moon shared by both games whose name,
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
  -- Ilima's Trial (Ultra Sun)
  (160003, 16, 27, 'Ilima''s Trial', 'Find the three Pokémon hiding in the dens of Verdant Cavern, then beat the Totem Pokémon, Gumshoos. Ilima gives you Normalium Z.', NULL),
  -- Ilima's Trial (Ultra Moon)
  (160003, 16, 28, 'Ilima''s Trial', 'Find the three Pokémon hiding in the dens of Verdant Cavern, then beat the Totem Pokémon, Raticate. Ilima gives you Normalium Z.', NULL),
  -- Ultra Necrozma (Ultra Sun)
  (160015, 16, 27, 'Ultra Necrozma', 'At the altar above Vast Poni Canyon, Necrozma comes through an Ultra Wormhole and takes over Nebby. Beat it as Dusk Mane Necrozma. Then ride to Ultra Megalopolis and beat Ultra Necrozma on Megalo Tower to bring Alola''s light back.', 'Faced Ultra Necrozma'),
  -- Ultra Necrozma (Ultra Moon)
  (160015, 16, 28, 'Ultra Necrozma', 'At the altar above Vast Poni Canyon, Necrozma comes through an Ultra Wormhole and takes over Nebby. Beat it as Dawn Wings Necrozma. Then ride to Ultra Megalopolis and beat Ultra Necrozma on Megalo Tower to bring Alola''s light back.', 'Faced Ultra Necrozma'),
  -- Solgaleo or Lunala (Ultra Sun)
  (160024, 16, 27, 'Solgaleo', 'After you become Champion, Lillie waits on the plank bridge of Mahalo Trail with Nebby, now Solgaleo. Catch or defeat it.', NULL),
  -- Solgaleo or Lunala (Ultra Moon)
  (160024, 16, 28, 'Lunala', 'After you become Champion, Lillie waits on the plank bridge of Mahalo Trail with Nebby, now Lunala. Catch or defeat it.', NULL),
  -- Blacephalon or Stakataka (Ultra Sun)
  (160031, 16, 27, 'Blacephalon', 'After you become Champion, help the Ultra Recon Squad and Hau with the Blacephalon loose in Poni Grove. Catch or defeat them.', NULL),
  -- Blacephalon or Stakataka (Ultra Moon)
  (160031, 16, 28, 'Stakataka', 'After you become Champion, help the Ultra Recon Squad and Hau with the Stakataka loose in Poni Grove. Catch or defeat them.', NULL);
