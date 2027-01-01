-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's The Teal Mask story page, with the places its
-- walkthrough index lists for Kitakami.
-- Scope: Pokémon The Teal Mask Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- The Teal Mask's Story roadmap, step by step, in Red / Blue's pattern: a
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
  -- 1: Kitakami Road
  (24001, 24, 1, 761, NULL, 'The bus from Paldea drops your school trip on the road into Kitakami, a land of rice fields under Oni Mountain.', NULL, NULL),
  -- 2: Mossui Town
  (24002, 24, 2, 765, NULL, 'Kitakami''s one town. Carmine, a local girl, battles you at the gate, and her brother Kieran after her. At the community center, the caretaker pairs you with Kieran to find three signboards.', NULL, NULL),
  -- 3: Arrive in Kitakami (milestone)
  (24003, 24, 3, NULL, 240001, NULL, NULL, NULL),
  -- 4: Apple Hills
  (24004, 24, 4, 738, NULL, 'Orchards on the way to the first signboard.', NULL, NULL),
  -- 5: Loyalty Plaza
  (24005, 24, 5, 973, NULL, 'The first signboard stands by the monument to the Loyal Three, who are said to have died fighting an ogre.', NULL, NULL),
  -- 6: Reveler's Road
  (24006, 24, 6, 777, NULL, 'A road out of town through the rice fields. Later on, Jacq waits here with an Egg that hatches into a Turtwig, a Chimchar or a Piplup.', NULL, NULL),
  -- 7: Oni Mountain
  (24007, 24, 7, 771, NULL, 'Kieran likes the ogre better than the Loyal Three. He takes you up to its home, the Dreaded Den, and battles you outside it.', NULL, NULL),
  -- 8: Kieran (battle)
  (24008, 24, 8, 771, NULL, NULL, NULL, 24003),
  -- 9: Oni's Maw
  (24009, 24, 9, 772, NULL, 'A small cave on Oni Mountain.', NULL, NULL),
  -- 10: Mossui Town
  (24010, 24, 10, 765, NULL, 'Back in town, Carmine battles you again. The Festival of Masks starts at Kitakami Hall that evening.', NULL, NULL),
  -- 11: Carmine (battle)
  (24011, 24, 11, 765, NULL, NULL, NULL, 24004),
  -- 12: Festival of Masks (milestone)
  (24012, 24, 12, NULL, 240002, NULL, NULL, NULL),
  -- 13: Mossui Town
  (24013, 24, 13, 765, NULL, 'The next day, Carmine''s grandfather tells the true story. The Loyal Three were thieves, and the ogre only fought back. He takes the chipped mask to mend it. Kieran listens at the door.', NULL, NULL),
  -- 14: Kitakami Wilds
  (24014, 24, 14, 762, NULL, 'Wild country on the way to the last signboard, in the Paradise Barrens.', NULL, NULL),
  -- 15: Three Signboards (milestone)
  (24015, 24, 15, NULL, 240003, NULL, NULL, NULL),
  -- 16: Infernal Pass
  (24016, 24, 16, 758, NULL, 'The ashy trail up Oni Mountain to the Crystal Pool, one of the Six Wonders of Kitakami.', NULL, NULL),
  -- 17: Crystal Pool
  (24017, 24, 17, 750, NULL, 'At the top of Oni Mountain, with Carmine. The mask needs a crystal from this pool. Briar is here studying the crystals, which give off energy like Terastallizing does.', NULL, NULL),
  -- 18: Mossui Town
  (24018, 24, 18, 765, NULL, 'Kieran has taken the mended mask and run.', NULL, NULL),
  -- 19: Loyalty Plaza
  (24019, 24, 19, 973, NULL, 'Kieran battles you for the mask, loses and hits the monument. The Loyal Three come back to life.', NULL, NULL),
  -- 20: Kieran (battle)
  (24020, 24, 20, 973, NULL, NULL, NULL, 24006),
  -- 21: Kitakami Hall
  (24021, 24, 21, 760, NULL, 'The townspeople hand the Loyal Three the three masks kept here and feed them mochi, which makes them huge. Clear Ogre Oustin'' on hard here for a Shiny Munchlax.', NULL, NULL),
  -- 22: Munkidori (battle)
  (24022, 24, 22, 771, NULL, NULL, NULL, 24007),
  -- 23: Paradise Barrens
  (24023, 24, 23, 773, NULL, 'One of the Loyal Three has gone to ground here. Beat it with Carmine to win back a mask.', NULL, NULL),
  -- 24: Okidogi (battle)
  (24024, 24, 24, 773, NULL, NULL, NULL, 24008),
  -- 25: Wistful Fields
  (24025, 24, 25, 794, NULL, 'The second waits in the pond here.', NULL, NULL),
  -- 26: Munkidori (battle)
  (24026, 24, 26, 794, NULL, NULL, NULL, 24009),
  -- 27: The Loyal Three (milestone)
  (24027, 24, 27, NULL, 240004, NULL, NULL, NULL),
  -- 28: Mossui Town
  (24028, 24, 28, 765, NULL, 'Kieran has told the town the truth about Ogerpon. Take her home to the Dreaded Den with Carmine and Kieran.', NULL, NULL),
  -- 29: Ogerpon (milestone)
  (24029, 24, 29, NULL, 240005, NULL, NULL, NULL),
  -- 30: Mossui Town
  (24030, 24, 30, 765, NULL, 'Perrin, a photographer, is in town. She asks for help once your Kitakami Pokédex has 150 entries. Finish her search and she gives you a Hisuian Growlithe.', NULL, NULL),
  -- 31: Bloodmoon Ursaluna (milestone)
  (24031, 24, 31, NULL, 240007, NULL, NULL, NULL),
  -- 32: Paradise Barrens
  (24032, 24, 32, 773, NULL, 'After you catch Ogerpon, the Loyal Three are back at their normal size where you fought them.', NULL, NULL),
  -- 33: Okidogi (milestone)
  (24033, 24, 33, NULL, 240008, NULL, NULL, NULL),
  -- 34: Chilling Waterhead
  (24034, 24, 34, 746, NULL, 'A side trip into the cave on the east side of Oni Mountain.', NULL, NULL),
  -- 35: Fellhorn Gorge
  (24035, 24, 35, 756, NULL, 'A side trip to a gorge in the mountains of Kitakami. Hasebe, a member of the Kitakami Ogre Clan, waits here to battle you.', NULL, NULL),
  -- 36: Mossfell Confluence
  (24036, 24, 36, 764, NULL, 'A riverbed where streams meet, one of the Six Wonders of Kitakami. A stall sells Syrupy Apples, and Masamune of the Kitakami Ogre Clan waits here to battle you.', NULL, NULL),
  -- 37: Munkidori (milestone)
  (24037, 24, 37, NULL, 240009, NULL, NULL, NULL),
  -- 38: Fezandipiti (milestone)
  (24038, 24, 38, NULL, 240010, NULL, NULL, NULL);
