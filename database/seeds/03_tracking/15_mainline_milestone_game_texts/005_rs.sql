-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/005_rs.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Ruby / Sapphire shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Ruby / Sapphire shared by both games whose name, description
-- or history title differs between them. A Play reads its own game's words, so
-- it never names the other game (#542). The milestone keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Rusturf Tunnel (Ruby)
  (50024, 5, 7, 'Rusturf Tunnel', 'Chase the Team Magma Grunt into Rusturf Tunnel and win back the Devon Goods and Mr. Briney''s Wingull. Mr. Stone of Devon gives you a PokéNav, a Letter for Steven and the goods to deliver.', 'Won back the Devon Goods'),
  -- Rusturf Tunnel (Sapphire)
  (50024, 5, 8, 'Rusturf Tunnel', 'Chase the Team Aqua Grunt into Rusturf Tunnel and win back the Devon Goods and Mr. Briney''s Wingull. Mr. Stone of Devon gives you a PokéNav, a Letter for Steven and the goods to deliver.', 'Won back the Devon Goods'),
  -- Oceanic Museum (Ruby)
  (50025, 5, 7, 'Oceanic Museum', 'Hand the Devon Goods to Captain Stern in Slateport City''s Oceanic Museum. Beat the two Grunts who try to take them, and meet Maxie.', 'Delivered the Devon Goods'),
  -- Oceanic Museum (Sapphire)
  (50025, 5, 8, 'Oceanic Museum', 'Hand the Devon Goods to Captain Stern in Slateport City''s Oceanic Museum. Beat the two Grunts who try to take them, and meet Archie.', 'Delivered the Devon Goods'),
  -- Meteor Falls (Ruby)
  (50026, 5, 7, 'Meteor Falls', 'Follow the trail to Meteor Falls, where Team Magma takes Professor Cozmo''s Meteorite and leaves for Mt. Chimney. The rival team''s leader goes after them.', 'Followed the Meteorite to Meteor Falls'),
  -- Meteor Falls (Sapphire)
  (50026, 5, 8, 'Meteor Falls', 'Follow the trail to Meteor Falls, where Team Aqua takes Professor Cozmo''s Meteorite and leaves for Mt. Chimney. The rival team''s leader goes after them.', 'Followed the Meteorite to Meteor Falls'),
  -- Mt. Chimney (Ruby)
  (50018, 5, 7, 'Mt. Chimney', 'Ride the cable car up Mt. Chimney. Beat the Admin and then Maxie to stop the Meteorite machine at the crater. Take the Meteorite back for Professor Cozmo.', 'Stopped the Meteorite machine'),
  -- Mt. Chimney (Sapphire)
  (50018, 5, 8, 'Mt. Chimney', 'Ride the cable car up Mt. Chimney. Beat the Admin and then Archie to stop the Meteorite machine at the crater. Take the Meteorite back for Professor Cozmo.', 'Stopped the Meteorite machine'),
  -- Weather Institute (Ruby)
  (50027, 5, 7, 'Weather Institute', 'Free the Weather Institute on Route 119 from Team Magma and beat their Admin on the second floor. The scientists give you a Castform.', 'Freed the Weather Institute'),
  -- Weather Institute (Sapphire)
  (50027, 5, 8, 'Weather Institute', 'Free the Weather Institute on Route 119 from Team Aqua and beat their Admin on the second floor. The scientists give you a Castform.', 'Freed the Weather Institute'),
  -- Mt. Pyre (Ruby)
  (50028, 5, 7, 'Mt. Pyre', 'Climb to the summit of Mt. Pyre. Maxie steals one of the two orbs kept there, and the old couple hands you the one that is left.', 'Got the orb at the top of Mt. Pyre'),
  -- Mt. Pyre (Sapphire)
  (50028, 5, 8, 'Mt. Pyre', 'Climb to the summit of Mt. Pyre. Archie steals one of the two orbs kept there, and the old couple hands you the one that is left.', 'Got the orb at the top of Mt. Pyre'),
  -- Team Magma or Aqua Hideout (Ruby)
  (50029, 5, 7, 'Team Magma Hideout', 'Storm Team Magma''s hideout in the cove at Lilycove City. Take the warp panels to the Master Ball in the boss''s office and beat the Admin by the stolen submarine. The boss gets away in it.', 'Stormed the hideout in Lilycove City'),
  -- Team Magma or Aqua Hideout (Sapphire)
  (50029, 5, 8, 'Team Aqua Hideout', 'Storm Team Aqua''s hideout in the cove at Lilycove City. Take the warp panels to the Master Ball in the boss''s office and beat the Admin by the stolen submarine. The boss gets away in it.', 'Stormed the hideout in Lilycove City'),
  -- Seafloor Cavern (Ruby)
  (50019, 5, 7, 'Seafloor Cavern', 'Dive on Route 128 into the Seafloor Cavern and push through its boulder rooms. Beat the Admin and then Maxie. The orb wakes Groudon, which escapes to Sootopolis City.', 'Reached the Seafloor Cavern''s depths'),
  -- Seafloor Cavern (Sapphire)
  (50019, 5, 8, 'Seafloor Cavern', 'Dive on Route 128 into the Seafloor Cavern and push through its boulder rooms. Beat the Admin and then Archie. The orb wakes Kyogre, which escapes to Sootopolis City.', 'Reached the Seafloor Cavern''s depths'),
  -- Cave of Origin (Ruby)
  (50023, 5, 7, 'Cave of Origin', 'Go down the Cave of Origin in Sootopolis City with the orb from Mt. Pyre and face Groudon. Catch it or beat it and the weather settles.', NULL),
  -- Cave of Origin (Sapphire)
  (50023, 5, 8, 'Cave of Origin', 'Go down the Cave of Origin in Sootopolis City with the orb from Mt. Pyre and face Kyogre. Catch it or beat it and the weather settles.', NULL),
  -- Roaming Latios or Latias (Ruby)
  (50022, 5, 7, 'Roaming Latios', 'After the Hall of Fame, watch the news on the TV at home in Littleroot Town. Latios then roams Hoenn. Track it down and catch or defeat it.', NULL),
  -- Roaming Latios or Latias (Sapphire)
  (50022, 5, 8, 'Roaming Latias', 'After the Hall of Fame, watch the news on the TV at home in Littleroot Town. Latias then roams Hoenn. Track it down and catch or defeat it.', NULL);
