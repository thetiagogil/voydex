-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Legends: Arceus walkthrough (parts 1 to 13) and its
-- mission and location pages for the rest.
-- Scope: Pokémon Legends: Arceus Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Legends: Arceus's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the missions pass (location_id) or a milestone (milestone_id). Hisui's
-- big areas are not places of their own, so a step names the part of the area
-- the story goes through.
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
  -- 1: Prelude Beach
  (22001, 22, 1, 944, NULL, 'You fall out of a rift in the sky onto this beach. Professor Laventon is chasing three Pokémon that got away, and you catch them for him.', NULL, NULL),
  -- 2: Jubilife Village
  (22002, 22, 2, 704, NULL, 'Hisui''s one town, home of the Galaxy Expedition Team. Captain Cyllene of the Survey Corps sets you an entry trial, and Professor Laventon lets you take one of his three Pokémon along.', NULL, NULL),
  -- 3: Choose Starter (milestone)
  (22003, 22, 3, NULL, 220001, NULL, NULL, NULL),
  -- 4: Aspiration Hill
  (22004, 22, 4, 663, NULL, 'Your first steps into the Obsidian Fieldlands, with Akari or Rei. The trial is to catch a Bidoof, a Starly and a Shinx.', NULL, NULL),
  -- 5: Galaxy Hall
  (22005, 22, 5, 688, NULL, 'The Galaxy Team''s headquarters. Cyllene makes you a member of the Survey Corps, and Commander Kamado tests you himself on the top floor.', NULL, NULL),
  -- 6: Receive Pokédex (milestone)
  (22006, 22, 6, NULL, 220002, NULL, NULL, NULL),
  -- 7: Horseshoe Plains
  (22007, 22, 7, 699, NULL, 'West of Aspiration Hill. Fill in research tasks around here until Cyllene makes you a First Star.', NULL, NULL),
  -- 8: Jubilife Village
  (22008, 22, 8, 704, NULL, 'With your first star, Akari or Rei battles you on the training grounds, and Zisu of the Security Corps teaches you about move styles. Mai, a warden of the Diamond Clan, has asked for help.', NULL, NULL),
  -- 9: Akari / Rei (battle)
  (22009, 22, 9, 704, NULL, NULL, NULL, 22002),
  -- 10: Deertrack Path
  (22010, 22, 10, 681, NULL, 'A path lined with torches, past the bridge. Mai battles you here to see how you handle Pokémon.', NULL, NULL),
  -- 11: Mai (battle)
  (22011, 22, 11, 681, NULL, NULL, NULL, 22003),
  -- 12: Deertrack Heights
  (22012, 22, 12, 680, NULL, 'Mai is at the top of the stairs. An alpha Pokémon has been causing trouble here, and she asks you to deal with it.', NULL, NULL),
  -- 13: Jubilife Village
  (22013, 22, 13, 704, NULL, 'Kleavor, a noble Pokémon, has gone into a frenzy and hurt members of the Survey Corps. Commander Kamado sends you to look into it.', NULL, NULL),
  -- 14: Nature's Pantry
  (22014, 22, 14, 707, NULL, 'South of the Heights Camp, on the way to The Heartwood.', NULL, NULL),
  -- 15: Tidewater Dam
  (22015, 22, 15, 727, NULL, 'Past Nature''s Pantry, on the way east into The Heartwood.', NULL, NULL),
  -- 16: The Heartwood
  (22016, 22, 16, 726, NULL, 'Deep woods around Grandtree Arena. Lian, Kleavor''s warden, turns you away until you beat him. Gather Kleavor''s favourite food for balms, and Mai calls Wyrdeer for you to ride.', NULL, NULL),
  -- 17: Lord Kleavor (milestone)
  (22017, 22, 17, NULL, 220003, NULL, NULL, NULL),
  -- 18: Windswept Run
  (22018, 22, 18, 735, NULL, 'A side trip to the east shore of the Fieldlands'' middle, between Deertrack Path, Deertrack Heights and Nature''s Pantry.', NULL, NULL),
  -- 19: Worn Bridge
  (22019, 22, 19, 736, NULL, 'Stone overpasses off the northeast tip of Deertrack Heights, up toward Horseshoe Plains and Grueling Grove.', NULL, NULL),
  -- 20: Grueling Grove
  (22020, 22, 20, 694, NULL, 'Land by a river in the northeast of the Fieldlands, east of Horseshoe Plains.', NULL, NULL),
  -- 21: Obsidian Falls
  (22021, 22, 21, 708, NULL, 'A waterfall south of Grueling Grove. Its upper part reaches The Heartwood.', NULL, NULL),
  -- 22: Oreburrow Tunnel
  (22022, 22, 22, 709, NULL, 'A tunnel through the mountain of the falls, from The Heartwood to Grueling Grove. In time it becomes part of Oreburgh Mine.', NULL, NULL),
  -- 23: Floaro Gardens
  (22023, 22, 23, 687, NULL, 'Flower fields in the northwest of the Fieldlands, north of Aspiration Hill.', NULL, NULL),
  -- 24: Sandgem Flats
  (22024, 22, 24, 715, NULL, 'Flats in the southwest of the Fieldlands, south of Aspiration Hill and Lake Verity.', NULL, NULL),
  -- 25: Ramanas Island
  (22025, 22, 25, 712, NULL, 'An island across the river from Sandgem Flats, reached by water.', NULL, NULL),
  -- 26: Jubilife Village
  (22026, 22, 26, 704, NULL, 'A girl called Vessa asks you to find the wisps of a Pokémon that was sealed away. Arezu of the Diamond Clan asks for help with Ursaluna, and Akari or Rei battles you at the front gate before you go.', NULL, NULL),
  -- 27: Akari / Rei (battle)
  (22027, 22, 27, 704, NULL, NULL, NULL, 22007),
  -- 28: Golden Lowlands
  (22028, 22, 28, 692, NULL, 'The way into the Crimson Mirelands, a land of bogs. The Miss Fortune sisters, three bandits, have a camp by the river here. Coin battles you for the Wall Fragment they took from the ruins.', NULL, NULL),
  -- 29: Coin (battle)
  (22029, 22, 29, 692, NULL, NULL, NULL, 22008),
  -- 30: Solaceon Ruins
  (22030, 22, 30, 323, NULL, 'Old ruins in the north. Calaba, Ursaluna''s warden, wants the stolen Wall Fragment back before she will help. Bring it, and Volo, who is studying the carvings, asks for a battle.', NULL, NULL),
  -- 31: Volo (battle)
  (22031, 22, 31, 323, NULL, NULL, NULL, 22009),
  -- 32: Sludge Mound
  (22032, 22, 32, 721, NULL, 'Calaba calls Ursaluna here. Beat it and she cures it, then lets you ride it to sniff out buried things.', NULL, NULL),
  -- 33: Jubilife Village
  (22033, 22, 33, 704, NULL, 'Lilligant has gone into a frenzy, and Arezu has gone off alone to help her. Follow her scent across the Mirelands on Ursaluna.', NULL, NULL),
  -- 34: Lady Lilligant (milestone)
  (22034, 22, 34, NULL, 220004, NULL, NULL, NULL),
  -- 35: Gapejaw Bog
  (22035, 22, 35, 689, NULL, 'A side trip into the bog between the Golden Lowlands and Sludge Mound.', NULL, NULL),
  -- 36: Holm of Trials
  (22036, 22, 36, 698, NULL, 'Across the river south of Gapejaw Bog, on a large island by the east shore.', NULL, NULL),
  -- 37: Ursa's Ring
  (22037, 22, 37, 730, NULL, 'Rugged plateaus south of Sludge Mound.', NULL, NULL),
  -- 38: Scarlet Bog
  (22038, 22, 38, 716, NULL, 'A bog east of Gapejaw Bog.', NULL, NULL),
  -- 39: Bolderoll Slope
  (22039, 22, 39, 668, NULL, 'A slope from the high north of the Mirelands down into the Scarlet Bog.', NULL, NULL),
  -- 40: Diamond Settlement
  (22040, 22, 40, 683, NULL, 'The Diamond Clan''s camp, in a forest in the north of the Mirelands. Adaman lives here.', NULL, NULL),
  -- 41: Diamond Heath
  (22041, 22, 41, 682, NULL, 'Higher ground on the edge of the Diamond Settlement.', NULL, NULL),
  -- 42: Cloudpool Ridge
  (22042, 22, 42, 675, NULL, 'A forested climb from Diamond Heath up toward Brava Arena.', NULL, NULL),
  -- 43: Droning Meadow
  (22043, 22, 43, 684, NULL, 'Uneven ground dotted with plateaus in the east of the Mirelands.', NULL, NULL),
  -- 44: Cottonsedge Prairie
  (22044, 22, 44, 676, NULL, 'A small hidden valley north of the Droning Meadow, below Lake Valor.', NULL, NULL),
  -- 45: Veilstone Cape
  (22045, 22, 45, 731, NULL, 'In the Cobalt Coastlands, ride to the far point of the cape. Palina, the warden, is there with two Growlithe and asks which one is the old lord''s child.', NULL, NULL),
  -- 46: Aipom Hill
  (22046, 22, 46, 660, NULL, 'Iscan lives here. He will lend you Basculegion to cross the sea once you bring what its favourite food needs from Deadwood Haunt.', NULL, NULL),
  -- 47: Deadwood Haunt
  (22047, 22, 47, 679, NULL, 'A shore of wrecked ships. Catch the Pokémon Iscan needs here.', NULL, NULL),
  -- 48: Firespit Island
  (22048, 22, 48, 686, NULL, 'A volcano island across the sea. The Miss Fortune sisters have carried off one of Palina''s Growlithe to the arena at the top.', NULL, NULL),
  -- 49: Lord Arcanine (milestone)
  (22049, 22, 49, NULL, 220005, NULL, NULL, NULL),
  -- 50: Crossing Slope
  (22050, 22, 50, 678, NULL, 'A side trip to the hills by the Beachside Camp, at the west edge of the Coastlands.', NULL, NULL),
  -- 51: Ginkgo Landing
  (22051, 22, 51, 690, NULL, 'East of Crossing Slope, on the west shore of Tranquility Cove.', NULL, NULL),
  -- 52: Windbreak Stand
  (22052, 22, 52, 734, NULL, 'High ground north of Crossing Slope, reached on a Ride Pokémon. It leads east to Veilstone Cape.', NULL, NULL),
  -- 53: Castaway Shore
  (22053, 22, 53, 670, NULL, 'A rugged shore at the north end of Tranquility Cove, south of Veilstone Cape.', NULL, NULL),
  -- 54: Tranquility Cove
  (22054, 22, 54, 729, NULL, 'The great bay in the heart of the Coastlands, crossed by water.', NULL, NULL),
  -- 55: Bathers' Lagoon
  (22055, 22, 55, 666, NULL, 'Flat land on the south shore of Tranquility Cove, east of Aipom Hill.', NULL, NULL),
  -- 56: Hideaway Bay
  (22056, 22, 56, 697, NULL, 'A hidden shore at the far south of the Coastlands, below Bathers'' Lagoon.', NULL, NULL),
  -- 57: Tombolo Walk
  (22057, 22, 57, 728, NULL, 'Three islands off the shore southeast of Sand''s Reach.', NULL, NULL),
  -- 58: Lunker's Lair
  (22058, 22, 58, 706, NULL, 'Open water below the eastern tip of Veilstone Cape, north of Tranquility Cove. One large island sits out in it.', NULL, NULL),
  -- 59: Seagrass Haven
  (22059, 22, 59, 717, NULL, 'Islands in the northern waters, between Veilstone Cape and Firespit Island.', NULL, NULL),
  -- 60: Islespy Shore
  (22060, 22, 60, 703, NULL, 'The crescent-shaped northern shore of the Coastlands, east of the Spring Path.', NULL, NULL),
  -- 61: Jubilife Village
  (22061, 22, 61, 704, NULL, 'Before you leave for the Coronet Highlands, Adaman tests you in the village.', NULL, NULL),
  -- 62: Adaman (battle)
  (22062, 22, 62, 704, NULL, NULL, NULL, 22016),
  -- 63: Wayward Cave
  (22063, 22, 63, 340, NULL, 'Ingo, a warden who has lost his memory, leads you through the dark cave. Stay close to him.', NULL, NULL),
  -- 64: Ancient Quarry
  (22064, 22, 64, 661, NULL, 'The stones of the Temple of Sinnoh were cut here. Volo catches up with you and Ingo.', NULL, NULL),
  -- 65: Clamberclaw Cliffs
  (22065, 22, 65, 673, NULL, 'Cliffs too steep to walk. Ingo battles you before he lends you Sneasler to climb them.', NULL, NULL),
  -- 66: Ingo (battle)
  (22066, 22, 66, 673, NULL, NULL, NULL, 22017),
  -- 67: Lord Electrode (milestone)
  (22067, 22, 67, NULL, 220006, NULL, NULL, NULL),
  -- 68: Sonorous Path
  (22068, 22, 68, 723, NULL, 'A side trip east from the Ancient Quarry toward Lonely Spring.', NULL, NULL),
  -- 69: Lonely Spring
  (22069, 22, 69, 705, NULL, 'East of Sonorous Path, south of Clamberclaw Cliffs.', NULL, NULL),
  -- 70: Heavenward Lookout
  (22070, 22, 70, 696, NULL, 'At the foot of Mount Coronet, south of Lonely Spring. The Highlands Camp and the lower way into Wayward Cave are here.', NULL, NULL),
  -- 71: Wayward Wood
  (22071, 22, 71, 732, NULL, 'A forest across the river west of Heavenward Lookout, over Wayward Cave.', NULL, NULL),
  -- 72: Fabled Spring
  (22072, 22, 72, 685, NULL, 'A spring west of Wayward Wood, south of Bolderoll Ravine.', NULL, NULL),
  -- 73: Bolderoll Ravine
  (22073, 22, 73, 667, NULL, 'Ravines cut into the mountain north of Fabled Spring.', NULL, NULL),
  -- 74: Celestica Trail
  (22074, 22, 74, 672, NULL, 'A long passage from Clamberclaw Cliffs west to Bolderoll Ravine.', NULL, NULL),
  -- 75: Celestica Ruins
  (22075, 22, 75, 671, NULL, 'Old ruins across flat land at the top of the Highlands, north of Clamberclaw Cliffs.', NULL, NULL),
  -- 76: Sacred Plaza
  (22076, 22, 76, 713, NULL, 'West of the Celestica Ruins, beside Moonview Arena.', NULL, NULL),
  -- 77: Stonetooth Rows
  (22077, 22, 77, 725, NULL, 'Stone terraces climbing up to the Sacred Plaza.', NULL, NULL),
  -- 78: Jubilife Village
  (22078, 22, 78, 704, NULL, 'Akari or Rei battles you at the front gate before you leave for the Alabaster Icelands. Professor Laventon wonders if Avalugg should be quelled at all, since it has hurt no one.', NULL, NULL),
  -- 79: Akari / Rei (battle)
  (22079, 22, 79, 704, NULL, NULL, NULL, 22020),
  -- 80: Whiteout Valley
  (22080, 22, 80, 733, NULL, 'The way into the Alabaster Icelands. Adaman and Irida go ahead to meet Avalugg''s warden. Keaka gives you an Alolan Vulpix if you find all five of his in the snow.', NULL, NULL),
  -- 81: Avalugg's Legacy
  (22081, 22, 81, 665, NULL, 'Gaeric, Avalugg''s warden and Irida''s teacher, is not sure the lord needs quelling. He battles you to see what you are made of.', NULL, NULL),
  -- 82: Gaeric (battle)
  (22082, 22, 82, 665, NULL, NULL, NULL, 22021),
  -- 83: Snowpoint Temple
  (22083, 22, 83, 322, NULL, 'A temple of statues, with a door that opens when you press its three symbols in the right order. Sabi, Braviary''s warden, waits on the roof.', NULL, NULL),
  -- 84: Sabi (battle)
  (22084, 22, 84, 322, NULL, NULL, NULL, 22022),
  -- 85: Lord Avalugg (milestone)
  (22085, 22, 85, NULL, 220007, NULL, NULL, NULL),
  -- 86: Crevasse Passage
  (22086, 22, 86, 677, NULL, 'A side trip into a short cave from Whiteout Valley north to Bonechill Wastes.', NULL, NULL),
  -- 87: Bonechill Wastes
  (22087, 22, 87, 669, NULL, 'A vast plain of ice south of Avalugg''s Legacy.', NULL, NULL),
  -- 88: Icepeak Cavern
  (22088, 22, 88, 702, NULL, 'Caves under the middle of the Icelands, with several ways in. The Ice Rock is in the part under Bonechill Wastes.', NULL, NULL),
  -- 89: Pearl Settlement
  (22089, 22, 89, 710, NULL, 'The Pearl Clan''s camp in the northeast of the Icelands. Irida lives here.', NULL, NULL),
  -- 90: Heart's Crag
  (22090, 22, 90, 695, NULL, 'A forested spot across a wide river, southeast of the Pearl Settlement, reached on a Ride Pokémon.', NULL, NULL),
  -- 91: Snowfall Hot Spring
  (22091, 22, 91, 722, NULL, 'A hot spring in a valley north of Icepeak Arena.', NULL, NULL),
  -- 92: Glacier Terrace
  (22092, 22, 92, 691, NULL, 'North of Snowfall Hot Spring, west of Lake Acuity.', NULL, NULL),
  -- 93: Secret Hollow
  (22093, 22, 93, 719, NULL, 'A cave east of Glacier Terrace, behind a rock wall a Ride Pokémon can break.', NULL, NULL),
  -- 94: Arena's Approach
  (22094, 22, 94, 662, NULL, 'A wooded path south of Icepeak Arena.', NULL, NULL),
  -- 95: Ice Column Chamber
  (22095, 22, 95, 700, NULL, 'A cave at the northeast end of Avalanche Slopes.', NULL, NULL),
  -- 96: Avalanche Slopes
  (22096, 22, 96, 664, NULL, 'Snowy slopes south of Arena''s Approach, rising toward Mount Coronet.', NULL, NULL),
  -- 97: Icebound Falls
  (22097, 22, 97, 701, NULL, 'A valley of steep cliffs southeast of Avalanche Slopes.', NULL, NULL),
  -- 98: Jubilife Village
  (22098, 22, 98, 704, NULL, 'The sky tears open over Mount Coronet. Commander Kamado blames you and banishes you. Volo takes you to Cogita.', NULL, NULL),
  -- 99: Choose Clan Leader (milestone)
  (22099, 22, 99, NULL, 220008, NULL, NULL, NULL),
  -- 100: Lake Verity
  (22100, 22, 100, 274, NULL, 'One of the three lakes. Mesprit sets you a trial in its cavern before it gives its part of the Red Chain.', NULL, NULL),
  -- 101: Lake Valor
  (22101, 22, 101, 273, NULL, 'Azelf''s lake, in the Crimson Mirelands. Its cavern holds the second trial.', NULL, NULL),
  -- 102: Lake Acuity
  (22102, 22, 102, 272, NULL, 'Uxie''s lake, in the Alabaster Icelands. Its cavern holds the last trial.', NULL, NULL),
  -- 103: Shrouded Ruins
  (22103, 22, 103, 720, NULL, 'Volo takes you straight here from Lake Acuity. The three lake guardians meet you with Cogita, and forge the Red Chain.', NULL, NULL),
  -- 104: Jubilife Village
  (22104, 22, 104, 704, NULL, 'Your clan leader speaks for you at the front gate. Commander Kamado has already left for Mount Coronet.', NULL, NULL),
  -- 105: Cloudcap Pass
  (22105, 22, 105, 674, NULL, 'The climb from the Summit Camp, by Moonview Arena, to the Stone Portal.', NULL, NULL),
  -- 106: Stone Portal
  (22106, 22, 106, 949, NULL, 'The gate to the Temple of Sinnoh, high on Mount Coronet. Beni of the Galaxy Team bars the way.', NULL, NULL),
  -- 107: Beni (battle)
  (22107, 22, 107, 949, NULL, NULL, NULL, 22024),
  -- 108: Commander Kamado (milestone)
  (22108, 22, 108, NULL, 220009, NULL, NULL, NULL),
  -- 109: Primeval Grotto
  (22109, 22, 109, 711, NULL, 'The second Pokémon breaks the Red Chain. Lian, Kleavor''s warden, helps you dig Origin Ore out of the wall here for a ball that can hold it. The Miss Fortune sisters turn up to take the ore and are driven off.', NULL, NULL),
  -- 110: Origin Dialga or Origin Palkia (milestone)
  (22110, 22, 110, NULL, 220010, NULL, NULL, NULL),
  -- 111: Ancient Retreat
  (22111, 22, 111, 950, NULL, 'After the credits, Volo and Cogita set you looking for the plates that are still missing.', NULL, NULL),
  -- 112: Uxie (milestone)
  (22112, 22, 112, NULL, 220020, NULL, NULL, NULL),
  -- 113: Mesprit (milestone)
  (22113, 22, 113, NULL, 220021, NULL, NULL, NULL),
  -- 114: Azelf (milestone)
  (22114, 22, 114, NULL, 220022, NULL, NULL, NULL),
  -- 115: Heatran (milestone)
  (22115, 22, 115, NULL, 220014, NULL, NULL, NULL),
  -- 116: Cresselia (milestone)
  (22116, 22, 116, NULL, 220015, NULL, NULL, NULL),
  -- 117: Regigigas (milestone)
  (22117, 22, 117, NULL, 220016, NULL, NULL, NULL),
  -- 118: Stone Portal
  (22118, 22, 118, 949, NULL, 'With every plate but one, Volo asks you to meet him at the Temple of Sinnoh.', NULL, NULL),
  -- 119: Volo (milestone)
  (22119, 22, 119, NULL, 220011, NULL, NULL, NULL),
  -- 120: Arceus (milestone)
  (22120, 22, 120, NULL, 220012, NULL, NULL, NULL),
  -- 121: Sand's Reach
  (22121, 22, 121, 714, NULL, 'Two stone pillars stand in the sea off this beach.', NULL, NULL),
  -- 122: Manaphy (milestone)
  (22122, 22, 122, NULL, 220017, NULL, NULL, NULL),
  -- 123: Spring Path
  (22123, 22, 123, 724, NULL, 'A path in the Cobalt Coastlands. Turnback Cave opens off it.', NULL, NULL),
  -- 124: Giratina (milestone)
  (22124, 22, 124, NULL, 220018, NULL, NULL, NULL),
  -- 125: Tornadus (milestone)
  (22125, 22, 125, NULL, 220023, NULL, NULL, NULL),
  -- 126: Thundurus (milestone)
  (22126, 22, 126, NULL, 220024, NULL, NULL, NULL),
  -- 127: Landorus (milestone)
  (22127, 22, 127, NULL, 220025, NULL, NULL, NULL),
  -- 128: Enamorus (milestone)
  (22128, 22, 128, NULL, 220026, NULL, NULL, NULL);
