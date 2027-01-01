-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's FireRed / LeafGreen walkthrough, all 20 parts (the
-- order the story passes each place and reaches each beat, and what happens
-- there), with its location pages for the places.
-- Cross-check: Red / Blue's reviewed roadmap, whose notes are kept where the
-- remake plays the same.
-- Scope: Pokémon FireRed / LeafGreen Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- FireRed / LeafGreen's Story roadmap, step by step, in Red / Blue's pattern.
-- Kanto is walked in this walkthrough's order (Fuchsia City before Saffron
-- City), with the remake's own handouts in the notes (the Teachy TV, the
-- Running Shoes, the Vs. Seeker, the Tea, the aides' gifts). The Sevii
-- Islands come in twice: One, Two and Three Island with Bill after the
-- Volcano Badge, and Four, Six and Five Island for Celio after the League.
-- Every FireRed / LeafGreen milestone is one step where the walkthrough
-- reaches it. Seven Island lies past the last beat that counts, so it has no
-- steps.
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
  (6001, 6, 1, 30, NULL, 'Your home town, where the journey starts. Walk toward the tall grass north of town and Professor Oak stops you. He takes you back to his lab to choose your first Pokémon.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (6002, 6, 2, NULL, 60001, NULL, NULL, NULL),
  -- 3: Route 1
  (6003, 6, 3, 38, NULL, 'The first route out of Pallet Town, with ledges you can only hop down. A Poké Mart clerk hands you a free Potion on the way to Viridian City.', NULL, NULL),
  -- 4: Viridian City
  (6004, 6, 4, 76, NULL, 'The Poké Mart clerk asks you to take Oak''s Parcel back to Professor Oak, and you can''t shop until you do. An old man blocks the road north. The Gym is locked for now.', NULL, NULL),
  -- 5: Route 1
  (6005, 6, 5, 38, NULL, 'Back south to Pallet Town with Oak''s Parcel. Hopping down the ledges makes the trip quicker this way.', NULL, NULL),
  -- 6: Pallet Town
  (6006, 6, 6, 30, NULL, 'Bring the Parcel back to Professor Oak. He gives you and Blue a Pokédex and five Poké Balls each, and asks you to fill it. Blue''s sister Daisy gives you a Town Map next door.', NULL, NULL),
  -- 7: Receive Pokédex (milestone)
  (6007, 6, 7, NULL, 60002, NULL, NULL, NULL),
  -- 8: Route 1
  (6008, 6, 8, 38, NULL, 'North again toward Viridian City, now with a Pokédex to fill.', NULL, NULL),
  -- 9: Viridian City
  (6009, 6, 9, 76, NULL, 'The old man has had his coffee and shows you how to catch a Pokémon, then gives you the Teachy TV. The road north is open, and the Poké Mart now sells Poké Balls.', NULL, NULL),
  -- 10: Route 22
  (6010, 6, 10, 52, NULL, 'West of Viridian City. If you come here before beating Brock, Blue walks up and battles you, with no way to refuse. Stay away until then and you skip it. Further west, the gate to the Pokémon League turns you away until you have the Boulder Badge.', NULL, NULL),
  -- 11: Blue (battle)
  (6011, 6, 11, 52, NULL, NULL, NULL, 6002),
  -- 12: Route 2
  (6012, 6, 12, 49, NULL, 'Leads north into Viridian Forest. The trees and houses on its east side need Cut, so you''ll come back later.', NULL, NULL),
  -- 13: Viridian Forest
  (6013, 6, 13, 77, NULL, 'A maze of trees full of Bug Catchers, a good test before Brock. Its far exit opens straight onto Pewter City.', NULL, NULL),
  -- 14: Pewter City
  (6014, 6, 14, 104, NULL, 'A quiet town of stone. Brock''s Gym uses Rock types, so Water and Grass Pokémon have an easy time. The Museum of Science costs 50 Pokédollars to visit. A boy won''t let you leave east until you''ve beaten the Gym. After you win, one of Oak''s aides brings you the Running Shoes at the east exit.', NULL, NULL),
  -- 15: Boulder Badge (milestone)
  (6015, 6, 15, NULL, 60003, NULL, NULL, NULL),
  -- 16: Route 3
  (6016, 6, 16, 56, NULL, 'A long line of trainers on the way to Mt. Moon. A Pokémon Center stands at the cave''s mouth, so heal up before you go in.', NULL, NULL),
  -- 17: Mt. Moon
  (6017, 6, 17, 27, NULL, 'A cave of three floors where Team Rocket digs for fossils. There''s a Moon Stone to find on the way through.', NULL, NULL),
  -- 18: Choose Fossil (milestone)
  (6018, 6, 18, NULL, 60004, NULL, NULL, NULL),
  -- 19: Route 4
  (6019, 6, 19, 57, NULL, 'Out of Mt. Moon, ledges lead down to Cerulean City. You can''t climb back up this way.', NULL, NULL),
  -- 20: Cerulean City
  (6020, 6, 20, 9, NULL, 'Misty''s Gym uses Water types. A Team Rocket Grunt has robbed a house here, and a police officer guards it until you''ve met Bill. The Bike Shop''s Bicycle costs far too much for now. Blue waits at the north exit.', NULL, NULL),
  -- 21: Blue (battle)
  (6021, 6, 21, 9, NULL, NULL, NULL, 6004),
  -- 22: Cascade Badge (milestone)
  (6022, 6, 22, NULL, 60005, NULL, NULL, NULL),
  -- 23: Route 24
  (6023, 6, 23, 54, NULL, 'Nugget Bridge. Beat five trainers in a row, then a Team Rocket Grunt gives you a Nugget and asks you to join. Say no and he battles you.', NULL, NULL),
  -- 24: Route 25
  (6024, 6, 24, 55, NULL, 'Trainers line the path east along the cape. Bill''s Sea Cottage sits at the very end.', NULL, NULL),
  -- 25: Bill's Sea Cottage (milestone)
  (6025, 6, 25, NULL, 60030, NULL, NULL, NULL),
  -- 26: Route 24
  (6026, 6, 26, 54, NULL, 'Back over Nugget Bridge to Cerulean City.', NULL, NULL),
  -- 27: Cerulean City
  (6027, 6, 27, 9, NULL, 'Back in town, the police officer has gone. Go through the robbed house and beat the Team Rocket Grunt in the back yard for TM28 Dig.', NULL, NULL),
  -- 28: Route 5
  (6028, 6, 28, 58, NULL, 'South of Cerulean City. A thirsty guard keeps you out of Saffron City, so take the Underground Path south instead. The Day Care here raises one Pokémon for you.', NULL, NULL),
  -- 29: Underground Path (Routes 5 and 6)
  (6029, 6, 29, 73, NULL, 'A long tunnel that runs under Saffron City from Route 5 to Route 6.', NULL, NULL),
  -- 30: Route 6
  (6030, 6, 30, 59, NULL, 'Leads south to Vermilion City. Its gate into Saffron City has a guard who''s just as thirsty.', NULL, NULL),
  -- 31: Vermilion City
  (6031, 6, 31, 74, NULL, 'A port town. Show the S.S. Ticket at the harbour to board the S.S. Anne. Lt. Surge''s Gym sits behind a small tree that needs Cut. A woman in the Pokémon Center gives you the Vs. Seeker, the Fan Club''s chairman a Bike Voucher, and the Fishing Guru an Old Rod.', NULL, NULL),
  -- 32: S.S. Anne (milestone)
  (6032, 6, 32, NULL, 60019, NULL, NULL, NULL),
  -- 33: Thunder Badge (milestone)
  (6033, 6, 33, NULL, 60006, NULL, NULL, NULL),
  -- 34: Route 11
  (6034, 6, 34, 40, NULL, 'Leads east from Vermilion City, past Diglett''s Cave. In the gate at its end, Oak''s aide gives you an Itemfinder once you''ve caught 30 kinds.', NULL, NULL),
  -- 35: Diglett's Cave
  (6035, 6, 35, 13, NULL, 'A long tunnel running from Route 11 back to Route 2, near Pewter City. It''s the quickest way back west.', NULL, NULL),
  -- 36: Route 2
  (6036, 6, 36, 49, NULL, 'Cut through the trees on the east side. In the gate, Oak''s aide gives you HM05 Flash once you''ve caught 10 kinds.', NULL, NULL),
  -- 37: Pewter Museum of Science
  (6037, 6, 37, 105, NULL, 'Cut round to the museum''s back door. A scientist there gives you the Old Amber. Cinnabar Lab can revive it later.', NULL, NULL),
  -- 38: Cerulean City
  (6038, 6, 38, 9, NULL, 'Back again, through Mt. Moon or Diglett''s Cave. Swap the Bike Voucher for a Bicycle at the Bike Shop. Cut the small tree on the east side of town to reach Route 9.', NULL, NULL),
  -- 39: Route 9
  (6039, 6, 39, 62, NULL, 'East from Cerulean City. Cut the tree to get through, then a long line of trainers leads to Route 10.', NULL, NULL),
  -- 40: Route 10
  (6040, 6, 40, 39, NULL, 'A Pokémon Center stands at the mouth of Rock Tunnel. Oak''s aide inside gives you an Everstone once you''ve caught 20 kinds. The Power Plant sits further down the river, reached later with Surf.', NULL, NULL),
  -- 41: Rock Tunnel
  (6041, 6, 41, 37, NULL, 'A two-floor cave, pitch dark without Flash. Hikers and Pokémaniacs wait inside, and Lavender Town is at the far end.', NULL, NULL),
  -- 42: Lavender Town
  (6042, 6, 42, 23, NULL, 'A small, quiet town. Pokémon Tower is full of ghosts you can''t see without the Silph Scope, and Mr. Fuji has gone missing. Blue waits on the tower''s second floor. Battle him now or when you come back.', NULL, NULL),
  -- 43: Route 8
  (6043, 6, 43, 61, NULL, 'Leads west toward Saffron City, whose guard still won''t let you in. Take the Underground Path to Route 7 instead.', NULL, NULL),
  -- 44: Underground Path (Routes 7 and 8)
  (6044, 6, 44, 809, NULL, 'Another tunnel under Saffron City, this time from Route 8 to Route 7.', NULL, NULL),
  -- 45: Route 7
  (6045, 6, 45, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 46: Celadon City
  (6046, 6, 46, 6, NULL, 'A big city. Erika''s Gym sits behind a tree that needs Cut. The Game Corner hides Team Rocket''s secret, and a man in the restaurant gives you his Coin Case.', NULL, NULL),
  -- 47: Celadon Condominiums
  (6047, 6, 47, 7, NULL, 'A side trip to the Celadon Mansion. An old woman inside gives you Tea for Saffron City''s guards, and its back door leads up to the roof, where an Eevee waits in a Poké Ball.', NULL, NULL),
  -- 48: Rainbow Badge (milestone)
  (6048, 6, 48, NULL, 60007, NULL, NULL, NULL),
  -- 49: Rocket Hideout (milestone)
  (6049, 6, 49, NULL, 60020, NULL, NULL, NULL),
  -- 50: Route 7
  (6050, 6, 50, 60, NULL, 'Back east with the Silph Scope.', NULL, NULL),
  -- 51: Underground Path (Routes 7 and 8)
  (6051, 6, 51, 809, NULL, 'The same tunnel under Saffron City, the way you came.', NULL, NULL),
  -- 52: Route 8
  (6052, 6, 52, 61, NULL, 'East again to Lavender Town.', NULL, NULL),
  -- 53: Lavender Town
  (6053, 6, 53, 23, NULL, 'Back with the Silph Scope, through Saffron City now that the guards have their Tea. You can see the ghosts at last. Climb Pokémon Tower to find Mr. Fuji.', NULL, NULL),
  -- 54: Pokémon Tower (milestone)
  (6054, 6, 54, NULL, 60021, NULL, NULL, NULL),
  -- 55: Route 8
  (6055, 6, 55, 61, NULL, 'West again with the Poké Flute.', NULL, NULL),
  -- 56: Underground Path (Routes 7 and 8)
  (6056, 6, 56, 809, NULL, 'Under Saffron City once more.', NULL, NULL),
  -- 57: Route 7
  (6057, 6, 57, 60, NULL, 'On to Celadon City.', NULL, NULL),
  -- 58: Celadon City
  (6058, 6, 58, 6, NULL, 'Through town to its west exit, where Route 16 begins.', NULL, NULL),
  -- 59: Route 16
  (6059, 6, 59, 45, NULL, 'West of Celadon City. A sleeping Snorlax blocks the road. Wake it with the Poké Flute. A girl in a house behind a tree gives you HM02 Fly, and Oak''s aide in the gate an Amulet Coin once you''ve caught 40 kinds.', NULL, NULL),
  -- 60: Route 17
  (6060, 6, 60, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle, and bikers wait along the way.', NULL, NULL),
  -- 61: Route 18
  (6061, 6, 61, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 62: Fuchsia City
  (6062, 6, 62, 18, NULL, 'Koga''s Gym uses Poison types and hides invisible walls. The Safari Zone is at the top of town. Its Warden lost his gold teeth in there, and he gives you HM04 Strength for them. A fisherman in a house here gives you the Good Rod.', NULL, NULL),
  -- 63: Soul Badge (milestone)
  (6063, 6, 63, NULL, 60008, NULL, NULL, NULL),
  -- 64: Safari Zone (milestone)
  (6064, 6, 64, NULL, 60031, NULL, NULL, NULL),
  -- 65: Zapdos (milestone)
  (6065, 6, 65, NULL, 60023, NULL, NULL, NULL),
  -- 66: Route 15
  (6066, 6, 66, 44, NULL, 'East out of Fuchsia City. In the gate, Oak''s aide gives you an Exp. Share once you''ve caught 50 kinds.', NULL, NULL),
  -- 67: Route 14
  (6067, 6, 67, 43, NULL, 'Trainers line the way north along the coast.', NULL, NULL),
  -- 68: Route 13
  (6068, 6, 68, 42, NULL, 'A maze of fences along the coast, packed with trainers.', NULL, NULL),
  -- 69: Route 12
  (6069, 6, 69, 41, NULL, 'Another sleeping Snorlax blocks the road north to Lavender Town. Wake it with the Poké Flute. A fisherman in a house here gives you the Super Rod.', NULL, NULL),
  -- 70: Lavender Town
  (6070, 6, 70, 23, NULL, 'North up the pier into town.', NULL, NULL),
  -- 71: Route 8
  (6071, 6, 71, 61, NULL, 'West to Saffron City''s gate. The guard lets you through for the Tea.', NULL, NULL),
  -- 72: Saffron City
  (6072, 6, 72, 133, NULL, 'The guards let you in for the Tea. Team Rocket has taken over the city and Silph Co. Beat the master of the Fighting Dojo, beside Sabrina''s Gym, for a Hitmonlee or a Hitmonchan. Mr. Psychic gives you TM29 Psychic. A Silph Co. worker on 7F gives you a Lapras once you have beaten Blue there.', NULL, NULL),
  -- 73: Silph Co. (milestone)
  (6073, 6, 73, NULL, 60022, NULL, NULL, NULL),
  -- 74: Choose Dojo Pokémon (milestone)
  (6074, 6, 74, NULL, 60010, NULL, NULL, NULL),
  -- 75: Marsh Badge (milestone)
  (6075, 6, 75, NULL, 60009, NULL, NULL, NULL),
  -- 76: Fuchsia City
  (6076, 6, 76, 18, NULL, 'Fly back to Fuchsia City with Surf and Strength in hand. Head south from the beach to cross the sea.', NULL, NULL),
  -- 77: Route 19
  (6077, 6, 77, 48, NULL, 'Surf south from Fuchsia City''s beach. Swimmers fill the water.', NULL, NULL),
  -- 78: Route 20
  (6078, 6, 78, 50, NULL, 'Surf west toward Cinnabar Island. The Seafoam Islands sit halfway.', NULL, NULL),
  -- 79: Articuno (milestone)
  (6079, 6, 79, NULL, 60024, NULL, NULL, NULL),
  -- 80: Route 20
  (6080, 6, 80, 50, NULL, 'Surf on west from the Seafoam Islands to Cinnabar Island.', NULL, NULL),
  -- 81: Cinnabar Island
  (6081, 6, 81, 11, NULL, 'A volcanic island. Blaine''s Gym is locked, and the Secret Key that opens it is in the Pokémon Mansion next door.', NULL, NULL),
  -- 82: Cinnabar Lab
  (6082, 6, 82, 12, NULL, 'A scientist here revives your fossil and the Old Amber. Step outside for a moment and come back to collect them.', NULL, NULL),
  -- 83: Pokémon Mansion (milestone)
  (6083, 6, 83, NULL, 60032, NULL, NULL, NULL),
  -- 84: Volcano Badge (milestone)
  (6084, 6, 84, NULL, 60011, NULL, NULL, NULL),
  -- 85: Cinnabar Island
  (6085, 6, 85, 11, NULL, 'Bill waits outside the Gym and invites you to the Sevii Islands. Say yes, here or in the Pokémon Center, and his friend''s ferry takes you to One Island.', NULL, NULL),
  -- 86: One Island (town)
  (6086, 6, 86, 28, NULL, 'The first of the Sevii Islands. Bill''s friend Celio is fixing the Network Machine in the Pokémon Network Center. He gives you the Tri-Pass, and Bill asks you to take a Meteorite to the Game Corner''s owner on Two Island.', NULL, NULL),
  -- 87: Treasure Beach
  (6087, 6, 87, 72, NULL, 'A side trip south of the port. Pearls, Stardust and Ultra Balls wash up on its shore, and the tide brings new ones each day.', NULL, NULL),
  -- 88: Kindle Road
  (6088, 6, 88, 22, NULL, 'North of town, up the coast to Mt. Ember. The old man in the Ember Spa gives you HM06 Rock Smash.', NULL, NULL),
  -- 89: Moltres (milestone)
  (6089, 6, 89, NULL, 60025, NULL, NULL, NULL),
  -- 90: Two Island (town)
  (6090, 6, 90, 847, NULL, 'A tiny island with the Joyful Game Corner. Its owner is worried about his daughter Lostelle, who went to Three Island and has not come back. The Move Maniac teaches forgotten moves for mushrooms.', NULL, NULL),
  -- 91: Cape Brink
  (6091, 6, 91, 5, NULL, 'A short road north of the town. An old woman here teaches your first partner its strongest move, once it has fully evolved.', NULL, NULL),
  -- 92: Three Isle Port
  (6092, 6, 92, 70, NULL, 'The ferry from Two Island docks here. Bikers from Kanto are harassing the islanders as you step off. A man digs for gold in the small cave to the east.', NULL, NULL),
  -- 93: Three Island (town)
  (6093, 6, 93, 848, NULL, 'Bikers from Kanto have overrun the town. Beat them and their leader and they leave. Lostelle went west over Bond Bridge.', NULL, NULL),
  -- 94: Bond Bridge
  (6094, 6, 94, 3, NULL, 'The bridge west of Three Island to the Berry Forest.', NULL, NULL),
  -- 95: Berry Forest (milestone)
  (6095, 6, 95, NULL, 60033, NULL, NULL, NULL),
  -- 96: One Island (town)
  (6096, 6, 96, 28, NULL, 'The Network Machine is linked to Kanto. Bill takes you back to Cinnabar Island.', NULL, NULL),
  -- 97: Route 21
  (6097, 6, 97, 51, NULL, 'Surf north from Cinnabar Island back to Pallet Town. Fishermen and Swimmers line the way.', NULL, NULL),
  -- 98: Pallet Town
  (6098, 6, 98, 30, NULL, 'Home again, on the way back to Viridian City. Your mom heals your team for free.', NULL, NULL),
  -- 99: Route 1
  (6099, 6, 99, 38, NULL, 'North once more to Viridian City.', NULL, NULL),
  -- 100: Viridian City
  (6100, 6, 100, 76, NULL, 'Viridian City''s Gym is open at last. Its leader is the last badge between you and the League.', NULL, NULL),
  -- 101: Earth Badge (milestone)
  (6101, 6, 101, NULL, 60012, NULL, NULL, NULL),
  -- 102: Route 22
  (6102, 6, 102, 52, NULL, 'Blue waits here one last time before the League, and you can''t avoid this battle. Past him, the gate opens to Route 23.', NULL, NULL),
  -- 103: Blue (battle)
  (6103, 6, 103, 52, NULL, NULL, NULL, 6021),
  -- 104: Route 23
  (6104, 6, 104, 53, NULL, 'A long road north where guards check your badges, one gate at a time. Victory Road waits at the end.', NULL, NULL),
  -- 105: Victory Road
  (6105, 6, 105, 75, NULL, 'Push boulders onto floor switches with Strength to open the way through. A trainer near the exit teaches Double-Edge.', NULL, NULL),
  -- 106: Indigo Plateau
  (6106, 6, 106, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Stock up on healing items. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 107: Pokémon League (milestone)
  (6107, 6, 107, NULL, 60017, NULL, NULL, NULL),
  -- 108: Pallet Town
  (6108, 6, 108, 30, NULL, 'After the credits you are back at home. Professor Oak checks your Pokédex. With 60 kinds caught he upgrades it to the National Pokédex.', NULL, NULL),
  -- 109: One Island (town)
  (6109, 6, 109, 28, NULL, 'Sail from Vermilion City''s harbour with the Tri-Pass. Celio needs a gemstone to link his Network Machine with faraway regions. It is said to be somewhere on One Island.', NULL, NULL),
  -- 110: Ruby Path (milestone)
  (6110, 6, 110, NULL, 60034, NULL, NULL, NULL),
  -- 111: Four Island (town)
  (6111, 6, 111, 17, NULL, 'Blue is on the beach, showing off a Pokémon Egg. The Day Care here takes two Pokémon. Lorelei''s house is in town, and Icefall Cave is on the east side.', NULL, NULL),
  -- 112: Icefall Cave (milestone)
  (6112, 6, 112, NULL, 60035, NULL, NULL, NULL),
  -- 113: Six Island (town)
  (6113, 6, 113, 849, NULL, 'A ferry ride from Four Island. Blue is in the Pokémon Center, done with the islands. Water Path leads north to Pattern Bush and south to Ruin Valley.', NULL, NULL),
  -- 114: Water Path
  (6114, 6, 114, 79, NULL, 'Along the east coast of Six Island, north to Green Path and south to Ruin Valley. A woman in the northern house gives a Nest Ball for each record-sized Heracross you show her.', NULL, NULL),
  -- 115: Green Path
  (6115, 6, 115, 19, NULL, 'A side trip north of Water Path, along the west side of the smaller island.', NULL, NULL),
  -- 116: Pattern Bush
  (6116, 6, 116, 31, NULL, 'A thick forest where the tall grass grows in odd patterns. The trainers here think it hides a secret.', NULL, NULL),
  -- 117: Outcast Island
  (6117, 6, 117, 29, NULL, 'A rocky stretch of sea north to Altering Cave. A Team Rocket Grunt waits here until you clear the Rocket Warehouse.', NULL, NULL),
  -- 118: Altering Cave
  (6118, 6, 118, 1, NULL, 'An isolated cave at the north end of Six Island. Nothing waits inside but wild Pokémon.', NULL, NULL),
  -- 119: Ruin Valley
  (6119, 6, 119, 63, NULL, 'Back south down Water Path. A valley ringed by cliffs. The door of the Dotted Hole in its middle bears a word in Braille. Use Cut on it and it opens.', NULL, NULL),
  -- 120: Dotted Hole (milestone)
  (6120, 6, 120, NULL, 60036, NULL, NULL, NULL),
  -- 121: Five Island (town)
  (6121, 6, 121, 15, NULL, 'A ferry ride from Six Island. The Rocket Warehouse stands in Five Isle Meadow, just east of town.', NULL, NULL),
  -- 122: Five Isle Meadow
  (6122, 6, 122, 16, NULL, 'Type the two passwords at the warehouse door to get in.', NULL, NULL),
  -- 123: Rocket Warehouse (milestone)
  (6123, 6, 123, NULL, 60037, NULL, NULL, NULL),
  -- 124: Memorial Pillar
  (6124, 6, 124, 25, NULL, 'A side trip to the islets southeast of Five Isle Meadow. A man tends the grave of his Onix, Tectonix. Leave a Lemonade at the pillar and he gives you a TM.', NULL, NULL),
  -- 125: Water Labyrinth
  (6125, 6, 125, 78, NULL, 'A maze of rocks in the sea north of Five Island. An old gentleman gives you a Togepi Egg if the first Pokémon in your party is fond of you.', NULL, NULL),
  -- 126: Resort Gorgeous
  (6126, 6, 126, 36, NULL, 'Small islands at the north end of Five Island, around the resort of a rich trainer called Selphy. Nobody is home. Lost Cave lies to the east.', NULL, NULL),
  -- 127: Lost Cave (milestone)
  (6127, 6, 127, NULL, 60038, NULL, NULL, NULL),
  -- 128: Seven Island (town)
  (6128, 6, 128, 1009, NULL, 'The farthest of the Sevii Islands, a ferry ride from Five Island. Little more than a Pokémon Center and a Poké Mart. Trainer Tower stands to the north.', NULL, NULL),
  -- 129: Trainer Tower (milestone)
  (6129, 6, 129, NULL, 60039, NULL, NULL, NULL),
  -- 130: Canyon Entrance
  (6130, 6, 130, 4, NULL, 'Hilly ground south of town, on the way to Sevault Canyon.', NULL, NULL),
  -- 131: Sevault Canyon
  (6131, 6, 131, 66, NULL, 'A narrow valley of strong trainers. A man in its only house heals your team with the Chansey Dance. Tanoby Key, a small cave on the north side, holds seven pits and some boulders.', NULL, NULL),
  -- 132: Tanoby Ruins
  (6132, 6, 132, 69, NULL, 'Seven islets off the south coast, each with one of the Tanoby Chambers. Surf from one to the next.', NULL, NULL),
  -- 133: Tanoby Chambers (milestone)
  (6133, 6, 133, NULL, 60040, NULL, NULL, NULL),
  -- 134: Mewtwo (milestone)
  (6134, 6, 134, NULL, 60029, NULL, NULL, NULL),
  -- 135: Roaming Legendary Beast (milestone)
  (6135, 6, 135, NULL, 60028, NULL, NULL, NULL),
  -- 136: Ho-Oh (milestone)
  (6136, 6, 136, NULL, 60041, NULL, NULL, NULL),
  -- 137: Lugia (milestone)
  (6137, 6, 137, NULL, 60042, NULL, NULL, NULL),
  -- 138: Deoxys (milestone)
  (6138, 6, 138, NULL, 60027, NULL, NULL, NULL);
