-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Sun / Moon walkthrough (the order the story passes
-- each place and reaches each beat, and what happens there), with its
-- location pages for the places.
-- Scope: Pokémon Sun / Moon Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Sun / Moon's Story roadmap, step by step, in Red / Blue's pattern: a place
-- the walkthrough passes (location_id) or a milestone (milestone_id), which
-- sits at its own place. Places repeat where the walkthrough comes back.
-- Every Sun / Moon milestone is one step where the walkthrough reaches it.
-- The optional beats all come after the League.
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
  -- 1: Route 1
  (15001, 15, 1, 543, NULL, 'Your new home on Melemele Island. Professor Kukui comes to take you up to Iki Town to meet the kahuna.', NULL, NULL),
  -- 2: Iki Town
  (15002, 15, 2, 519, NULL, 'The kahuna is out. A girl called Lillie hurries up the trail above town, and you follow her.', NULL, NULL),
  -- 3: Mahalo Trail
  (15003, 15, 3, 933, NULL, 'Lillie asks you to save Nebby from a flock of Spearow on a rope bridge. The bridge breaks, and Tapu Koko catches you and leaves a Sparkling Stone. Then back down to Iki Town.', NULL, NULL),
  -- 4: Choose Starter (milestone)
  (15004, 15, 4, NULL, 150001, NULL, NULL, NULL),
  -- 5: Receive Pokédex (milestone)
  (15005, 15, 5, NULL, 150002, NULL, NULL, NULL),
  -- 6: Route 1
  (15006, 15, 6, 543, NULL, 'Professor Kukui shows you how to catch a Pokémon on the way home. The festival in Iki Town is that evening.', NULL, NULL),
  -- 7: Iki Town Festival (milestone)
  (15007, 15, 7, NULL, 150027, NULL, NULL, NULL),
  -- 8: Route 1
  (15008, 15, 8, 543, NULL, 'The next day Hala gives you a Z-Ring made from the stone, and Lillie takes you down to Professor Kukui''s lab on the beach.', NULL, NULL),
  -- 9: Trainers' School
  (15009, 15, 9, 567, NULL, 'Beat the four trainers the teacher points out, then the teacher herself. Ilima, the captain of the first trial, comes to watch.', NULL, NULL),
  -- 10: Hau'oli City
  (15010, 15, 10, 516, NULL, 'Melemele''s big city. Ilima sees off two Team Skull Grunts at the marina, then battles you to see if you are ready for his trial.', NULL, NULL),
  -- 11: Ilima (battle)
  (15011, 15, 11, 516, NULL, NULL, NULL, 15003),
  -- 12: Route 2
  (15012, 15, 12, 552, NULL, 'North of the city to the Pokémon Center by Verdant Cavern. The Berry fields are on this road.', NULL, NULL),
  -- 13: Hau'oli Cemetery
  (15013, 15, 13, 515, NULL, 'A side trip to the graveyard on Route 2, where people and Pokémon rest.', NULL, NULL),
  -- 14: Ilima's Trial (milestone)
  (15014, 15, 14, NULL, 150003, NULL, NULL, NULL),
  -- 15: Route 3
  (15015, 15, 15, 553, NULL, 'A cliff road. Lillie has lost Nebby in Melemele Meadow. Hau battles you here once you have brought it back.', NULL, NULL),
  -- 16: Hau (battle)
  (15016, 15, 16, 553, NULL, NULL, NULL, 15006),
  -- 17: Melemele Meadow
  (15017, 15, 17, 527, NULL, 'A field of yellow flowers. Nebby is at the far end.', NULL, NULL),
  -- 18: Seaward Cave
  (15018, 15, 18, 563, NULL, 'A cave from Melemele Meadow down to the sea at Kala''e Bay.', NULL, NULL),
  -- 19: Kala'e Bay
  (15019, 15, 19, 520, NULL, 'One of Melemele''s prettiest spots. Its small islands and southwest beach open once you can ride Lapras or Sharpedo. Then back to Iki Town.', NULL, NULL),
  -- 20: Hala's Grand Trial (milestone)
  (15020, 15, 20, NULL, 150004, NULL, NULL, NULL),
  -- 21: Ten Carat Hill
  (15021, 15, 21, 565, NULL, 'A side trip west of Route 1 into a cave hollowed out by an underwater volcano. Tauros breaks the boulders at its entrance.', NULL, NULL),
  -- 22: Hau'oli City
  (15022, 15, 22, 516, NULL, 'Take the boat from the marina to Akala Island with Kukui, Lillie and Hau.', NULL, NULL),
  -- 23: Heahea City
  (15023, 15, 23, 923, NULL, 'Akala''s port. Olivia, the kahuna, and Mallow, a captain, meet you on the dock.', NULL, NULL),
  -- 24: Route 4
  (15024, 15, 24, 554, NULL, 'North to Paniola Town.', NULL, NULL),
  -- 25: Paniola Town
  (15025, 15, 25, 533, NULL, 'A ranch town. Hau battles you on your way through.', NULL, NULL),
  -- 26: Hau (battle)
  (15026, 15, 26, 533, NULL, NULL, NULL, 15008),
  -- 27: Paniola Ranch
  (15027, 15, 27, 532, NULL, 'Mallow adds Stoutland to your Ride Pager, which sniffs out hidden items. A breeder in the Pokémon Nursery here gives you an Eevee Egg.', NULL, NULL),
  -- 28: Route 5
  (15028, 15, 28, 555, NULL, 'Gladion, an enforcer for Team Skull, stops you for a battle. Brooklet Hill is at the north end.', NULL, NULL),
  -- 29: Gladion (battle)
  (15029, 15, 29, 555, NULL, NULL, NULL, 15009),
  -- 30: Lana's Trial (milestone)
  (15030, 15, 30, NULL, 150005, NULL, NULL, NULL),
  -- 31: Route 6
  (15031, 15, 31, 556, NULL, 'A road east to Royal Avenue.', NULL, NULL),
  -- 32: Royal Avenue
  (15032, 15, 32, 560, NULL, 'Home of the Battle Royal Dome. The Masked Royal talks you, Hau and Gladion into a Battle Royal.', NULL, NULL),
  -- 33: Hau, Gladion & the Masked Royal (battle)
  (15033, 15, 33, 560, NULL, NULL, NULL, 15011),
  -- 34: Route 7
  (15034, 15, 34, 557, NULL, 'A beach under Wela Volcano Park.', NULL, NULL),
  -- 35: Kiawe's Trial (milestone)
  (15035, 15, 35, NULL, 150006, NULL, NULL, NULL),
  -- 36: Route 8
  (15036, 15, 36, 558, NULL, 'A coast road north to Lush Jungle.', NULL, NULL),
  -- 37: Mallow's Trial (milestone)
  (15037, 15, 37, NULL, 150007, NULL, NULL, NULL),
  -- 38: Diglett's Tunnel
  (15038, 15, 38, 510, NULL, 'Ride Charizard back to Heahea City. Olivia has asked you to Konikoni City. Team Skull Grunts are making trouble in the tunnel on the way.', NULL, NULL),
  -- 39: Route 9
  (15039, 15, 39, 559, NULL, 'A short road into Konikoni City.', NULL, NULL),
  -- 40: Konikoni City
  (15040, 15, 40, 521, NULL, 'A market town. Olivia is out, and a note at her shop sends you to the Ruins of Life.', NULL, NULL),
  -- 41: Memorial Hill
  (15041, 15, 41, 529, NULL, 'A graveyard on the way to the ruins. Team Skull Grunts are bullying a Pokémon here.', NULL, NULL),
  -- 42: Akala Outskirts
  (15042, 15, 42, 506, NULL, 'Plumeria, Team Skull''s big sister, battles you for beating up her Grunts.', NULL, NULL),
  -- 43: Plumeria (battle)
  (15043, 15, 43, 506, NULL, NULL, NULL, 15014),
  -- 44: Olivia's Grand Trial (milestone)
  (15044, 15, 44, NULL, 150008, NULL, NULL, NULL),
  -- 45: Heahea City
  (15045, 15, 45, 923, NULL, 'Ride Charizard back to Heahea City. Professor Kukui wants you at the Hano Grand Resort, where Faba of the Aether Foundation offers you a visit to Aether Paradise.', NULL, NULL),
  -- 46: Hano Beach
  (15046, 15, 46, 514, NULL, 'A beach east of the Hano Grand Resort, where tossing washed-up Pokémon back into the sea is a part-time job.', NULL, NULL),
  -- 47: Nihilego (milestone)
  (15047, 15, 47, NULL, 150028, NULL, NULL, NULL),
  -- 48: Malie City
  (15048, 15, 48, 525, NULL, 'Ula''ula''s port, built like a town from Johto. The boat from Aether Paradise lands here, and Hau battles you. The library and Malie Garden are here.', NULL, NULL),
  -- 49: Hau (battle)
  (15049, 15, 49, 525, NULL, NULL, NULL, 15017),
  -- 50: Malie Garden
  (15050, 15, 50, 526, NULL, 'Professor Kukui is being heckled by Team Skull at the far end. Guzma, their boss, turns on you.', NULL, NULL),
  -- 51: Guzma (battle)
  (15051, 15, 51, 526, NULL, NULL, NULL, 15018),
  -- 52: Route 10
  (15052, 15, 52, 544, NULL, 'The bus up Mount Hokulani stops here, once you have cleared the Team Skull Grunts off the stop.', NULL, NULL),
  -- 53: Mount Hokulani
  (15053, 15, 53, 530, NULL, 'Molayne, who used to be a captain, battles you before he takes you in to his cousin Sophocles.', NULL, NULL),
  -- 54: Molayne (battle)
  (15054, 15, 54, 530, NULL, NULL, NULL, 15019),
  -- 55: Sophocles's Trial (milestone)
  (15055, 15, 55, NULL, 150009, NULL, NULL, NULL),
  -- 56: Route 11
  (15056, 15, 56, 545, NULL, 'South of Malie City, a quiet path of trees and bamboo. Its east gate opens once you have the Electrium Z.', NULL, NULL),
  -- 57: Route 12
  (15057, 15, 57, 546, NULL, 'A rough road. Hapu adds Mudsdale to your Ride Pager to cross the rocks.', NULL, NULL),
  -- 58: Ula'ula Beach
  (15058, 15, 58, 568, NULL, 'A side trip down to the beach below Route 12.', NULL, NULL),
  -- 59: Blush Mountain
  (15059, 15, 59, 508, NULL, 'A side trip off Route 12 to the visitor centre of the Geothermal Power Plant, which powers all of Ula''ula.', NULL, NULL),
  -- 60: Route 13
  (15060, 15, 60, 547, NULL, 'A short stretch to Tapu Village.', NULL, NULL),
  -- 61: Tapu Village
  (15061, 15, 61, 564, NULL, 'A village Tapu Bulu wrecked long ago. The Aether House is down Route 15.', NULL, NULL),
  -- 62: Aether House
  (15062, 15, 62, 504, NULL, 'A home for children and their Pokémon. Acerola, the captain, lives here, and takes you to her trial.', NULL, NULL),
  -- 63: Route 14
  (15063, 15, 63, 548, NULL, 'A black sand beach sacred to Tapu Bulu, who wrecked the lighthouse and the Thrifty Megamart here in a rage.', NULL, NULL),
  -- 64: Acerola's Trial (milestone)
  (15064, 15, 64, NULL, 150010, NULL, NULL, NULL),
  -- 65: Route 15
  (15065, 15, 65, 549, NULL, 'Team Skull has come to the Aether House while you were away. Plumeria battles you, and they leave with a child''s Yungoos. Grimsley, on the beach, adds Sharpedo to your Ride Pager to break the rocks in the water.', NULL, NULL),
  -- 66: Plumeria (battle)
  (15066, 15, 66, 549, NULL, NULL, NULL, 15022),
  -- 67: Route 16
  (15067, 15, 67, 550, NULL, 'A short road with a Pokémon Center and an Aether Base, on the way to Ula''ula Meadow. The Aether Base puts a Zygarde together from the Cells and Cores you collect.', NULL, NULL),
  -- 68: Ula'ula Meadow
  (15068, 15, 68, 569, NULL, 'A field of red flowers crossed by wooden walkways. Their Red Nectar changes a dancing Pokémon''s style. Route 17 runs north from here.', NULL, NULL),
  -- 69: Lake of the Moone
  (15069, 15, 69, 522, NULL, 'A path northeast of Ula''ula Meadow leads to this round lake. A stone bridge crosses it to a shrine, and stairs inside lead down a damp corridor.', 25, NULL),
  -- 70: Lake of the Sunne
  (15070, 15, 70, 523, NULL, 'A path northeast of Ula''ula Meadow leads to this round lake. A stone bridge crosses it to a shrine, and stairs inside lead down a damp corridor.', 26, NULL),
  -- 71: Route 17
  (15071, 15, 71, 551, NULL, 'A rainy road to the walls of Po Town. Nanu, the police officer at the gate, lets you in.', NULL, NULL),
  -- 72: Po Town (milestone)
  (15072, 15, 72, NULL, 150029, NULL, NULL, NULL),
  -- 73: Aether House
  (15073, 15, 73, 504, NULL, 'Back at the house, Team Skull has taken Lillie and Nebby. Gladion blames you and battles you. After the credits, an Aether worker here gives you a Porygon.', NULL, NULL),
  -- 74: Gladion (battle)
  (15074, 15, 74, 504, NULL, NULL, NULL, 15024),
  -- 75: Nanu's Grand Trial (milestone)
  (15075, 15, 75, NULL, 150011, NULL, NULL, NULL),
  -- 76: Malie City
  (15076, 15, 76, 525, NULL, 'Gladion waits at the ferry terminal to take you and Hau to Aether Paradise.', NULL, NULL),
  -- 77: Aether Paradise (milestone)
  (15077, 15, 77, NULL, 150021, NULL, NULL, NULL),
  -- 78: Seafolk Village
  (15078, 15, 78, 562, NULL, 'Poni Island''s only village, built on boats. Gladion''s boat drops you and Lillie here to look for the kahuna. An Ace Trainer in the village gives you an Aerodactyl.', NULL, NULL),
  -- 79: Poni Wilds
  (15079, 15, 79, 541, NULL, 'Wild country on the way to Hapu''s house.', NULL, NULL),
  -- 80: Ancient Poni Path
  (15080, 15, 80, 507, NULL, 'Hapu lives here. She is not the kahuna yet, and asks you to meet her at the Ruins of Hope.', NULL, NULL),
  -- 81: Poni Breaker Coast
  (15081, 15, 81, 535, NULL, 'At the Ruins of Hope beyond, Tapu Fini accepts Hapu as kahuna. She sends you to Exeggutor Island for a flute.', NULL, NULL),
  -- 82: Exeggutor Island
  (15082, 15, 82, 512, NULL, 'Back in Seafolk Village, the chief sails you to the island. One of the two flutes you need rests on a stand at the top of the island.', NULL, NULL),
  -- 83: Ancient Poni Path
  (15083, 15, 83, 507, NULL, 'Back through Seafolk Village with the flute. Team Skull Grunts wait at the mouth of Vast Poni Canyon. Beat two of them and Plumeria gives you Poisonium Z and asks you to save Guzma.', NULL, NULL),
  -- 84: Hapu's Grand Trial (milestone)
  (15084, 15, 84, NULL, 150013, NULL, NULL, NULL),
  -- 85: Vast Poni Canyon Trial (milestone)
  (15085, 15, 85, NULL, 150012, NULL, NULL, NULL),
  -- 86: Altar of the Sunne
  (15086, 15, 86, 1024, NULL, 'In Sun. The altar at the top of Vast Poni Canyon, where Lillie plays the Sun Flute and the Moon Flute. Back from Ultra Space, the Pokémon of legend waits here for you to catch.', 25, NULL),
  -- 87: Altar of the Moone
  (15087, 15, 87, 1025, NULL, 'In Moon. The altar at the top of Vast Poni Canyon, where Lillie plays the Sun Flute and the Moon Flute. Back from Ultra Space, the Pokémon of legend waits here for you to catch.', 26, NULL),
  -- 88: Ultra Space (milestone)
  (15088, 15, 88, NULL, 150022, NULL, NULL, NULL),
  -- 89: Mount Lanakila
  (15089, 15, 89, 531, NULL, 'A lift from Tapu Village takes you up the frozen mountain. Gladion battles you at the bottom, and Hau at the top.', NULL, NULL),
  -- 90: Gladion (battle)
  (15090, 15, 90, 531, NULL, NULL, NULL, 15035),
  -- 91: Hau (battle)
  (15091, 15, 91, 531, NULL, NULL, NULL, 15036),
  -- 92: Pokémon League
  (15092, 15, 92, 931, NULL, 'Alola''s first Pokémon League, just built. Its four rooms can be taken in any order. Once you go in, there''s no way out until you win or lose.', NULL, NULL),
  -- 93: Pokémon League (milestone)
  (15093, 15, 93, NULL, 150018, NULL, NULL, NULL),
  -- 94: Ruins of Conflict
  (15094, 15, 94, 927, NULL, 'After the party in Iki Town, Lillie takes you up Mahalo Trail to thank the island''s guardian, and it comes out to battle you.', NULL, NULL),
  -- 95: Tapu Koko (battle)
  (15095, 15, 95, 927, NULL, NULL, NULL, 15042),
  -- 96: Ultra Beast Missions (milestone)
  (15096, 15, 96, NULL, 150020, NULL, NULL, NULL),
  -- 97: Tapu Lele (milestone)
  (15097, 15, 97, NULL, 150023, NULL, NULL, NULL),
  -- 98: Haina Desert
  (15098, 15, 98, 513, NULL, 'North of Route 13. Harsh sun by day and a sandstorm by night turn the shifting sands into a maze. The Ruins of Abundance are inside.', NULL, NULL),
  -- 99: Tapu Bulu (milestone)
  (15099, 15, 99, NULL, 150024, NULL, NULL, NULL),
  -- 100: Tapu Fini (milestone)
  (15100, 15, 100, NULL, 150025, NULL, NULL, NULL),
  -- 101: Necrozma (milestone)
  (15101, 15, 101, NULL, 150026, NULL, NULL, NULL),
  -- 102: Melemele Sea
  (15102, 15, 102, 528, NULL, 'Fly to Melemele Island and ride Lapras or Sharpedo along its southeast coast. Sharpedo reaches a cave on the southwest side of Ten Carat Hill.', NULL, NULL),
  -- 103: Poni Grove
  (15103, 15, 103, 538, NULL, 'Fly to Poni Island. A short, lush path east from Ancient Poni Path.', NULL, NULL),
  -- 104: Poni Plains
  (15104, 15, 104, 540, NULL, 'Open plains that link Poni Meadow and Poni Coast.', NULL, NULL),
  -- 105: Poni Meadow
  (15105, 15, 105, 539, NULL, 'A quiet meadow between Poni Plains and Resolution Cave.', NULL, NULL),
  -- 106: Resolution Cave
  (15106, 15, 106, 542, NULL, 'A deep cave past Poni Meadow, crossed on Mudsdale. A Pokémon of legend waits at the bottom.', NULL, NULL),
  -- 107: Poni Coast
  (15107, 15, 107, 536, NULL, 'A rocky shore north from Poni Plains, strewn with boulders.', NULL, NULL),
  -- 108: Poni Gauntlet
  (15108, 15, 108, 537, NULL, 'A lush field on the north side of Poni Island, crossed by bridges over small waterfalls. Some of the strongest trainers in Alola gather here.', NULL, NULL),
  -- 109: Lake of the Sunne
  (15109, 15, 109, 523, NULL, 'After the League, take the Ultra Wormhole at the altar above Vast Poni Canyon with your legendary partner. In that reverse world, this lake stands in place of the one you know. Go there with your partner and you can get a Cosmog.', 25, NULL),
  -- 110: Lake of the Moone
  (15110, 15, 110, 522, NULL, 'After the League, take the Ultra Wormhole at the altar above Vast Poni Canyon with your legendary partner. In that reverse world, this lake stands in place of the one you know. Go there with your partner and you can get a Cosmog.', 26, NULL),
  -- 111: Aether Paradise
  (15111, 15, 111, 505, NULL, 'After the League, Gladion waits at Aether Paradise and gives you a Type: Null.', NULL, NULL);
