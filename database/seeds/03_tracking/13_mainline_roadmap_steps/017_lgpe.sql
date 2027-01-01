-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Let's Go, Pikachu! / Let's Go, Eevee! walkthrough, all
-- 18 parts (the order the story passes each place and reaches each beat, and
-- what happens there), with its location pages for the places.
-- Scope: Pokémon: Let's Go, Pikachu! / Let's Go, Eevee! Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Let's Go's Story roadmap, step by step, in Red / Blue's pattern: a place the
-- walkthrough passes (location_id) or a milestone (milestone_id), which sits
-- at its own place. Places repeat where the walkthrough comes back. Every
-- Let's Go milestone is one step where the walkthrough reaches it.
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there, which the detail
-- already shows.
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
  -- 1: Pallet Town
  (17001, 17, 1, 30, NULL, 'Your home town. Your friend Trace runs in to say Professor Oak has Pokémon for you both. The professor is out on Route 1.', NULL, NULL),
  -- 2: Route 1
  (17002, 17, 2, 38, NULL, 'Professor Oak is in the tall grass when a wild Pokémon jumps out at you.', NULL, NULL),
  -- 3: Receive Partner Pokémon (milestone)
  (17003, 17, 3, NULL, 170001, NULL, NULL, NULL),
  -- 4: Route 1
  (17004, 17, 4, 38, NULL, 'North to Viridian City. You catch wild Pokémon here by throwing Poké Balls, with no battle.', NULL, NULL),
  -- 5: Viridian City
  (17005, 17, 5, 76, NULL, 'The Poké Mart clerk has a Parcel for Professor Oak. The Gym is closed, and the road north is blocked for now.', NULL, NULL),
  -- 6: Route 1
  (17006, 17, 6, 38, NULL, 'Back south with the Parcel.', NULL, NULL),
  -- 7: Receive Pokédex (milestone)
  (17007, 17, 7, NULL, 170002, NULL, NULL, NULL),
  -- 8: Pallet Town
  (17008, 17, 8, 30, NULL, 'Trace''s sister gives you a Town Map on your way out.', NULL, NULL),
  -- 9: Viridian City
  (17009, 17, 9, 76, NULL, 'Trace is by the Pokémon Center, and the road north is open.', NULL, NULL),
  -- 10: Route 22
  (17010, 17, 10, 52, NULL, 'West of Viridian City. Trace is waiting for a battle a short way in.', NULL, NULL),
  -- 11: Trace (battle)
  (17011, 17, 11, 52, NULL, NULL, NULL, 17002),
  -- 12: Route 2
  (17012, 17, 12, 49, NULL, 'North to Viridian Forest.', NULL, NULL),
  -- 13: Viridian Forest
  (17013, 17, 13, 77, NULL, 'A maze of trees full of Bug Catchers.', NULL, NULL),
  -- 14: Pewter City
  (17014, 17, 14, 104, NULL, 'Trace meets you in town. Brock''s Gym uses Rock types, and only lets you in with a Grass or Water type. After you win, Blue, Professor Oak''s grandson, introduces himself.', NULL, NULL),
  -- 15: Boulder Badge (milestone)
  (17015, 17, 15, NULL, 170003, NULL, NULL, NULL),
  -- 16: Route 3
  (17016, 17, 16, 56, NULL, 'East of Pewter City, to the Pokémon Center at the foot of Mt. Moon.', NULL, NULL),
  -- 17: Mt. Moon
  (17017, 17, 17, 27, NULL, 'A cave full of Team Rocket Grunts hunting for fossils. Jessie and James ambush you by the last ladder. Past them, take the Helix Fossil or the Dome Fossil.', NULL, NULL),
  -- 18: Jessie & James (battle)
  (17018, 17, 18, 27, NULL, NULL, NULL, 17004),
  -- 19: Route 4
  (17019, 17, 19, 57, NULL, 'Down the ledges to Cerulean City.', NULL, NULL),
  -- 20: Cerulean City
  (17020, 17, 20, 9, NULL, 'Misty''s Gym uses Water types, and asks for a Pokémon of level 15 or more. Trace battles you by the bridge to Route 24. A Trainer in town gives you a Bulbasaur once you have caught 30 Pokémon.', NULL, NULL),
  -- 21: Trace (battle)
  (17021, 17, 21, 9, NULL, NULL, NULL, 17005),
  -- 22: Cascade Badge (milestone)
  (17022, 17, 22, NULL, 170004, NULL, NULL, NULL),
  -- 23: Route 24
  (17023, 17, 23, 54, NULL, 'Five trainers in a row on Nugget Bridge, then a Team Rocket Grunt who tries to recruit you. A Trainer past the bridge gives you a Charmander once you have caught 50 Pokémon.', NULL, NULL),
  -- 24: Route 25
  (17024, 17, 24, 55, NULL, 'A row of trainers on the way to Bill''s Sea Cottage at the end of the cape.', NULL, NULL),
  -- 25: Bill's Sea Cottage (milestone)
  (17025, 17, 25, NULL, 170029, NULL, NULL, NULL),
  -- 26: Route 24
  (17026, 17, 26, 54, NULL, 'Back over Nugget Bridge to Cerulean City.', NULL, NULL),
  -- 27: Cerulean City
  (17027, 17, 27, 9, NULL, 'A Team Rocket Grunt has robbed a house and blocks the back way out of town. Beat him to reach Route 5.', NULL, NULL),
  -- 28: Route 5
  (17028, 17, 28, 58, NULL, 'South to the Underground Path, since Saffron City''s guards won''t let you through.', NULL, NULL),
  -- 29: Route 6
  (17029, 17, 29, 59, NULL, 'Out of the Underground Path and south to Vermilion City.', NULL, NULL),
  -- 30: Vermilion City
  (17030, 17, 30, 74, NULL, 'Kanto''s port. Show your S.S. Ticket at the harbour. Lt. Surge''s Gym uses Electric types, behind a tree that needs Chop Down. Officer Jenny gives you a Squirtle once you have caught 60 Pokémon. Show a Trainer five Growlithe for a Persian, or five Meowth for an Arcanine in Let''s Go, Eevee!.', NULL, NULL),
  -- 31: S.S. Anne (milestone)
  (17031, 17, 31, NULL, 170020, NULL, NULL, NULL),
  -- 32: Thunder Badge (milestone)
  (17032, 17, 32, NULL, 170005, NULL, NULL, NULL),
  -- 33: Route 11
  (17033, 17, 33, 40, NULL, 'East of Vermilion City, to Diglett''s Cave.', NULL, NULL),
  -- 34: Diglett's Cave
  (17034, 17, 34, 13, NULL, 'A long tunnel under Kanto to Route 2.', NULL, NULL),
  -- 35: Route 2
  (17035, 17, 35, 49, NULL, 'One of Professor Oak''s aides, in the gate on the east side, teaches your partner the Secret Technique Light Up.', NULL, NULL),
  -- 36: Cerulean City
  (17036, 17, 36, 9, NULL, 'Back in Cerulean City, chop down the tree east of town to reach Route 9.', NULL, NULL),
  -- 37: Route 9
  (17037, 17, 37, 62, NULL, 'East to Rock Tunnel.', NULL, NULL),
  -- 38: Route 10
  (17038, 17, 38, 39, NULL, 'A Pokémon Center stands at the north mouth of Rock Tunnel.', NULL, NULL),
  -- 39: Rock Tunnel
  (17039, 17, 39, 37, NULL, 'Pitch dark without Light Up.', NULL, NULL),
  -- 40: Lavender Town
  (17040, 17, 40, 23, NULL, 'A quiet town under Pokémon Tower. A Cubone runs into the tower with Trace behind it. Afterward, Jessie and James lead it away toward Celadon City.', NULL, NULL),
  -- 41: Pokémon Tower
  (17041, 17, 41, 33, NULL, 'Trace battles you on the second floor. Ghosts you can''t make out bar the way further up.', NULL, NULL),
  -- 42: Trace (battle)
  (17042, 17, 42, 33, NULL, NULL, NULL, 17009),
  -- 43: Route 8
  (17043, 17, 43, 61, NULL, 'West to Saffron City, whose guards still turn you away. Take the Underground Path.', NULL, NULL),
  -- 44: Route 7
  (17044, 17, 44, 60, NULL, 'A short road into Celadon City.', NULL, NULL),
  -- 45: Celadon City
  (17045, 17, 45, 6, NULL, 'Kanto''s biggest city, with a Department Store and the Game Corner. Erika''s Gym uses Grass types, and asks to see a cute Pokémon. Brock, in town, gives you some Tea. Jessie and James are playing the machines in the Game Corner.', NULL, NULL),
  -- 46: Rainbow Badge (milestone)
  (17046, 17, 46, NULL, 170006, NULL, NULL, NULL),
  -- 47: Rocket Hideout (milestone)
  (17047, 17, 47, NULL, 170021, NULL, NULL, NULL),
  -- 48: Route 7
  (17048, 17, 48, 60, NULL, 'Back east with the Silph Scope.', NULL, NULL),
  -- 49: Route 8
  (17049, 17, 49, 61, NULL, 'East again to Lavender Town.', NULL, NULL),
  -- 50: Lavender Town
  (17050, 17, 50, 23, NULL, 'With the Silph Scope, the ghosts in Pokémon Tower show themselves.', NULL, NULL),
  -- 51: Pokémon Tower (milestone)
  (17051, 17, 51, NULL, 170028, NULL, NULL, NULL),
  -- 52: Route 8
  (17052, 17, 52, 61, NULL, 'West to Saffron City''s gate. The guard lets you through for the Tea.', NULL, NULL),
  -- 53: Saffron City
  (17053, 17, 53, 133, NULL, 'Give the Tea to a guard and the gates open. Team Rocket holds the city and Silph Co., where Blue and Trace meet you and a worker on 7F gives you a Lapras. Once Giovanni is beaten, a Silph worker in town gives you a Porygon.', NULL, NULL),
  -- 54: Choose Dojo Pokémon (milestone)
  (17054, 17, 54, NULL, 170031, NULL, NULL, NULL),
  -- 55: Silph Co. (milestone)
  (17055, 17, 55, NULL, 170022, NULL, NULL, NULL),
  -- 56: Marsh Badge (milestone)
  (17056, 17, 56, NULL, 170009, NULL, NULL, NULL),
  -- 57: Route 7
  (17057, 17, 57, 60, NULL, 'West out of Saffron City.', NULL, NULL),
  -- 58: Celadon City
  (17058, 17, 58, 6, NULL, 'Through town to its west exit, where Route 16 begins.', NULL, NULL),
  -- 59: Route 16
  (17059, 17, 59, 45, NULL, 'West of Celadon City. A Snorlax sleeps across the way to Pokémon Road.', NULL, NULL),
  -- 60: Snorlax (milestone)
  (17060, 17, 60, NULL, 170007, NULL, NULL, NULL),
  -- 61: Route 17
  (17061, 17, 61, 46, NULL, 'Pokémon Road, a long run downhill over the sea. Jessie and James battle you on the way.', NULL, NULL),
  -- 62: Jessie & James (battle)
  (17062, 17, 62, 46, NULL, NULL, NULL, 17020),
  -- 63: Route 18
  (17063, 17, 63, 47, NULL, 'The end of Pokémon Road, leading east to Fuchsia City.', NULL, NULL),
  -- 64: Fuchsia City
  (17064, 17, 64, 18, NULL, 'Koga''s Gym uses Poison types, and asks for 50 kinds of Pokémon caught. A man with a Lapras outside GO Park teaches your partner Sea Skim. Bring the Warden his Gold Teeth and he teaches it Strong Push.', NULL, NULL),
  -- 65: Soul Badge (milestone)
  (17065, 17, 65, NULL, 170008, NULL, NULL, NULL),
  -- 66: Route 15
  (17066, 17, 66, 44, NULL, 'A side trip east from Fuchsia City.', NULL, NULL),
  -- 67: Route 14
  (17067, 17, 67, 43, NULL, 'North along the coast.', NULL, NULL),
  -- 68: Route 13
  (17068, 17, 68, 42, NULL, 'A maze of fences by the sea.', NULL, NULL),
  -- 69: Route 12
  (17069, 17, 69, 41, NULL, 'North along the coast to Lavender Town.', NULL, NULL),
  -- 70: Zapdos (milestone)
  (17070, 17, 70, NULL, 170023, NULL, NULL, NULL),
  -- 71: Route 19
  (17071, 17, 71, 48, NULL, 'Sea Skim south from Fuchsia City''s beach. Jessie and James dig up the Warden''s Gold Teeth here and throw them at you.', NULL, NULL),
  -- 72: Route 20
  (17072, 17, 72, 50, NULL, 'West across the sea, through the Seafoam Islands.', NULL, NULL),
  -- 73: Articuno (milestone)
  (17073, 17, 73, NULL, 170024, NULL, NULL, NULL),
  -- 74: Cinnabar Island
  (17074, 17, 74, 11, NULL, 'A volcano island. Blaine''s Gym is locked, and its key is in the Pokémon Mansion.', NULL, NULL),
  -- 75: Cinnabar Lab
  (17075, 17, 75, 12, NULL, 'A side trip to the lab, where a scientist brings fossils back to life.', NULL, NULL),
  -- 76: Pokémon Mansion (milestone)
  (17076, 17, 76, NULL, 170030, NULL, NULL, NULL),
  -- 77: Volcano Badge (milestone)
  (17077, 17, 77, NULL, 170010, NULL, NULL, NULL),
  -- 78: Route 21
  (17078, 17, 78, 51, NULL, 'North by sea to Pallet Town.', NULL, NULL),
  -- 79: Pallet Town
  (17079, 17, 79, 30, NULL, 'Through your home town.', NULL, NULL),
  -- 80: Route 1
  (17080, 17, 80, 38, NULL, 'North to Viridian City.', NULL, NULL),
  -- 81: Viridian City
  (17081, 17, 81, 76, NULL, 'Trace is outside the Gym, which is still shut. The two of you go to ask Professor Oak.', NULL, NULL),
  -- 82: Pallet Town
  (17082, 17, 82, 30, NULL, 'Blue is at the lab. He gives you Mega Stones and goes to open the Gym in Viridian City.', NULL, NULL),
  -- 83: Route 1
  (17083, 17, 83, 38, NULL, 'North once more to Viridian City.', NULL, NULL),
  -- 84: Earth Badge (milestone)
  (17084, 17, 84, NULL, 170011, NULL, NULL, NULL),
  -- 85: Route 22
  (17085, 17, 85, 52, NULL, 'Trace battles you once more on the way to the League gate.', NULL, NULL),
  -- 86: Trace (battle)
  (17086, 17, 86, 52, NULL, NULL, NULL, 17026),
  -- 87: Route 23
  (17087, 17, 87, 53, NULL, 'The badge gates, one for each badge.', NULL, NULL),
  -- 88: Moltres (milestone)
  (17088, 17, 88, NULL, 170025, NULL, NULL, NULL),
  -- 89: Indigo Plateau
  (17089, 17, 89, 21, NULL, 'The last Pokémon Center and shop. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 90: Pokémon League (milestone)
  (17090, 17, 90, NULL, 170016, NULL, NULL, NULL),
  -- 91: Blue (milestone)
  (17091, 17, 91, NULL, 170018, NULL, NULL, NULL),
  -- 92: Mewtwo (milestone)
  (17092, 17, 92, NULL, 170026, NULL, NULL, NULL),
  -- 93: Green (milestone)
  (17093, 17, 93, NULL, 170019, NULL, NULL, NULL),
  -- 94: Red (milestone)
  (17094, 17, 94, NULL, 170027, NULL, NULL, NULL);
