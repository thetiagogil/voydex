-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/014_oras.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Omega Ruby / Alpha Sapphire shared
-- milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Omega Ruby / Alpha Sapphire shared by both games whose name,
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
  -- Rusturf Tunnel (Omega Ruby)
  (140034, 14, 23, 'Rusturf Tunnel', 'Chase the Team Magma Grunt into Rusturf Tunnel and win back the Devon Parts and Mr. Briney''s Wingull. Mr. Stone of Devon upgrades your PokéNav Plus with the BuzzNav and gives you a Letter for Steven and the parts to deliver.', 'Won back the Devon Parts'),
  -- Rusturf Tunnel (Alpha Sapphire)
  (140034, 14, 24, 'Rusturf Tunnel', 'Chase the Team Aqua Grunt into Rusturf Tunnel and win back the Devon Parts and Mr. Briney''s Wingull. Mr. Stone of Devon upgrades your PokéNav Plus with the BuzzNav and gives you a Letter for Steven and the parts to deliver.', 'Won back the Devon Parts'),
  -- Oceanic Museum (Omega Ruby)
  (140035, 14, 23, 'Oceanic Museum', 'Hand the Devon Parts to Captain Stern in Slateport City''s Oceanic Museum. Beat the two Grunts who try to take them, and meet Maxie.', 'Delivered the Devon Parts'),
  -- Oceanic Museum (Alpha Sapphire)
  (140035, 14, 24, 'Oceanic Museum', 'Hand the Devon Parts to Captain Stern in Slateport City''s Oceanic Museum. Beat the two Grunts who try to take them, and meet Archie.', 'Delivered the Devon Parts'),
  -- Meteor Falls (Omega Ruby)
  (140036, 14, 23, 'Meteor Falls', 'Follow your rival to Meteor Falls, where Team Magma has cornered Professor Cozmo. Beat the Admin and a Grunt in a Multi Battle beside your rival. They leave for Mt. Chimney with the Meteorite all the same.', 'Followed the Meteorite to Meteor Falls'),
  -- Meteor Falls (Alpha Sapphire)
  (140036, 14, 24, 'Meteor Falls', 'Follow your rival to Meteor Falls, where Team Aqua has cornered Professor Cozmo. Beat the Admin and a Grunt in a Multi Battle beside your rival. They leave for Mt. Chimney with the Meteorite all the same.', 'Followed the Meteorite to Meteor Falls'),
  -- Mt. Chimney (Omega Ruby)
  (140019, 14, 23, 'Mt. Chimney', 'Ride the cable car up Mt. Chimney. Beat the Admin on the glass bridge and then Maxie at the crater. He gives up the Meteorite and leaves for Mt. Pyre.', 'Stopped the Meteorite machine'),
  -- Mt. Chimney (Alpha Sapphire)
  (140019, 14, 24, 'Mt. Chimney', 'Ride the cable car up Mt. Chimney. Beat the Admin on the glass bridge and then Archie at the crater. He gives up the Meteorite and leaves for Mt. Pyre.', 'Stopped the Meteorite machine'),
  -- Southern Island (Omega Ruby)
  (140037, 14, 23, 'Southern Island', 'Latias carries you and Steven to Southern Island, where Latios is hiding from Team Magma. Beat the Admin and a Grunt in a Multi Battle beside Steven. Latios joins you, and Steven gives you the Mega Bracelet.', 'Got the Mega Bracelet from Steven'),
  -- Southern Island (Alpha Sapphire)
  (140037, 14, 24, 'Southern Island', 'Latios carries you and Steven to Southern Island, where Latias is hiding from Team Aqua. Beat the Admin and a Grunt in a Multi Battle beside Steven. Latias joins you, and Steven gives you the Mega Bracelet.', 'Got the Mega Bracelet from Steven'),
  -- Weather Institute (Omega Ruby)
  (140038, 14, 23, 'Weather Institute', 'Free the Weather Institute on Route 119 from Team Magma and beat their Admin on the second floor. The scientists give you a Castform.', 'Freed the Weather Institute'),
  -- Weather Institute (Alpha Sapphire)
  (140038, 14, 24, 'Weather Institute', 'Free the Weather Institute on Route 119 from Team Aqua and beat their Admin on the second floor. The scientists give you a Castform.', 'Freed the Weather Institute'),
  -- Mt. Pyre (Omega Ruby)
  (140039, 14, 23, 'Mt. Pyre', 'Climb to the summit of Mt. Pyre. Maxie takes one of the two orbs kept there and leaves his Admin to battle you. The old couple hands you the orb that is left.', 'Got the orb at the top of Mt. Pyre'),
  -- Mt. Pyre (Alpha Sapphire)
  (140039, 14, 24, 'Mt. Pyre', 'Climb to the summit of Mt. Pyre. Archie takes one of the two orbs kept there and leaves his Admin to battle you. The old couple hands you the orb that is left.', 'Got the orb at the top of Mt. Pyre'),
  -- Team Magma or Aqua Hideout (Omega Ruby)
  (140040, 14, 23, 'Team Magma Hideout', 'Storm Team Magma''s hideout in the cove at Lilycove City. Take the warp panels to the Master Ball and beat the Admin by the stolen submarine. The boss gets away in it.', 'Stormed the hideout in Lilycove City'),
  -- Team Magma or Aqua Hideout (Alpha Sapphire)
  (140040, 14, 24, 'Team Aqua Hideout', 'Storm Team Aqua''s hideout in the cove at Lilycove City. Take the warp panels to the Master Ball and beat the Admin by the stolen submarine. The boss gets away in it.', 'Stormed the hideout in Lilycove City'),
  -- Seafloor Cavern (Omega Ruby)
  (140020, 14, 23, 'Seafloor Cavern', 'Dive on Route 128 into the Seafloor Cavern and push through its boulder rooms. Beat Maxie. The orb wakes Groudon, which changes into its Primal form and leaves for Sootopolis City.', 'Reached the Seafloor Cavern''s depths'),
  -- Seafloor Cavern (Alpha Sapphire)
  (140020, 14, 24, 'Seafloor Cavern', 'Dive on Route 128 into the Seafloor Cavern and push through its boulder rooms. Beat Archie. The orb wakes Kyogre, which changes into its Primal form and leaves for Sootopolis City.', 'Reached the Seafloor Cavern''s depths'),
  -- Cave of Origin (Omega Ruby)
  (140033, 14, 23, 'Cave of Origin', 'Put on the Magma Suit and ride down into the Cave of Origin in Sootopolis City. Face Primal Groudon at the bottom. Catch it or defeat it and the weather settles.', NULL),
  -- Cave of Origin (Alpha Sapphire)
  (140033, 14, 24, 'Cave of Origin', 'Put on the Aqua Suit and ride down into the Cave of Origin in Sootopolis City. Face Primal Kyogre at the bottom. Catch it or defeat it and the weather settles.', NULL),
  -- Ho-Oh or Lugia (Omega Ruby)
  (140023, 14, 23, 'Ho-Oh', 'Find the Scanner in Sea Mauville and trade it to Captain Stern for the Clear Bell. Ho-Oh then waits at Sea Mauville. Catch or defeat it.', NULL),
  -- Ho-Oh or Lugia (Alpha Sapphire)
  (140023, 14, 24, 'Lugia', 'Find the Scanner in Sea Mauville and trade it to Captain Stern for the Tidal Bell. Lugia then waits at Sea Mauville. Catch or defeat it.', NULL),
  -- Tornadus or Thundurus (Omega Ruby)
  (140045, 14, 23, 'Tornadus', 'Soar into the black cloud above Fortree City with a Castform in your party for Tornadus. Catch or defeat it.', NULL),
  -- Tornadus or Thundurus (Alpha Sapphire)
  (140045, 14, 24, 'Thundurus', 'Soar into the black cloud above Fortree City with a Castform in your party for Thundurus. Catch or defeat it.', NULL),
  -- Palkia or Dialga (Omega Ruby)
  (140053, 14, 23, 'Palkia', 'Soar into the rift south of Dewford Town with Uxie, Mesprit and Azelf in your party for Palkia. Catch or defeat it.', NULL),
  -- Palkia or Dialga (Alpha Sapphire)
  (140053, 14, 24, 'Dialga', 'Soar into the rift south of Dewford Town with Uxie, Mesprit and Azelf in your party for Dialga. Catch or defeat it.', NULL),
  -- Reshiram or Zekrom (Omega Ruby)
  (140031, 14, 23, 'Reshiram', 'Soar to the Fabled Cave with a level 100 Pokémon in your party. Reshiram waits there. Catch or defeat it.', NULL),
  -- Reshiram or Zekrom (Alpha Sapphire)
  (140031, 14, 24, 'Zekrom', 'Soar to the Fabled Cave with a level 100 Pokémon in your party. Zekrom waits there. Catch or defeat it.', NULL),
  -- Mirage Spots (Omega Ruby)
  (140041, 14, 23, 'Mirage Spots', 'Once Latios can fly you over Hoenn, a different Mirage spot appears each day: a cave, a forest, an island or a mountain. Each one has its own rare Pokémon.', 'Found the Mirage spots'),
  -- Mirage Spots (Alpha Sapphire)
  (140041, 14, 24, 'Mirage Spots', 'Once Latias can fly you over Hoenn, a different Mirage spot appears each day: a cave, a forest, an island or a mountain. Each one has its own rare Pokémon.', 'Found the Mirage spots');
