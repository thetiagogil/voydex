-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Legends: Z-A walkthrough, part by part (Main Missions
-- 01 to 42).
-- Scope: Pokémon Legends: Z-A Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Legends: Z-A's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the story passes (location_id) or a milestone (milestone_id).
-- A place step carries a note on what happens there, and never lists the
-- Pokémon found there.
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_steps (
  version_group_id,
  sort_order,
  location_id,
  milestone_id,
  note,
  game_id,
  battle_id
) VALUES
  -- 1: Gare de Lumiose
  (26, 1, 976, NULL, 'You step off the train here. Outside, Taunie or Urbain asks you to help advertise their hotel, and Jett of Quasartico Inc. tells you about the rebuilding of the city.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (26, 2, NULL, 260001, NULL, NULL, NULL),
  -- 3: Lumiose City
  (26, 3, 798, NULL, 'Night falls and a Battle Zone closes around you. Follow Taunie or Urbain out of it. A Floette with a strange flower scares off the Trainers who corner you.', NULL, NULL),
  -- 4: Hotel Z
  (26, 4, 437, NULL, 'A small hotel run by AZ, who gives you a room. In the morning Taunie or Urbain puts the Z-A Royale app on your phone.', NULL, NULL),
  -- 5: Join Team MZ (milestone)
  (26, 5, NULL, 260003, NULL, NULL, NULL),
  -- 6: Wild Zone 1
  (26, 6, 484, NULL, 'The first Wild Zone, where you learn to catch Pokémon. Mable, who runs the Pokémon Research Lab, asks you to fill in the Pokédex.', NULL, NULL),
  -- 7: Reach Rank Y (milestone)
  (26, 7, NULL, 260013, NULL, NULL, NULL),
  -- 8: Wild Zone 2
  (26, 8, 495, NULL, 'Taunie or Urbain shows you Prism Tower from the bridge, then sends you here. At the food truck after, you see a Mega Evolution for the first time.', NULL, NULL),
  -- 9: Looker Bureau
  (26, 9, 985, NULL, 'The detective Emma has three small jobs for you around the city. Do them and she shows you what Mega Evolution is, in a battle. Three side missions in the city, A Feisty Chespin, Get Well, Fennekin and A Challenge from Froakie, each end with that Pokémon joining you.', NULL, NULL),
  -- 10: Emma (battle)
  (26, 10, 985, NULL, NULL, NULL, 26003),
  -- 11: Reach Rank X (milestone)
  (26, 11, NULL, 260014, NULL, NULL, NULL),
  -- 12: Hotel Z
  (26, 12, 437, NULL, 'Lida and Naveen ask why you joined Team MZ. Naveen battles you, and Lida tells you why he joined.', NULL, NULL),
  -- 13: Naveen (battle)
  (26, 13, 437, NULL, NULL, NULL, 26005),
  -- 14: Wild Zone 6
  (26, 14, 500, NULL, 'A new Wild Zone to visit before Xavi''s match.', NULL, NULL),
  -- 15: Reach Rank W (milestone)
  (26, 15, NULL, 260015, NULL, NULL, NULL),
  -- 16: Hotel Z
  (26, 16, 437, NULL, 'Lida has left her bag behind. AZ sends you after her with it, and she battles you when you find her.', NULL, NULL),
  -- 17: Lida (battle)
  (26, 17, 437, NULL, NULL, NULL, 26007),
  -- 18: Reach Rank V (milestone)
  (26, 18, NULL, 260016, NULL, NULL, NULL),
  -- 19: Jaune Sector 6
  (26, 19, 988, NULL, 'Zygarde is waiting outside the restaurant. Chase it through the streets and it lifts you to the rooftops, where an Absol glows pink. Calm it and it joins you.', NULL, NULL),
  -- 20: Rogue Mega Absol (battle)
  (26, 20, 988, NULL, NULL, NULL, 26009),
  -- 21: Rogue Mega Absol (milestone)
  (26, 21, NULL, 260005, NULL, NULL, NULL),
  -- 22: Wild Zone 8
  (26, 22, 502, NULL, 'Wild Zones 8, 9 and 10 open.', NULL, NULL),
  -- 23: Reach Rank F (milestone)
  (26, 23, NULL, 260017, NULL, NULL, NULL),
  -- 24: Hotel Z
  (26, 24, 437, NULL, 'An emergency meeting. Three Rogue Mega Evolutions have been seen, and Team MZ splits up to calm them. Take them in any order.', NULL, NULL),
  -- 25: Aymlis Park
  (26, 25, 983, NULL, 'A Rogue Mega Slowbro has been seen here. Taunie or Urbain meets you to face it.', NULL, NULL),
  -- 26: Rogue Mega Slowbro (milestone)
  (26, 26, NULL, 260022, NULL, NULL, NULL),
  -- 27: Jaune Sector 3
  (26, 27, 986, NULL, 'A Rogue Mega Camerupt has been seen here. Lida meets you to face it.', NULL, NULL),
  -- 28: Rogue Mega Camerupt (milestone)
  (26, 28, NULL, 260023, NULL, NULL, NULL),
  -- 29: Magenta Sector 9
  (26, 29, 994, NULL, 'A Rogue Mega Victreebel has been seen here. Naveen meets you to face it.', NULL, NULL),
  -- 30: Rogue Mega Victreebel (milestone)
  (26, 30, NULL, 260024, NULL, NULL, NULL),
  -- 31: Hotel Z
  (26, 31, 437, NULL, 'Zygarde is waiting outside the hotel and battles you. Then the streamer Canari turns up as your next match, and Naveen, a fan of hers, battles you before he helps you find her.', NULL, NULL),
  -- 32: Zygarde (battle)
  (26, 32, 437, NULL, NULL, NULL, 26015),
  -- 33: Naveen (battle)
  (26, 33, 437, NULL, NULL, NULL, 26016),
  -- 34: Reach Rank E (milestone)
  (26, 34, NULL, 260018, NULL, NULL, NULL),
  -- 35: Wild Zone 11
  (26, 35, 486, NULL, 'Wild Zones 11, 12 and 13 open. Team MZ takes on three more Rogue Mega Evolutions. Terri''s side mission here ends with a Galarian Stunfisk.', NULL, NULL),
  -- 36: Vert Sector 5
  (26, 36, 996, NULL, 'A Rogue Mega Beedrill has been seen here. Taunie or Urbain meets you to face it.', NULL, NULL),
  -- 37: Rogue Mega Beedrill (milestone)
  (26, 37, NULL, 260025, NULL, NULL, NULL),
  -- 38: Magenta Sector 3
  (26, 38, 991, NULL, 'A Rogue Mega Hawlucha has been seen here. Lida meets you to face it.', NULL, NULL),
  -- 39: Rogue Mega Hawlucha (milestone)
  (26, 39, NULL, 260026, NULL, NULL, NULL),
  -- 40: Jaune Sector 9
  (26, 40, 990, NULL, 'A Rogue Mega Banette has been seen here. Naveen meets you to face it.', NULL, NULL),
  -- 41: Rogue Mega Banette (milestone)
  (26, 41, NULL, 260027, NULL, NULL, NULL),
  -- 42: Hotel Z
  (26, 42, 437, NULL, 'Back at the hotel, nobody can say what is causing the Rogue Mega Evolutions. Ivor of the Fist of Justice is your next match.', NULL, NULL),
  -- 43: Reach Rank D (milestone)
  (26, 43, NULL, 260019, NULL, NULL, NULL),
  -- 44: Rust Syndicate Office
  (26, 44, 981, NULL, 'The Rust Syndicate says Taunie or Urbain owes it money. Go to its office with Lida, where its boss Corbeau has jobs for you. Wild Zones 14 and 15 open.', NULL, NULL),
  -- 45: Philippe (battle)
  (26, 45, 981, NULL, NULL, NULL, 26024),
  -- 46: Magenta Sector 6
  (26, 46, 993, NULL, 'A Rogue Mega Mawile has been seen here. Taunie or Urbain meets you to face it.', NULL, NULL),
  -- 47: Rogue Mega Mawile (milestone)
  (26, 47, NULL, 260028, NULL, NULL, NULL),
  -- 48: Bleu Sector 5
  (26, 48, 997, NULL, 'A Rogue Mega Barbaracle has been seen here. Lida meets you to face it.', NULL, NULL),
  -- 49: Rogue Mega Barbaracle (milestone)
  (26, 49, NULL, 260029, NULL, NULL, NULL),
  -- 50: Rouge Sector 6
  (26, 50, 999, NULL, 'A Rogue Mega Ampharos has been seen here. Naveen meets you to face it.', NULL, NULL),
  -- 51: Rogue Mega Ampharos (milestone)
  (26, 51, NULL, 260030, NULL, NULL, NULL),
  -- 52: Lumiose City
  (26, 52, 798, NULL, 'Corbeau''s jobs. Clear a building of the Pokémon squatting in it, then follow one of his people into the sewers.', NULL, NULL),
  -- 53: Reach Rank C (milestone)
  (26, 53, NULL, 260020, NULL, NULL, NULL),
  -- 54: Hotel Z
  (26, 54, 437, NULL, 'Team MZ settles the debt. AZ gives Lida and Naveen Mega Rings, and they try them against you on the battle court. Wild Zones 16 and 17 open.', NULL, NULL),
  -- 55: Lida (battle)
  (26, 55, 437, NULL, NULL, NULL, 26030),
  -- 56: Naveen (battle)
  (26, 56, 437, NULL, NULL, NULL, 26031),
  -- 57: Hotel Richissime
  (26, 57, 982, NULL, 'Lebanne of the Society of Battle Connoisseurs invites you to dinner at this grand hotel. Dress for it. Jacinthe, who leads the Society, wants you in her tournament.', NULL, NULL),
  -- 58: Aymlis Park
  (26, 58, 983, NULL, 'A Rogue Mega Froslass has been seen here. Naveen meets you to face it.', NULL, NULL),
  -- 59: Rogue Mega Froslass (milestone)
  (26, 59, NULL, 260031, NULL, NULL, NULL),
  -- 60: Magenta Sector 4
  (26, 60, 992, NULL, 'A Rogue Mega Altaria has been seen here. Lida meets you to face it.', NULL, NULL),
  -- 61: Rogue Mega Altaria (milestone)
  (26, 61, NULL, 260032, NULL, NULL, NULL),
  -- 62: Jaune Sector 8
  (26, 62, 989, NULL, 'A Rogue Mega Venusaur has been seen here. Taunie or Urbain meets you to face it.', NULL, NULL),
  -- 63: Rogue Mega Venusaur (milestone)
  (26, 63, NULL, 260033, NULL, NULL, NULL),
  -- 64: Hotel Z
  (26, 64, 437, NULL, 'Jacinthe is tired of waiting and closes a Battle Zone of her own around the hotel. Beat Lebanne and two more of her people to get out.', NULL, NULL),
  -- 65: Lebanne (battle)
  (26, 65, 437, NULL, NULL, NULL, 26035),
  -- 66: Reach Rank B (milestone)
  (26, 66, NULL, 260006, NULL, NULL, NULL),
  -- 67: Quasartico Inc. (building)
  (26, 67, 448, NULL, 'Vinnie calls you in. Wild Zones 18 and 19 open, and three more Rogue Mega Evolutions appear.', NULL, NULL),
  -- 68: Vert Sector 3
  (26, 68, 995, NULL, 'A Rogue Mega Dragonite has been seen here. Taunie or Urbain meets you to face it.', NULL, NULL),
  -- 69: Rogue Mega Dragonite (milestone)
  (26, 69, NULL, 260034, NULL, NULL, NULL),
  -- 70: Jaune Sector 4
  (26, 70, 987, NULL, 'A Rogue Mega Tyranitar has been seen here. Naveen meets you to face it.', NULL, NULL),
  -- 71: Rogue Mega Tyranitar (milestone)
  (26, 71, NULL, 260035, NULL, NULL, NULL),
  -- 72: Bleu Sector 9
  (26, 72, 998, NULL, 'A Rogue Mega Starmie has been seen here. Lida meets you to face it.', NULL, NULL),
  -- 73: Rogue Mega Starmie (milestone)
  (26, 73, NULL, 260036, NULL, NULL, NULL),
  -- 74: Looker Bureau
  (26, 74, 985, NULL, 'Your next match is against someone who calls himself Grisham. Emma, the detective, tells you what she knows if you beat her.', NULL, NULL),
  -- 75: Emma (battle)
  (26, 75, 985, NULL, NULL, NULL, 26045),
  -- 76: Reach Rank A (milestone)
  (26, 76, NULL, 260021, NULL, NULL, NULL),
  -- 77: Hotel Z
  (26, 77, 437, NULL, 'The city shakes in the night, and Prism Tower glows pink with Mega Energy. Vinnie asks Team MZ to deal with it at once.', NULL, NULL),
  -- 78: Stop the Ange Crisis (milestone)
  (26, 78, NULL, 260008, NULL, NULL, NULL),
  -- 79: Wild Zone 20
  (26, 79, 496, NULL, 'After the credits, a new Wild Zone opens where Prism Tower stood.', NULL, NULL),
  -- 80: Infinite Z-A Royale (milestone)
  (26, 80, NULL, 260009, NULL, NULL, NULL),
  -- 81: Hotel Z
  (26, 81, 437, NULL, 'L is waiting at the hotel. He remembers two beings, one that gives and one that takes. The Lucario that AZ lent you is in your room, yours to keep.', NULL, NULL),
  -- 82: Pokémon Research Lab
  (26, 82, 445, NULL, 'Mable ties the anomalous Alphas turning up in the Wild Zones to the one that gives. Her side mission, A Call from Mable, ends with a Bulbasaur, Charmander or Squirtle.', NULL, NULL),
  -- 83: Xerneas (milestone)
  (26, 83, NULL, 260010, NULL, NULL, NULL),
  -- 84: Quasartico Inc. (building)
  (26, 84, 448, NULL, 'Vinnie has built a simulator of the Rogue Mega Evolutions. Clear it to learn where the one that takes is.', NULL, NULL),
  -- 85: Yveltal (milestone)
  (26, 85, NULL, 260011, NULL, NULL, NULL),
  -- 86: Hotel Z
  (26, 86, 437, NULL, 'With both caught, L asks for a battle to see if you are fit to meet Zygarde.', NULL, NULL),
  -- 87: Zygarde (milestone)
  (26, 87, NULL, 260012, NULL, NULL, NULL),
  -- 88: Wild Zone 3
  (26, 88, 497, NULL, 'A side trip through the Wild Zones you have not walked yet. This one is at Rouge Plaza in the Rouge District.', NULL, NULL),
  -- 89: Wild Zone 4
  (26, 89, 498, NULL, 'Built on the Dormez Bien Cemetery in the Rouge District, one of the first Wild Zones that open.', NULL, NULL),
  -- 90: Wild Zone 5
  (26, 90, 499, NULL, 'Most of Bleu Sectors 1 and 2 in the Bleu District.', NULL, NULL),
  -- 91: Wild Zone 7
  (26, 91, 501, NULL, 'Magenta Plaza, between Magenta Sectors 3 and 4.', NULL, NULL),
  -- 92: Wild Zone 9
  (26, 92, 503, NULL, 'Magenta Sector 5 in the Magenta District.', NULL, NULL),
  -- 93: Wild Zone 10
  (26, 93, 485, NULL, 'Bleu Sector 10 in the Bleu District.', NULL, NULL),
  -- 94: Wild Zone 12
  (26, 94, 487, NULL, 'Aymlis Park in the Bleu District. It opens with Main Mission 15.', NULL, NULL),
  -- 95: Wild Zone 13
  (26, 95, 488, NULL, 'A stretch of North Boulevard in the Rouge District. It opens with Main Mission 15.', NULL, NULL),
  -- 96: Wild Zone 14
  (26, 96, 489, NULL, 'The Electrical Substation in the Magenta District. It opens with Main Mission 20.', NULL, NULL),
  -- 97: Wild Zone 15
  (26, 97, 490, NULL, 'A stretch of North Boulevard in the Jaune District. It opens with Main Mission 20.', NULL, NULL),
  -- 98: Wild Zone 16
  (26, 98, 491, NULL, 'Bleu Plaza in the Bleu District. It opens with Mission 25.', NULL, NULL),
  -- 99: Wild Zone 17
  (26, 99, 492, NULL, 'Vert Sector 7 in the Vert District. It opens with Mission 25.', NULL, NULL),
  -- 100: Wild Zone 18
  (26, 100, 493, NULL, 'Parts of Magenta Sector 9 and North Boulevard. It opens with Main Mission 31.', NULL, NULL),
  -- 101: Wild Zone 19
  (26, 101, 494, NULL, 'Parts of Jaune Sector 8. It opens with Mission 31.', NULL, NULL),
  -- 102: North Boulevard
  (26, 102, 802, NULL, 'The street along the north half of Lumiose City, with three gates out of town.', NULL, NULL),
  -- 103: Lumiose Museum
  (26, 103, 441, NULL, 'A white museum on North Boulevard, free to enter, full of art about people and Pokémon. Find its 12 lost Spewpa in a side mission and one of them is yours.', NULL, NULL),
  -- 104: Passage du Palais
  (26, 104, 799, NULL, 'A shopping arcade in Rouge Sector 8, with eight boutiques and a hair salon.', NULL, NULL),
  -- 105: Saison Canal
  (26, 105, 472, NULL, 'The canal that runs under Prism Tower and Centrico Plaza and splits the city in two.', NULL, NULL),
  -- 106: Magenta Sector 2
  (26, 106, 801, NULL, 'Northwest of Centrico Plaza. In Main Mission 37, three Rogue Mega Evolutions are battled here beside Griselle and Grisham.', NULL, NULL);
