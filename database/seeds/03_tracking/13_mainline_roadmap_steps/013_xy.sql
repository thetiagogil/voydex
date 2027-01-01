-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's X / Y walkthrough, all 17 parts (the order the story
-- passes each place and reaches each beat, and what happens there), with its
-- location pages for the places.
-- Scope: Pokémon X / Y Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- X / Y's Story roadmap, step by step, in Red / Blue's pattern: a place the
-- walkthrough passes (location_id) or a milestone (milestone_id), which sits
-- at its own place. Places repeat where the walkthrough comes back. Every
-- X / Y milestone is one step where the walkthrough reaches it. The optional
-- beats all come after the League.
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
  -- 1: Vaniville Town
  (13001, 13, 1, 481, NULL, 'Your new home town in Kalos. Your neighbour, Serena or Calem, and Shauna come to fetch you. Your mom''s Rhyhorn sleeps in the front yard.', NULL, NULL),
  -- 2: Aquacorde Town
  (13002, 13, 2, 413, NULL, 'A riverside town one short path away. Tierno, Trevor, Shauna and your neighbour wait at a café table with a Pokémon for you.', NULL, NULL),
  -- 3: Choose Kalos Starter (milestone)
  (13003, 13, 3, NULL, 130001, NULL, NULL, NULL),
  -- 4: Receive Pokédex (milestone)
  (13004, 13, 4, NULL, 130002, NULL, NULL, NULL),
  -- 5: Vaniville Town
  (13005, 13, 5, 481, NULL, 'Your mom reads the professor''s letter and sends you off with a Town Map and a change of clothes.', NULL, NULL),
  -- 6: Route 2
  (13006, 13, 6, 461, NULL, 'Past Aquacorde Town''s bridge. Your neighbour shows you how to catch a Pokémon and hands out ten Poké Balls each.', NULL, NULL),
  -- 7: Santalune Forest
  (13007, 13, 7, 474, NULL, 'A small wood. Shauna tags along and heals your team whenever you ask.', NULL, NULL),
  -- 8: Route 3
  (13008, 13, 8, 465, NULL, 'Out of the forest and up to Santalune City.', NULL, NULL),
  -- 9: Santalune City
  (13009, 13, 9, 473, NULL, 'A quiet city around a fountain. Viola''s Gym uses Bug types. A skater by the Gym gives you Roller Skates when you beat her. After you win the badge, Viola''s sister Alexa gives you an Exp. Share at the north gate.', NULL, NULL),
  -- 10: Bug Badge (milestone)
  (13010, 13, 10, NULL, 130003, NULL, NULL, NULL),
  -- 11: Route 4
  (13011, 13, 11, 466, NULL, 'A garden road north to Lumiose City. Sina and Dexio, the professor''s helpers, meet you on the way and walk you to the gate.', NULL, NULL),
  -- 12: Lumiose City
  (13012, 13, 12, 798, NULL, 'The heart of Kalos. A blackout has closed its north half. The professor''s lab is on South Boulevard. Battle him there and he gives you a Bulbasaur, Charmander or Squirtle, with its Mega Stone.', NULL, NULL),
  -- 13: South Boulevard
  (13013, 13, 13, 477, NULL, 'Lumiose City''s southern boulevard. Sina and Dexio lead you west along it to Professor Sycamore''s lab.', NULL, NULL),
  -- 14: Choose Kanto Starter (milestone)
  (13014, 13, 14, NULL, 130004, NULL, NULL, NULL),
  -- 15: Lumiose City
  (13015, 13, 15, 798, NULL, 'Downstairs at the lab you meet Lysandre, the man behind the Holo Caster. At Café Soleil he is talking to Diantha, the film star.', NULL, NULL),
  -- 16: Café Soleil
  (13016, 13, 16, 417, NULL, 'The café where Lysandre meets Diantha. After the League, Diantha offers you a Ralts holding a Gardevoirite for any Pokémon.', NULL, NULL),
  -- 17: Route 5
  (13017, 13, 17, 467, NULL, 'A road with a skate park. A Lucario runs up to you, with Korrina, the Shalour Gym Leader, close behind. Tierno battles you here.', NULL, NULL),
  -- 18: Tierno (battle)
  (13018, 13, 18, 467, NULL, NULL, NULL, 13003),
  -- 19: Camphrier Town
  (13019, 13, 19, 418, NULL, 'A town under an old castle. A sleeping Snorlax blocks the bridge on Route 7, and the Poké Flute that wakes it is at Parfum Palace.', NULL, NULL),
  -- 20: Berry fields
  (13020, 13, 20, 415, NULL, 'A side trip southwest of Camphrier Town. A man and his daughter ask you to help with their orchard and hand you Berries and a Sprinklotad. It is the only place you can plant Berries.', NULL, NULL),
  -- 21: Route 6
  (13021, 13, 21, 468, NULL, 'A tree-lined avenue to Parfum Palace. It branches off Route 7 just past Camphrier Town, before the sleeping Snorlax.', NULL, NULL),
  -- 22: Parfum Palace
  (13022, 13, 22, 443, NULL, 'The entry fee is 1,000 Pokédollars. Help Shauna catch the owner''s Furfrou in the garden maze and he lends you the Poké Flute. HM01 Cut is in the garden.', NULL, NULL),
  -- 23: Route 7
  (13023, 13, 23, 469, NULL, 'Play the Poké Flute and the Snorlax attacks. Catch it, beat it or run. The Day Care and the Battle Chateau are on this road. Past them, Tierno and Trevor take on you and your neighbour in a Multi Battle.', NULL, NULL),
  -- 24: Tierno & Trevor (battle)
  (13024, 13, 24, 469, NULL, NULL, NULL, 13004),
  -- 25: Connecting Cave
  (13025, 13, 25, 419, NULL, 'A short dark cave to Route 8.', NULL, NULL),
  -- 26: Route 8
  (13026, 13, 26, 470, NULL, 'The cliff road down to Ambrette Town.', NULL, NULL),
  -- 27: Ambrette Town
  (13027, 13, 27, 412, NULL, 'A seaside town with an aquarium and the Fossil Lab, whose researchers send you to their assistant in Glittering Cave. A Fisherman in the aquarium gives you an Old Rod.', NULL, NULL),
  -- 28: Route 9
  (13028, 13, 28, 471, NULL, 'Too rocky to walk. Ride a Rhyhorn across to Glittering Cave.', NULL, NULL),
  -- 29: Choose Fossil (milestone)
  (13029, 13, 29, NULL, 130005, NULL, NULL, NULL),
  -- 30: Route 8
  (13030, 13, 30, 470, NULL, 'Back through Ambrette Town, where the Fossil Lab brings your fossil back to life. Then along the beach to Cyllage City. You are given a Dowsing Machine on the way.', NULL, NULL),
  -- 31: Cyllage City
  (13031, 13, 31, 422, NULL, 'A cycling town on the cliffs. The bike shop gives you a Bicycle for answering a question. Grant, the Gym Leader, hands you HM04 Strength outside, and his Gym uses Rock types.', NULL, NULL),
  -- 32: Cliff Badge (milestone)
  (13032, 13, 32, NULL, 130006, NULL, NULL, NULL),
  -- 33: Route 10
  (13033, 13, 33, 451, NULL, 'A road of standing stones. Team Flare Grunts are poking around them.', NULL, NULL),
  -- 34: Geosenge Town
  (13034, 13, 34, 432, NULL, 'A town of old stones. A Team Flare Grunt slips away among them. Korrina battles you with her two Lucario as you leave for Route 11.', NULL, NULL),
  -- 35: Korrina (battle)
  (13035, 13, 35, 432, NULL, NULL, NULL, 13006),
  -- 36: Route 11
  (13036, 13, 36, 452, NULL, 'A short road to Reflection Cave.', NULL, NULL),
  -- 37: Reflection Cave
  (13037, 13, 37, 449, NULL, 'A cave of mirror walls, where trainers spot you in the reflections.', NULL, NULL),
  -- 38: Shalour City
  (13038, 13, 38, 475, NULL, 'A port under the Tower of Mastery. Korrina''s Gym uses Fighting types. After you win, she waits at the top of the tower, and your neighbour gives you HM03 Surf by the east gate. After the battle up there, one of her Lucario joins you, holding a Lucarionite.', NULL, NULL),
  -- 39: Tower of Mastery
  (13039, 13, 39, 480, NULL, 'The Mega Evolution guru has one Mega Ring for you and your neighbour, so the two of you battle for it. Korrina then says you must win her badge first.', NULL, NULL),
  -- 40: Serena / Calem (battle)
  (13040, 13, 40, 480, NULL, NULL, NULL, 13007),
  -- 41: Rumble Badge (milestone)
  (13041, 13, 41, NULL, 130007, NULL, NULL, NULL),
  -- 42: Route 12
  (13042, 13, 42, 453, NULL, 'A ranch road. A man gives you a Lapras to ride across the bay.', NULL, NULL),
  -- 43: Azure Bay
  (13043, 13, 43, 414, NULL, 'The sea north of Route 12, with the Sea Spirit''s Den on a far island.', NULL, NULL),
  -- 44: Coumarine City
  (13044, 13, 44, 420, NULL, 'A city in two halves joined by a monorail. A Fisherman on the pier gives you a Good Rod. Your neighbour battles you in front of the Gym, and Professor Sycamore gives you HM02 Fly. Ramos''s Gym uses Grass types.', NULL, NULL),
  -- 45: Serena / Calem (battle)
  (13045, 13, 45, 420, NULL, NULL, NULL, 13009),
  -- 46: Plant Badge (milestone)
  (13046, 13, 46, NULL, 130008, NULL, NULL, NULL),
  -- 47: Route 13
  (13047, 13, 47, 454, NULL, 'A windswept wasteland where Pokémon burrow under the sand. A Team Flare Grunt by the Power Plant drops the Power Plant Pass.', NULL, NULL),
  -- 48: Kalos Power Plant (milestone)
  (13048, 13, 48, NULL, 130027, NULL, NULL, NULL),
  -- 49: Lumiose City
  (13049, 13, 49, 798, NULL, 'The power is back and the whole city is open. Clemont''s Gym is in Prism Tower and uses Electric types. After you win, Professor Sycamore asks you to Lysandre Café, where Lysandre gives you a King''s Rock.', NULL, NULL),
  -- 50: Voltage Badge (milestone)
  (13050, 13, 50, NULL, 130009, NULL, NULL, NULL),
  -- 51: Route 14
  (13051, 13, 51, 455, NULL, 'A swampy road north of Lumiose City. Your neighbour battles you at the playground. The Scary House is on the way.', NULL, NULL),
  -- 52: Serena / Calem (battle)
  (13052, 13, 52, 455, NULL, NULL, NULL, 13013),
  -- 53: Laverre City
  (13053, 13, 53, 439, NULL, 'A town around a great old tree. Valerie''s Gym uses Fairy types. After you win, Shauna and Trevor take you to see the Poké Ball Factory.', NULL, NULL),
  -- 54: Fairy Badge (milestone)
  (13054, 13, 54, NULL, 130010, NULL, NULL, NULL),
  -- 55: Poké Ball Factory (milestone)
  (13055, 13, 55, NULL, 130028, NULL, NULL, NULL),
  -- 56: Route 15
  (13056, 13, 56, 456, NULL, 'An autumn road. The Lost Hotel stands off it.', NULL, NULL),
  -- 57: Lost Hotel
  (13057, 13, 57, 440, NULL, 'A side trip into a ruined hotel off Route 15, overrun by young drifters. Only its north half can be reached from this road.', NULL, NULL),
  -- 58: Dendemille Town
  (13058, 13, 58, 907, NULL, 'A snowy farm town. Professor Sycamore tells you about Xerneas and Yveltal, and Trevor has heard of trouble in Frost Cavern.', NULL, NULL),
  -- 59: Route 16
  (13059, 13, 59, 457, NULL, 'A side trip south of Dendemille Town toward Lumiose City, a well-known fishing spot. The Lost Hotel''s south ruins stand in the northeast.', NULL, NULL),
  -- 60: Frost Cavern (milestone)
  (13060, 13, 60, NULL, 130029, NULL, NULL, NULL),
  -- 61: Route 17
  (13061, 13, 61, 458, NULL, 'Snow too deep to walk. Ride a Mamoswine across to Anistar City.', NULL, NULL),
  -- 62: Anistar City
  (13062, 13, 62, 908, NULL, 'A city by a great crystal sundial. Your neighbour battles you in front of the Gym. Olympia''s Gym uses Psychic types. After you win, Lysandre tells all of Kalos on the Holo Caster what Team Flare is about to do.', NULL, NULL),
  -- 63: Serena / Calem (battle)
  (13063, 13, 63, 908, NULL, NULL, NULL, 13017),
  -- 64: Psychic Badge (milestone)
  (13064, 13, 64, NULL, 130011, NULL, NULL, NULL),
  -- 65: Lumiose City
  (13065, 13, 65, 798, NULL, 'Fly back to Lumiose City. Lysandre Café is north of the centre. Beat the two Team Flare Grunts inside and they give away the hidden door behind the cabinet.', NULL, NULL),
  -- 66: Lysandre Labs (milestone)
  (13066, 13, 66, NULL, 130021, NULL, NULL, NULL),
  -- 67: Geosenge Town
  (13067, 13, 67, 432, NULL, 'Fly to Geosenge Town. The ultimate weapon has risen out of the town like a great flower. The way into Team Flare''s hideout is among the stones.', NULL, NULL),
  -- 68: Team Flare Secret HQ (milestone)
  (13068, 13, 68, NULL, 130022, NULL, NULL, NULL),
  -- 69: Route 18
  (13069, 13, 69, 459, NULL, 'Fly to Anistar City. A valley road runs east of it. Terminus Cave opens off it.', NULL, NULL),
  -- 70: Couriway Town
  (13070, 13, 70, 421, NULL, 'A town under waterfalls. Professor Sycamore says sorry for not seeing through Lysandre, and asks you for a friendly battle.', NULL, NULL),
  -- 71: Route 19
  (13071, 13, 71, 460, NULL, 'A long bridge over a marsh. Shauna, Tierno and Trevor battle you one after another.', NULL, NULL),
  -- 72: Shauna (battle)
  (13072, 13, 72, 460, NULL, NULL, NULL, 13029),
  -- 73: Tierno (battle)
  (13073, 13, 73, 460, NULL, NULL, NULL, 13030),
  -- 74: Trevor (battle)
  (13074, 13, 74, 460, NULL, NULL, NULL, 13031),
  -- 75: Snowbelle City
  (13075, 13, 75, 476, NULL, 'A frozen city. Wulfric has left his Gym, which uses Ice types, for Pokémon Village.', NULL, NULL),
  -- 76: Route 20
  (13076, 13, 76, 462, NULL, 'The Winding Woods, where a wrong turn leads you back to where you started.', NULL, NULL),
  -- 77: Pokémon Village
  (13077, 13, 77, 446, NULL, 'A hidden glade for Pokémon that fled from people. Wulfric is here, and goes back to his Gym when you talk to him.', NULL, NULL),
  -- 78: Iceberg Badge (milestone)
  (13078, 13, 78, NULL, 130012, NULL, NULL, NULL),
  -- 79: Route 21
  (13079, 13, 79, 463, NULL, 'A road east of Snowbelle City to the League gate.', NULL, NULL),
  -- 80: Victory Road
  (13080, 13, 80, 482, NULL, 'A cave and castle ruins. Your neighbour battles you for the last time partway through.', NULL, NULL),
  -- 81: Serena / Calem (battle)
  (13081, 13, 81, 482, NULL, NULL, NULL, 13033),
  -- 82: Pokémon League
  (13082, 13, 82, 913, NULL, 'A castle with a Pokémon Center inside. The Elite Four''s rooms can be taken in any order. Once you go in, there''s no way out until you win or lose.', NULL, NULL),
  -- 83: Pokémon League (milestone)
  (13083, 13, 83, NULL, 130017, NULL, NULL, NULL),
  -- 84: Kiloude City (milestone)
  (13084, 13, 84, NULL, 130026, NULL, NULL, NULL),
  -- 85: Friend Safari
  (13085, 13, 85, 430, NULL, 'Take the train from Lumiose City to Kiloude City. The Friend Safari is in its northeast. Register a friend''s 3DS Friend Code to enter their safari, with up to three Pokémon of one type.', NULL, NULL),
  -- 86: Looker Bureau (milestone)
  (13086, 13, 86, NULL, 130020, NULL, NULL, NULL),
  -- 87: Zygarde (milestone)
  (13087, 13, 87, NULL, 130023, NULL, NULL, NULL),
  -- 88: Mewtwo (milestone)
  (13088, 13, 88, NULL, 130024, NULL, NULL, NULL),
  -- 89: Roaming Legendary Bird (milestone)
  (13089, 13, 89, NULL, 130025, NULL, NULL, NULL),
  -- 90: Route 22
  (13090, 13, 90, 464, NULL, 'Fly to Santalune City. Détourner Way, the road out of town, can be fully explored now that you have Surf and Waterfall.', NULL, NULL);
