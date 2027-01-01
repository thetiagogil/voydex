-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Red / Blue walkthrough (the order the story passes
-- each place and reaches each beat), with its location pages for the places.
-- Scope: Pokémon Red / Blue Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Red / Blue's Story roadmap, step by step: a place the walkthrough passes
-- (location_id) or a milestone (milestone_id), which sits at its own place.
-- Places repeat where the walkthrough comes back, and the walk back is steps
-- too, so each step is next to the one before it (Route 7, the Underground
-- Path and Route 8 on the way back to Lavender Town). Every place you walk
-- through is a step, so each one can be ticked, and the seed audit holds the
-- route to it (rules/story-routes.mjs): a cave or a sea cave on the way is a
-- place of its own (Seafoam Islands, Victory Road), and a building is
-- entered from its town (Pewter City before its museum). Every Red / Blue
-- milestone is one step, side content and post-game included, where the
-- walkthrough reaches it (the Fighting Dojo before the Marsh Badge, the
-- Seafoam Islands on the way to Cinnabar Island, the optional Power Plant
-- as soon as the Safari Zone's Surf opens it, Victory Road before the Indigo
-- Plateau).
-- A place step carries a note on what happens there: who gives you what,
-- what a path needs, what blocks the way and the Gym's type. It shows in the
-- place's detail only, and never lists the Pokémon found there, which the
-- detail already shows. Only the way the story takes gets places: an
-- optional milestone sits where it's reached, with no route of its own (no
-- Route 10 for the Power Plant).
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
  (1001, 1, 1, 30, NULL, 'Your home town, where the journey starts. Walk toward the tall grass north of town and Professor Oak stops you. He takes you back to his lab to choose your first Pokémon.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (1002, 1, 2, NULL, 10001, NULL, NULL, NULL),
  -- 3: Route 1
  (1003, 1, 3, 38, NULL, 'The first route out of Pallet Town, with ledges you can only hop down. A Poké Mart clerk hands you a free Potion on the way to Viridian City.', NULL, NULL),
  -- 4: Viridian City
  (1004, 1, 4, 76, NULL, 'The Poké Mart clerk asks you to take Oak''s Parcel back to Professor Oak, and you can''t shop until you do. An old man blocks the road north. The Gym is locked for now.', NULL, NULL),
  -- 5: Route 1
  (1005, 1, 5, 38, NULL, 'Back south to Pallet Town with Oak''s Parcel. Hopping down the ledges makes the trip quicker this way.', NULL, NULL),
  -- 6: Pallet Town
  (1006, 1, 6, 30, NULL, 'Bring the Parcel back to Professor Oak. He gives you and Blue a Pokédex each and asks you to fill it. Blue''s sister Daisy gives you a Town Map next door.', NULL, NULL),
  -- 7: Receive Pokédex (milestone)
  (1007, 1, 7, NULL, 10002, NULL, NULL, NULL),
  -- 8: Route 1
  (1008, 1, 8, 38, NULL, 'North again toward Viridian City, now with a Pokédex to fill.', NULL, NULL),
  -- 9: Viridian City
  (1009, 1, 9, 76, NULL, 'The old man has had his coffee and shows you how to catch a Pokémon. The road north is open, and the Poké Mart now sells Poké Balls.', NULL, NULL),
  -- 10: Route 22
  (1010, 1, 10, 52, NULL, 'West of Viridian City. If you come here before beating Brock, Blue walks up and battles you, with no way to refuse. Stay away until then and you skip it. Further west, the gate to the Pokémon League turns you away until you have the Boulder Badge.', NULL, NULL),
  -- 11: Blue (battle)
  (1011, 1, 11, 52, NULL, NULL, NULL, 1002),
  -- 12: Viridian City
  (1012, 1, 12, 76, NULL, 'Back through town. With the old man out of the way, take the north road to Route 2.', NULL, NULL),
  -- 13: Route 2
  (1013, 1, 13, 49, NULL, 'Leads north into Viridian Forest. The trees and houses on its east side need Cut, so you''ll come back later.', NULL, NULL),
  -- 14: Viridian Forest
  (1014, 1, 14, 77, NULL, 'A maze of trees full of Bug Catchers, a good test before Brock. Its far exit opens straight onto Pewter City.', NULL, NULL),
  -- 15: Pewter City
  (1015, 1, 15, 104, NULL, 'A quiet town of stone. Brock''s Gym uses Rock types, so Water and Grass Pokémon have an easy time. The Museum of Science costs 50 Pokédollars to visit. A boy won''t let you leave east until you''ve beaten the Gym.', NULL, NULL),
  -- 16: Boulder Badge (milestone)
  (1016, 1, 16, NULL, 10003, NULL, NULL, NULL),
  -- 17: Route 3
  (1017, 1, 17, 56, NULL, 'A long line of trainers on the way to Mt. Moon. A Pokémon Center stands at the cave''s mouth, so heal up before you go in.', NULL, NULL),
  -- 18: Mt. Moon
  (1018, 1, 18, 27, NULL, 'A cave of three floors where Team Rocket digs for fossils. There''s a Moon Stone to find on the way through.', NULL, NULL),
  -- 19: Choose Fossil (milestone)
  (1019, 1, 19, NULL, 10004, NULL, NULL, NULL),
  -- 20: Route 4
  (1020, 1, 20, 57, NULL, 'Out of Mt. Moon, ledges lead down to Cerulean City. You can''t climb back up this way.', NULL, NULL),
  -- 21: Cerulean City
  (1021, 1, 21, 9, NULL, 'Misty''s Gym uses Water types. A Team Rocket Grunt has robbed a house here, and a police officer guards it until you''ve met Bill. The Bike Shop''s Bicycle costs far too much for now. Blue waits at the north exit.', NULL, NULL),
  -- 22: Blue (battle)
  (1022, 1, 22, 9, NULL, NULL, NULL, 1004),
  -- 23: Cascade Badge (milestone)
  (1023, 1, 23, NULL, 10005, NULL, NULL, NULL),
  -- 24: Route 24
  (1024, 1, 24, 54, NULL, 'Nugget Bridge. Beat five trainers in a row, then a Team Rocket Grunt gives you a Nugget and asks you to join. Say no and he battles you.', NULL, NULL),
  -- 25: Route 25
  (1025, 1, 25, 55, NULL, 'Trainers line the path east along the cape. Bill''s Sea Cottage sits at the very end.', NULL, NULL),
  -- 26: Bill's Sea Cottage (milestone)
  (1026, 1, 26, NULL, 10027, NULL, NULL, NULL),
  -- 27: Route 24
  (1027, 1, 27, 54, NULL, 'Back over Nugget Bridge to Cerulean City.', NULL, NULL),
  -- 28: Cerulean City
  (1028, 1, 28, 9, NULL, 'Back in town, the police officer has gone. Go through the robbed house and beat the Team Rocket Grunt in the back yard for TM28 Dig.', NULL, NULL),
  -- 29: Route 5
  (1029, 1, 29, 58, NULL, 'South of Cerulean City. A thirsty guard keeps you out of Saffron City, so take the Underground Path south instead. The Day Care here raises one Pokémon for you.', NULL, NULL),
  -- 30: Underground Path (Routes 5 and 6)
  (1030, 1, 30, 73, NULL, 'A long tunnel that runs under Saffron City from Route 5 to Route 6.', NULL, NULL),
  -- 31: Route 6
  (1031, 1, 31, 59, NULL, 'Leads south to Vermilion City. Its gate into Saffron City has a guard who''s just as thirsty.', NULL, NULL),
  -- 32: Vermilion City
  (1032, 1, 32, 74, NULL, 'A port town. Show the S.S. Ticket at the harbour to board the S.S. Anne. Lt. Surge''s Gym sits behind a small tree that needs Cut. The Pokémon Fan Club''s chairman gives you a Bike Voucher. A fisherman in a house here gives you the Old Rod.', NULL, NULL),
  -- 33: S.S. Anne (milestone)
  (1033, 1, 33, NULL, 10019, NULL, NULL, NULL),
  -- 34: Thunder Badge (milestone)
  (1034, 1, 34, NULL, 10006, NULL, NULL, NULL),
  -- 35: Route 11
  (1035, 1, 35, 40, NULL, 'Leads east from Vermilion City, past Diglett''s Cave. In the gate at its end, Oak''s aide gives you an Itemfinder once you''ve caught 30 kinds.', NULL, NULL),
  -- 36: Diglett's Cave
  (1036, 1, 36, 13, NULL, 'A long tunnel running from Route 11 back to Route 2, near Pewter City. It''s the quickest way back west.', NULL, NULL),
  -- 37: Route 2
  (1037, 1, 37, 49, NULL, 'Cut through the trees on the east side. In the gate, Oak''s aide gives you HM05 Flash once you''ve caught 10 kinds.', NULL, NULL),
  -- 38: Pewter City
  (1038, 1, 38, 104, NULL, 'Back in Pewter City, this time with Cut. A small tree beside the museum hides its back door.', NULL, NULL),
  -- 39: Pewter Museum of Science
  (1039, 1, 39, 105, NULL, 'Cut round to the museum''s back door. A scientist there gives you the Old Amber. Cinnabar Lab can revive it later.', NULL, NULL),
  -- 40: Route 3
  (1040, 1, 40, 56, NULL, 'East out of Pewter City once more, on the way back to Cerulean City. Trainers you already beat let you pass.', NULL, NULL),
  -- 41: Mt. Moon
  (1041, 1, 41, 27, NULL, 'Through the cave a second time. It goes faster now that its trainers are beaten.', NULL, NULL),
  -- 42: Route 4
  (1042, 1, 42, 57, NULL, 'Down the ledges to Cerulean City, the same way as before.', NULL, NULL),
  -- 43: Cerulean City
  (1043, 1, 43, 9, NULL, 'Back in Cerulean City. Swap the Bike Voucher for a Bicycle at the Bike Shop. Cut the small tree on the east side of town to reach Route 9.', NULL, NULL),
  -- 44: Route 9
  (1044, 1, 44, 62, NULL, 'East from Cerulean City. Cut the tree to get through, then a long line of trainers leads to Route 10.', NULL, NULL),
  -- 45: Route 10
  (1045, 1, 45, 39, NULL, 'A Pokémon Center stands at the mouth of Rock Tunnel. The Power Plant sits further down the river, reached later with Surf.', NULL, NULL),
  -- 46: Rock Tunnel
  (1046, 1, 46, 37, NULL, 'A two-floor cave, pitch dark without Flash. Hikers and Pokémaniacs wait inside, and Lavender Town is at the far end.', NULL, NULL),
  -- 47: Lavender Town
  (1047, 1, 47, 23, NULL, 'A small, quiet town. Pokémon Tower is full of ghosts you can''t see without the Silph Scope, and Mr. Fuji has gone missing. Blue waits on the tower''s second floor. Battle him now or when you come back.', NULL, NULL),
  -- 48: Route 8
  (1048, 1, 48, 61, NULL, 'Leads west toward Saffron City, whose guard still won''t let you in. Take the Underground Path to Route 7 instead.', NULL, NULL),
  -- 49: Underground Path (Routes 7 and 8)
  (1049, 1, 49, 809, NULL, 'Another tunnel under Saffron City, this time from Route 8 to Route 7.', NULL, NULL),
  -- 50: Route 7
  (1050, 1, 50, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 51: Celadon City
  (1051, 1, 51, 6, NULL, 'A big city. Buy a drink from the machines on the department store''s roof and give it to one of Saffron''s guards. Erika''s Gym sits behind a tree that needs Cut. The Game Corner hides Team Rocket''s secret.', NULL, NULL),
  -- 52: Celadon Condominiums
  (1052, 1, 52, 7, NULL, 'A side trip to the Celadon Mansion. Its back door leads up to the roof, where an Eevee waits in a Poké Ball.', NULL, NULL),
  -- 53: Rainbow Badge (milestone)
  (1053, 1, 53, NULL, 10007, NULL, NULL, NULL),
  -- 54: Rocket Hideout (milestone)
  (1054, 1, 54, NULL, 10020, NULL, NULL, NULL),
  -- 55: Route 7
  (1055, 1, 55, 60, NULL, 'Back east with the Silph Scope.', NULL, NULL),
  -- 56: Underground Path (Routes 7 and 8)
  (1056, 1, 56, 809, NULL, 'The same tunnel under Saffron City, the way you came.', NULL, NULL),
  -- 57: Route 8
  (1057, 1, 57, 61, NULL, 'East again to Lavender Town.', NULL, NULL),
  -- 58: Lavender Town
  (1058, 1, 58, 23, NULL, 'Back with the Silph Scope, you can see the ghosts at last. Climb Pokémon Tower to find Mr. Fuji.', NULL, NULL),
  -- 59: Pokémon Tower (milestone)
  (1059, 1, 59, NULL, 10021, NULL, NULL, NULL),
  -- 60: Route 8
  (1060, 1, 60, 61, NULL, 'West to Saffron City''s gate. The guard lets you through for a drink.', NULL, NULL),
  -- 61: Saffron City
  (1061, 1, 61, 133, NULL, 'Give any guard a drink to get in. Team Rocket has taken over the city and Silph Co. The Fighting Dojo sits beside Sabrina''s Gym. Beat its master and he gives you a Hitmonlee or a Hitmonchan. A Silph Co. worker on 7F gives you a Lapras once you have beaten Blue there.', NULL, NULL),
  -- 62: Silph Co. (milestone)
  (1062, 1, 62, NULL, 10022, NULL, NULL, NULL),
  -- 63: Choose Dojo Pokémon (milestone)
  (1063, 1, 63, NULL, 10010, NULL, NULL, NULL),
  -- 64: Marsh Badge (milestone)
  (1064, 1, 64, NULL, 10009, NULL, NULL, NULL),
  -- 65: Route 7
  (1065, 1, 65, 60, NULL, 'West out of Saffron City.', NULL, NULL),
  -- 66: Celadon City
  (1066, 1, 66, 6, NULL, 'Through town to its west exit, where Route 16 begins.', NULL, NULL),
  -- 67: Route 16
  (1067, 1, 67, 45, NULL, 'West of Celadon City. A sleeping Snorlax blocks the road. Wake it with the Poké Flute. A girl in a house behind a tree gives you HM02 Fly.', NULL, NULL),
  -- 68: Route 17
  (1068, 1, 68, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle, and bikers wait along the way.', NULL, NULL),
  -- 69: Route 18
  (1069, 1, 69, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 70: Fuchsia City
  (1070, 1, 70, 18, NULL, 'Koga''s Gym uses Poison types and hides invisible walls. The Safari Zone is at the top of town. Its Warden lost his gold teeth in there, and he gives you HM04 Strength for them. A fisherman in a house here gives you the Good Rod.', NULL, NULL),
  -- 71: Soul Badge (milestone)
  (1071, 1, 71, NULL, 10008, NULL, NULL, NULL),
  -- 72: Safari Zone (milestone)
  (1072, 1, 72, NULL, 10028, NULL, NULL, NULL),
  -- 73: Zapdos (milestone)
  (1073, 1, 73, NULL, 10023, NULL, NULL, NULL),
  -- 74: Lavender Town
  (1074, 1, 74, 23, NULL, 'Fly back here and go south onto the pier, for the long way down the coast to Fuchsia City.', NULL, NULL),
  -- 75: Route 12
  (1075, 1, 75, 41, NULL, 'Another sleeping Snorlax blocks the road south of Lavender Town. Wake it with the Poké Flute. A fisherman in a house here gives you the Super Rod.', NULL, NULL),
  -- 76: Route 13
  (1076, 1, 76, 42, NULL, 'A maze of fences along the coast, packed with trainers.', NULL, NULL),
  -- 77: Route 14
  (1077, 1, 77, 43, NULL, 'Trainers line the way south toward Route 15.', NULL, NULL),
  -- 78: Route 15
  (1078, 1, 78, 44, NULL, 'Leads west to Fuchsia City. In the gate, Oak''s aide gives you an Exp. All once you''ve caught 50 kinds.', NULL, NULL),
  -- 79: Fuchsia City
  (1079, 1, 79, 18, NULL, 'Back in Fuchsia City with Surf and Strength. Head south from the beach to cross the sea.', NULL, NULL),
  -- 80: Route 19
  (1080, 1, 80, 48, NULL, 'Surf south from Fuchsia City''s beach. Swimmers fill the water.', NULL, NULL),
  -- 81: Route 20
  (1081, 1, 81, 50, NULL, 'Surf west toward Cinnabar Island. The Seafoam Islands sit halfway.', NULL, NULL),
  -- 82: Seafoam Islands
  (1082, 1, 82, 65, NULL, 'The islands block the sea, so the way west runs through their caves. Push boulders down the holes with Strength to slow the fast water below.', NULL, NULL),
  -- 83: Articuno (milestone)
  (1083, 1, 83, NULL, 10024, NULL, NULL, NULL),
  -- 84: Route 20
  (1084, 1, 84, 50, NULL, 'Surf on west from the Seafoam Islands to Cinnabar Island.', NULL, NULL),
  -- 85: Cinnabar Island
  (1085, 1, 85, 11, NULL, 'A volcanic island. Blaine''s Gym is locked, and the Secret Key that opens it is in the Pokémon Mansion next door.', NULL, NULL),
  -- 86: Cinnabar Lab
  (1086, 1, 86, 12, NULL, 'A scientist here revives your fossil and the Old Amber. Step outside for a moment and come back to collect them.', NULL, NULL),
  -- 87: Pokémon Mansion (milestone)
  (1087, 1, 87, NULL, 10029, NULL, NULL, NULL),
  -- 88: Volcano Badge (milestone)
  (1088, 1, 88, NULL, 10011, NULL, NULL, NULL),
  -- 89: Route 21
  (1089, 1, 89, 51, NULL, 'Surf north from Cinnabar Island back to Pallet Town. Fishermen and Swimmers line the way.', NULL, NULL),
  -- 90: Pallet Town
  (1090, 1, 90, 30, NULL, 'Home again, on the way back to Viridian City. Your mom heals your team for free.', NULL, NULL),
  -- 91: Route 1
  (1091, 1, 91, 38, NULL, 'North once more to Viridian City.', NULL, NULL),
  -- 92: Viridian City
  (1092, 1, 92, 76, NULL, 'Viridian City''s Gym is open at last. Its leader is the last badge between you and the League.', NULL, NULL),
  -- 93: Earth Badge (milestone)
  (1093, 1, 93, NULL, 10012, NULL, NULL, NULL),
  -- 94: Route 22
  (1094, 1, 94, 52, NULL, 'Blue waits here one last time before the League, and you can''t avoid this battle. Past him, the gate opens to Route 23.', NULL, NULL),
  -- 95: Blue (battle)
  (1095, 1, 95, 52, NULL, NULL, NULL, 1020),
  -- 96: Route 23
  (1096, 1, 96, 53, NULL, 'A long road north where guards check your badges, one gate at a time. Victory Road waits at the end.', NULL, NULL),
  -- 97: Victory Road
  (1097, 1, 97, 75, NULL, 'The last cave before the League, full of strong trainers. Push boulders onto the floor switches with Strength to open the gates.', NULL, NULL),
  -- 98: Moltres (milestone)
  (1098, 1, 98, NULL, 10025, NULL, NULL, NULL),
  -- 99: Indigo Plateau
  (1099, 1, 99, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Stock up on healing items. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 100: Pokémon League (milestone)
  (1100, 1, 100, NULL, 10017, NULL, NULL, NULL),
  -- 101: Mewtwo (milestone)
  (1101, 1, 101, NULL, 10026, NULL, NULL, NULL);
