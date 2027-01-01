-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Ultra Sun / Ultra Moon walkthrough (the order the
-- story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Scope: Pokémon Ultra Sun / Ultra Moon Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Ultra Sun / Ultra Moon's Story roadmap, step by step, in Red / Blue's
-- pattern: a place the walkthrough passes (location_id) or a milestone
-- (milestone_id), which sits at its own place. It is Sun / Moon's route with
-- these games' own story, and a place keeps Sun / Moon's note where the game
-- plays the same there. The optional beats come after the League, except
-- Necrozma, who waits on the climb to it.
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
  (16001, 16, 1, 543, NULL, 'Your new home on Melemele Island. On your way to meet Professor Kukui, wild Pokémon corner you, and three starter Pokémon jump in to help.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (16002, 16, 2, NULL, 160001, NULL, NULL, NULL),
  -- 3: Receive Pokédex (milestone)
  (16003, 16, 3, NULL, 160002, NULL, NULL, NULL),
  -- 4: Iki Town
  (16004, 16, 4, 519, NULL, 'Kahuna Hala is out. A girl called Lillie hurries up the trail above town, and you follow her.', NULL, NULL),
  -- 5: Mahalo Trail
  (16005, 16, 5, 933, NULL, 'Lillie asks you to save Nebby from a flock of Spearow on a rope bridge. The bridge breaks, and Tapu Koko catches you and leaves a Sparkling Stone. Then back down to Iki Town.', NULL, NULL),
  -- 6: Iki Town Festival (milestone)
  (16006, 16, 6, NULL, 160033, NULL, NULL, NULL),
  -- 7: Route 1
  (16007, 16, 7, 543, NULL, 'The next day Hala gives you a Z-Ring made from the stone, and Lillie takes you down to Professor Kukui''s lab on the beach.', NULL, NULL),
  -- 8: Trainers' School
  (16008, 16, 8, 567, NULL, 'Beat the four trainers the teacher points out, then the teacher herself. Ilima, the captain of the first trial, comes to watch.', NULL, NULL),
  -- 9: Hau'oli City
  (16009, 16, 9, 516, NULL, 'Melemele''s big city. Ilima sees off two Team Skull Grunts at the marina, then battles you to see if you are ready for his trial.', NULL, NULL),
  -- 10: Ilima (battle)
  (16010, 16, 10, 516, NULL, NULL, NULL, 16003),
  -- 11: Route 2
  (16011, 16, 11, 552, NULL, 'North of the city to the Pokémon Center by Verdant Cavern. The Berry fields are on this road.', NULL, NULL),
  -- 12: Hau'oli Cemetery
  (16012, 16, 12, 515, NULL, 'A side trip to the graveyard on Route 2, where people and Pokémon rest.', NULL, NULL),
  -- 13: Ilima's Trial (milestone)
  (16013, 16, 13, NULL, 160003, NULL, NULL, NULL),
  -- 14: Route 3
  (16014, 16, 14, 553, NULL, 'A cliff road. Lillie has lost Nebby in Melemele Meadow. Hau battles you here once you have brought it back.', NULL, NULL),
  -- 15: Hau (battle)
  (16015, 16, 15, 553, NULL, NULL, NULL, 16006),
  -- 16: Melemele Meadow
  (16016, 16, 16, 527, NULL, 'A field of yellow flowers. Nebby is at the far end.', NULL, NULL),
  -- 17: Seaward Cave
  (16017, 16, 17, 563, NULL, 'A cave under Melemele Meadow, reached through a hole in the flowers. A member of the Ultra Recon Squad tests you in battle.', NULL, NULL),
  -- 18: Dulse (battle)
  (16018, 16, 18, 563, NULL, NULL, 27, 16007),
  -- 19: Soliera (battle)
  (16019, 16, 19, 563, NULL, NULL, 28, 16008),
  -- 20: Kala'e Bay
  (16020, 16, 20, 520, NULL, 'One of Melemele''s prettiest spots. Its small islands and southwest beach open once you can ride Lapras or Sharpedo. Then back to Iki Town.', NULL, NULL),
  -- 21: Hala's Grand Trial (milestone)
  (16021, 16, 21, NULL, 160004, NULL, NULL, NULL),
  -- 22: Ten Carat Hill
  (16022, 16, 22, 565, NULL, 'A side trip west of Route 1 into a cave hollowed out by an underwater volcano. Tauros breaks the boulders at its entrance.', NULL, NULL),
  -- 23: Hau'oli City
  (16023, 16, 23, 516, NULL, 'Take the boat from the marina to Akala Island with Kukui, Lillie and Hau.', NULL, NULL),
  -- 24: Heahea City
  (16024, 16, 24, 923, NULL, 'Akala''s port. Olivia, the kahuna, and Mallow, a captain, meet you on the dock. Samson Oak, on Heahea Beach, swaps your Totem Stickers for totem-sized Pokémon.', NULL, NULL),
  -- 25: Heahea Beach
  (16025, 16, 25, 517, NULL, 'The beach by Heahea City, where Samson Oak hangs out. It is also Akala''s spot for Mantine Surf. He gives you Totem-sized Pokémon for Totem Stickers.', NULL, NULL),
  -- 26: Route 4
  (16026, 16, 26, 554, NULL, 'North to Paniola Town.', NULL, NULL),
  -- 27: Pikachu Valley
  (16027, 16, 27, 534, NULL, 'A side trip to a small fenced valley off Route 4, watched over by two Trial Guides. The trailer in the middle gives you a Pikachu wearing a cap.', NULL, NULL),
  -- 28: Paniola Town
  (16028, 16, 28, 533, NULL, 'A ranch town. Hau battles you on your way through.', NULL, NULL),
  -- 29: Hau (battle)
  (16029, 16, 29, 533, NULL, NULL, NULL, 16010),
  -- 30: Paniola Ranch
  (16030, 16, 30, 532, NULL, 'Mallow adds Stoutland to your Ride Pager, which sniffs out hidden items. A member of the Ultra Recon Squad stops you for a battle. A breeder in the Pokémon Nursery here gives you an Eevee Egg.', NULL, NULL),
  -- 31: Dulse (battle)
  (16031, 16, 31, 532, NULL, NULL, 27, 16011),
  -- 32: Soliera (battle)
  (16032, 16, 32, 532, NULL, NULL, 28, 16012),
  -- 33: Route 5
  (16033, 16, 33, 555, NULL, 'Gladion, an enforcer for Team Skull, stops you for a battle. Brooklet Hill is at the north end.', NULL, NULL),
  -- 34: Gladion (battle)
  (16034, 16, 34, 555, NULL, NULL, NULL, 16013),
  -- 35: Lana's Trial (milestone)
  (16035, 16, 35, NULL, 160005, NULL, NULL, NULL),
  -- 36: Route 6
  (16036, 16, 36, 556, NULL, 'A road east to Royal Avenue.', NULL, NULL),
  -- 37: Royal Avenue
  (16037, 16, 37, 560, NULL, 'Home of the Battle Royal Dome. The Masked Royal talks you, Hau and Gladion into a Battle Royal.', NULL, NULL),
  -- 38: Hau, Gladion & the Masked Royal (battle)
  (16038, 16, 38, 560, NULL, NULL, NULL, 16015),
  -- 39: Route 7
  (16039, 16, 39, 557, NULL, 'A beach under Wela Volcano Park.', NULL, NULL),
  -- 40: Kiawe's Trial (milestone)
  (16040, 16, 40, NULL, 160006, NULL, NULL, NULL),
  -- 41: Dividing Peak Tunnel
  (16041, 16, 41, 511, NULL, 'A tunnel from Route 7 to Route 8. The Ultra Recon Squad is studying it, and no wild Pokémon turn up until you talk to them.', NULL, NULL),
  -- 42: Route 8
  (16042, 16, 42, 558, NULL, 'A coast road north to Lush Jungle.', NULL, NULL),
  -- 43: Mallow's Trial (milestone)
  (16043, 16, 43, NULL, 160007, NULL, NULL, NULL),
  -- 44: Diglett's Tunnel
  (16044, 16, 44, 510, NULL, 'Ride Charizard back to Heahea City. Olivia has asked you to Konikoni City. Team Skull Grunts are making trouble in the tunnel on the way.', NULL, NULL),
  -- 45: Route 9
  (16045, 16, 45, 559, NULL, 'A short road into Konikoni City.', NULL, NULL),
  -- 46: Konikoni City
  (16046, 16, 46, 521, NULL, 'A market town. Olivia is out, and a note at her shop sends you to the Ruins of Life.', NULL, NULL),
  -- 47: Memorial Hill
  (16047, 16, 47, 529, NULL, 'A graveyard on the way to the ruins. Team Skull Grunts are bullying a Pokémon here.', NULL, NULL),
  -- 48: Akala Outskirts
  (16048, 16, 48, 506, NULL, 'Plumeria, Team Skull''s big sister, battles you for beating up her Grunts.', NULL, NULL),
  -- 49: Plumeria (battle)
  (16049, 16, 49, 506, NULL, NULL, NULL, 16018),
  -- 50: Olivia's Grand Trial (milestone)
  (16050, 16, 50, NULL, 160008, NULL, NULL, NULL),
  -- 51: Heahea City
  (16051, 16, 51, 923, NULL, 'Ride Charizard back to Heahea City. Professor Kukui wants you at the Hano Grand Resort, where Faba of the Aether Foundation offers you a visit to Aether Paradise.', NULL, NULL),
  -- 52: Hano Beach
  (16052, 16, 52, 514, NULL, 'A beach east of the Hano Grand Resort, where tossing washed-up Pokémon back into the sea is a part-time job.', NULL, NULL),
  -- 53: Nihilego (milestone)
  (16053, 16, 53, NULL, 160034, NULL, NULL, NULL),
  -- 54: Malie City
  (16054, 16, 54, 525, NULL, 'Ula''ula''s port, built like a town from Johto. The boat from Aether Paradise lands here, and Hau battles you. The library and Malie Garden are here.', NULL, NULL),
  -- 55: Hau (battle)
  (16055, 16, 55, 525, NULL, NULL, NULL, 16021),
  -- 56: Malie Garden
  (16056, 16, 56, 526, NULL, 'Professor Kukui is being heckled by Team Skull at the far end. Guzma, their boss, turns on you.', NULL, NULL),
  -- 57: Guzma (battle)
  (16057, 16, 57, 526, NULL, NULL, NULL, 16022),
  -- 58: Route 10
  (16058, 16, 58, 544, NULL, 'The bus up Mount Hokulani stops here, once you have cleared the Team Skull Grunts off the stop.', NULL, NULL),
  -- 59: Mount Hokulani
  (16059, 16, 59, 530, NULL, 'The bus takes you to the top, where Molayne brings you in to his cousin Sophocles at the observatory.', NULL, NULL),
  -- 60: Sophocles's Trial (milestone)
  (16060, 16, 60, NULL, 160009, NULL, NULL, NULL),
  -- 61: Route 11
  (16061, 16, 61, 545, NULL, 'South of Malie City, a quiet path of trees and bamboo. Its east gate opens once you have the Electrium Z.', NULL, NULL),
  -- 62: Route 12
  (16062, 16, 62, 546, NULL, 'A rough road. Hapu adds Mudsdale to your Ride Pager to cross the rocks.', NULL, NULL),
  -- 63: Blush Mountain
  (16063, 16, 63, 508, NULL, 'A side trip off Route 12 to the visitor centre of the Geothermal Power Plant, which powers all of Ula''ula.', NULL, NULL),
  -- 64: Ula'ula Beach
  (16064, 16, 64, 568, NULL, 'A beach below Route 12, busy with Mantine Surf. Tents trade Battle Points for items and move lessons.', NULL, NULL),
  -- 65: Route 13
  (16065, 16, 65, 547, NULL, 'A short stretch to Tapu Village.', NULL, NULL),
  -- 66: Tapu Village
  (16066, 16, 66, 564, NULL, 'A village Tapu Bulu wrecked long ago. The Aether House is down Route 15.', NULL, NULL),
  -- 67: Aether House
  (16067, 16, 67, 504, NULL, 'A home for children and their Pokémon. Acerola, the captain, lives here, and takes you to her trial.', NULL, NULL),
  -- 68: Route 14
  (16068, 16, 68, 548, NULL, 'A black sand beach sacred to Tapu Bulu, who wrecked the lighthouse and the Thrifty Megamart here in a rage.', NULL, NULL),
  -- 69: Acerola's Trial (milestone)
  (16069, 16, 69, NULL, 160010, NULL, NULL, NULL),
  -- 70: Route 15
  (16070, 16, 70, 549, NULL, 'Team Skull has come to the Aether House while you were away. Plumeria battles you, and they leave with a child''s Yungoos. Grimsley, on the beach, adds Sharpedo to your Ride Pager to break the rocks in the water.', NULL, NULL),
  -- 71: Plumeria (battle)
  (16071, 16, 71, 549, NULL, NULL, NULL, 16025),
  -- 72: Route 16
  (16072, 16, 72, 550, NULL, 'A short road with a Pokémon Center and an Aether Base, on the way to Ula''ula Meadow. The Aether Base puts a Zygarde together from the Cells and Cores you collect.', NULL, NULL),
  -- 73: Ula'ula Meadow
  (16073, 16, 73, 569, NULL, 'A field of red flowers crossed by wooden walkways. Their Red Nectar changes a dancing Pokémon''s style. Route 17 runs north from here.', NULL, NULL),
  -- 74: Lake of the Moone
  (16074, 16, 74, 522, NULL, 'A path northeast of Ula''ula Meadow leads to this round lake. A stone bridge crosses it to a shrine, and stairs inside lead down a damp corridor.', 27, NULL),
  -- 75: Lake of the Sunne
  (16075, 16, 75, 523, NULL, 'A path northeast of Ula''ula Meadow leads to this round lake. A stone bridge crosses it to a shrine, and stairs inside lead down a damp corridor.', 28, NULL),
  -- 76: Route 17
  (16076, 16, 76, 551, NULL, 'A rainy road to the walls of Po Town. Nanu, the police officer at the gate, lets you in.', NULL, NULL),
  -- 77: Po Town (milestone)
  (16077, 16, 77, NULL, 160035, NULL, NULL, NULL),
  -- 78: Aether House
  (16078, 16, 78, 504, NULL, 'Back at the house, Team Skull has taken Lillie and Nebby. Gladion blames you and battles you. After Episode RR, an Aether worker here gives you a Porygon.', NULL, NULL),
  -- 79: Gladion (battle)
  (16079, 16, 79, 504, NULL, NULL, NULL, 16027),
  -- 80: Nanu's Grand Trial (milestone)
  (16080, 16, 80, NULL, 160011, NULL, NULL, NULL),
  -- 81: Malie City
  (16081, 16, 81, 525, NULL, 'Gladion waits at the ferry terminal to take you and Hau to Aether Paradise.', NULL, NULL),
  -- 82: Aether Paradise (milestone)
  (16082, 16, 82, NULL, 160023, NULL, NULL, NULL),
  -- 83: Seafolk Village
  (16083, 16, 83, 562, NULL, 'Poni Island''s only village, built on boats. Gladion''s boat drops you and Lillie here to look for the kahuna. An Ace Trainer in the village gives you an Aerodactyl.', NULL, NULL),
  -- 84: Poni Wilds
  (16084, 16, 84, 541, NULL, 'Wild country on the way to Hapu''s house.', NULL, NULL),
  -- 85: Ancient Poni Path
  (16085, 16, 85, 507, NULL, 'Hapu lives here. She is not the kahuna yet, and asks you to meet her at the Ruins of Hope. After the credits, Wicke waits on this path with a Type: Null for you.', NULL, NULL),
  -- 86: Poni Breaker Coast
  (16086, 16, 86, 535, NULL, 'At the Ruins of Hope beyond, Tapu Fini accepts Hapu as kahuna. She sends you to Exeggutor Island for a flute.', NULL, NULL),
  -- 87: Exeggutor Island
  (16087, 16, 87, 512, NULL, 'Back in Seafolk Village, the chief sails you to the island. One of the two flutes you need rests on a stand at the top of the island.', NULL, NULL),
  -- 88: Vast Poni Canyon Trial (milestone)
  (16088, 16, 88, NULL, 160013, NULL, NULL, NULL),
  -- 89: Ultra Necrozma (milestone)
  (16089, 16, 89, NULL, 160015, NULL, NULL, NULL),
  -- 90: Seafolk Village
  (16090, 16, 90, 562, NULL, 'With the light back, Mina is ready for you at her houseboat.', NULL, NULL),
  -- 91: Mina's Trial (milestone)
  (16091, 16, 91, NULL, 160012, NULL, NULL, NULL),
  -- 92: Hapu's Grand Trial (milestone)
  (16092, 16, 92, NULL, 160014, NULL, NULL, NULL),
  -- 93: Mount Lanakila
  (16093, 16, 93, 531, NULL, 'A lift from Tapu Village takes you up the frozen mountain. Gladion battles you on the way.', NULL, NULL),
  -- 94: Gladion (battle)
  (16094, 16, 94, 531, NULL, NULL, NULL, 16050),
  -- 95: Necrozma (milestone)
  (16095, 16, 95, NULL, 160025, NULL, NULL, NULL),
  -- 96: Pokémon League
  (16096, 16, 96, 931, NULL, 'Alola''s first Pokémon League, just built. Its four rooms can be taken in any order. Once you go in, there''s no way out until you win or lose.', NULL, NULL),
  -- 97: Pokémon League (milestone)
  (16097, 16, 97, NULL, 160020, NULL, NULL, NULL),
  -- 98: Team Rainbow Rocket (milestone)
  (16098, 16, 98, NULL, 160022, NULL, NULL, NULL),
  -- 99: Solgaleo or Lunala (milestone)
  (16099, 16, 99, NULL, 160024, NULL, NULL, NULL),
  -- 100: Tapu Koko (milestone)
  (16100, 16, 100, NULL, 160026, NULL, NULL, NULL),
  -- 101: Tapu Lele (milestone)
  (16101, 16, 101, NULL, 160027, NULL, NULL, NULL),
  -- 102: Haina Desert
  (16102, 16, 102, 513, NULL, 'North of Route 13. Harsh sun by day and a sandstorm by night turn the shifting sands into a maze. The Ruins of Abundance are inside.', NULL, NULL),
  -- 103: Tapu Bulu (milestone)
  (16103, 16, 103, NULL, 160028, NULL, NULL, NULL),
  -- 104: Tapu Fini (milestone)
  (16104, 16, 104, NULL, 160029, NULL, NULL, NULL),
  -- 105: Poni Plains
  (16105, 16, 105, 540, NULL, 'Fly to Poni Island. Through Poni Grove to these open plains, which link Poni Meadow and Poni Coast.', NULL, NULL),
  -- 106: Poni Meadow
  (16106, 16, 106, 539, NULL, 'A quiet meadow between Poni Plains and Resolution Cave.', NULL, NULL),
  -- 107: Zygarde (milestone)
  (16107, 16, 107, NULL, 160030, NULL, NULL, NULL),
  -- 108: Blacephalon or Stakataka (milestone)
  (16108, 16, 108, NULL, 160031, NULL, NULL, NULL),
  -- 109: Poni Coast
  (16109, 16, 109, 536, NULL, 'A rocky shore north from Poni Plains, strewn with boulders.', NULL, NULL),
  -- 110: Poni Gauntlet
  (16110, 16, 110, 537, NULL, 'A lush field on the north side of Poni Island, crossed by bridges over small waterfalls. Some of the strongest trainers in Alola gather here.', NULL, NULL),
  -- 111: Ilima's Bonus Trial (milestone)
  (16111, 16, 111, NULL, 160032, NULL, NULL, NULL),
  -- 112: Melemele Sea
  (16112, 16, 112, 528, NULL, 'Fly to Melemele Island and ride Lapras or Sharpedo along its southeast coast. Sharpedo reaches a cave on the southwest side of Ten Carat Hill.', NULL, NULL),
  -- 113: Sandy Cave
  (16113, 16, 113, 561, NULL, 'A mostly flooded cave off Big Wave Beach on Melemele Island.', NULL, NULL),
  -- 114: Lake of the Sunne
  (16114, 16, 114, 523, NULL, 'After the League, take the Ultra Wormhole at the altar above Vast Poni Canyon with your legendary partner. In that reverse world, this lake stands in place of the one you know. Go there with your partner and you can get a Cosmog.', 27, NULL),
  -- 115: Lake of the Moone
  (16115, 16, 115, 522, NULL, 'After the League, take the Ultra Wormhole at the altar above Vast Poni Canyon with your legendary partner. In that reverse world, this lake stands in place of the one you know. Go there with your partner and you can get a Cosmog.', 28, NULL),
  -- 116: Ultra Space Wilds (milestone)
  (16116, 16, 116, NULL, 160036, NULL, NULL, NULL);
