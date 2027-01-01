-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Isle of Armor story and location pages.
-- Scope: Pokémon Sword / Shield: The Isle of Armor Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- The Isle of Armor's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the story passes (location_id) or a milestone (milestone_id).
-- A place step carries a note on what happens there, and never lists the
-- Pokémon found there.
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_steps (
  id,
  version_group_id,
  sort_order,
  location_id,
  milestone_id,
  note,
  game_id,
  battle_id
) VALUES
  -- 1: Fields of Honor
  (19001, 19, 1, 588, NULL, 'The fields around the island''s station. Klara in Sword or Avery in Shield, a student of the dojo, takes you for the new student and battles you. A hiker asks you to find the Alolan Diglett hidden across the island. He gives you Alolan Pokémon as you find more.', NULL, NULL),
  -- 2: Klara / Avery (battle)
  (19002, 19, 2, 588, NULL, NULL, NULL, 19001),
  -- 3: Master Dojo
  (19003, 19, 3, 612, NULL, 'The dojo of Mustard, once Galar''s Champion. He tests you on the battle court and takes you on as a student.', NULL, NULL),
  -- 4: Arrive at the Isle of Armor (milestone)
  (19004, 19, 4, NULL, 190001, NULL, NULL, NULL),
  -- 5: Soothing Wetlands
  (19005, 19, 5, 640, NULL, 'The first trial. Three fast Slowpoke have run off with the dojo uniform. Chase each one down and beat it.', NULL, NULL),
  -- 6: Master Dojo
  (19006, 19, 6, 612, NULL, 'Bring the uniform back. For passing the first trial, you are given a Bulbasaur or a Squirtle that can Gigantamax.', NULL, NULL),
  -- 7: Choose Dojo Starter (milestone)
  (19007, 19, 7, NULL, 190003, NULL, NULL, NULL),
  -- 8: Forest of Focus
  (19008, 19, 8, 589, NULL, 'The second trial sends you after three Max Mushrooms. The way runs through this forest.', NULL, NULL),
  -- 9: Training Lowlands
  (19009, 19, 9, 649, NULL, 'Open ground past the forest, with the Warm-Up Tunnel on its far side.', NULL, NULL),
  -- 10: Warm-Up Tunnel
  (19010, 19, 10, 653, NULL, 'Max Mushrooms grow at the far end. Your rival gets there first and battles you for them.', NULL, NULL),
  -- 11: Klara / Avery (battle)
  (19011, 19, 11, 653, NULL, NULL, NULL, 19003),
  -- 12: Master Dojo
  (19012, 19, 12, 612, NULL, 'The third trial, back at the dojo. You and your rival are the only two left, and the secret armor goes to whoever wins on the battle court. The armor is a Kubfu.', NULL, NULL),
  -- 13: Dojo Trials (milestone)
  (19013, 19, 13, NULL, 190002, NULL, NULL, NULL),
  -- 14: Challenge Beach
  (19014, 19, 14, 579, NULL, 'Mustard marks views around the island to show Kubfu. The first way runs past the Soothing Wetlands and along this beach, where the Tower of Waters stands.', NULL, NULL),
  -- 15: Courageous Cavern
  (19015, 19, 15, 582, NULL, 'A cave on the way to the next view.', NULL, NULL),
  -- 16: Loop Lagoon
  (19016, 19, 16, 611, NULL, 'A lagoon by the sea. A student of the dojo is here to share the view.', NULL, NULL),
  -- 17: Brawlers' Cave
  (19017, 19, 17, 577, NULL, 'A cave through to Challenge Road.', NULL, NULL),
  -- 18: Challenge Road
  (19018, 19, 18, 580, NULL, 'A climb through the hills. The Tower of Darkness stands at its end.', NULL, NULL),
  -- 19: Potbottom Desert
  (19019, 19, 19, 623, NULL, 'A desert in the middle of the island, on the way round.', NULL, NULL),
  -- 20: Choose Tower (milestone)
  (19020, 19, 20, NULL, 190005, NULL, NULL, NULL),
  -- 21: Tower of Two Fists (milestone)
  (19021, 19, 21, NULL, 190006, NULL, NULL, NULL),
  -- 22: Master Dojo
  (19022, 19, 22, 612, NULL, 'Back at the dojo, Hop is studying Dynamax. Urshifu can Gigantamax, but it won''t take Max Soup without a secret ingredient that Mustard has forgotten.', NULL, NULL),
  -- 23: Forest of Focus
  (19023, 19, 23, 589, NULL, 'Hop thinks the ingredient is honey and looks for nectar here. A lost Pokémon needs its parent found first.', NULL, NULL),
  -- 24: Honeycalm Sea
  (19024, 19, 24, 604, NULL, 'Across the sea from the Training Lowlands, around Honeycalm Island.', NULL, NULL),
  -- 25: Honeycalm Island
  (19025, 19, 25, 603, NULL, 'An island out at sea. A Dynamax Vespiquen guards the Max Honey at its tree. Beat it with Hop.', NULL, NULL),
  -- 26: Master Dojo
  (19026, 19, 26, 612, NULL, 'Back at the dojo, make the Max Soup for Urshifu. Mustard is waiting on the battle court, this time at full strength. After you beat him, his son Hyde gives you a Porygon.', NULL, NULL),
  -- 27: Mustard (milestone)
  (19027, 19, 27, NULL, 190007, NULL, NULL, NULL),
  -- 28: Workout Sea
  (19028, 19, 28, 658, NULL, 'A side trip by sea south of the Fields of Honor. A woman on the island with stone arches makes a Galarica Cuff from eight Galarica Twigs.', NULL, NULL),
  -- 29: Stepping-Stone Sea
  (19029, 19, 29, 644, NULL, 'Sea west of the Workout Sea, dotted with islets.', NULL, NULL),
  -- 30: Insular Sea
  (19030, 19, 30, 607, NULL, 'Outlying islands north of the Stepping-Stone Sea, at the far west of the island.', NULL, NULL);
