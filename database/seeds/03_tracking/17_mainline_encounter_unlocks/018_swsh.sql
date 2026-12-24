-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Sword / Shield.
-- Raid dens: the stars of each Pokemon (one to five, from levels 15, 25, 35, 45
-- and 55) and the dens that stand on water come from the games' own den tables.
-- Two and three stars open with one and three badges, four and five with six
-- and eight.
-- Catching: each badge raises the highest level you can catch, from 20 to 55,
-- and the eighth lifts it. Raids are not held to it.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_encounter_unlocks
-- The roadmap step after which its wild Pokemon can be met or caught (#514).
-- ============================================================================
INSERT INTO tracking.mainline_encounter_unlocks (
  version_group_id,
  encounter_way_id,
  location_id,
  species_id,
  minimum_level,
  sort_order
) VALUES
  -- Surfing, step 66: the bike is fitted for water on Route 9
  (18, 6, NULL, NULL, 1, 66),
  -- Fishing Rod, step 1: in the Bag from the start
  (18, 7, NULL, NULL, 1, 1),
  -- Raid dens, step 7: the Dynamax Bands, one star
  (18, 23, NULL, NULL, 1, 7),
  -- Raid dens from level 25, step 27: two stars, one badge
  (18, 23, NULL, NULL, 25, 27),
  -- Raid dens from level 35, step 37: three stars, three badges
  (18, 23, NULL, NULL, 35, 37),
  -- Raid dens from level 45, step 64: four stars, six badges
  (18, 23, NULL, NULL, 45, 64),
  -- Raid dens from level 55, step 71: five stars, all eight badges
  (18, 23, NULL, NULL, 55, 71),
  -- Tall grass from level 21, step 27: caught with one badge
  (18, 1, NULL, NULL, 21, 27),
  -- Tall grass from level 26, step 31: caught with two badges
  (18, 1, NULL, NULL, 26, 31),
  -- Tall grass from level 31, step 37: caught with three badges
  (18, 1, NULL, NULL, 31, 37),
  -- Tall grass from level 36, step 53: caught with four badges
  (18, 1, NULL, NULL, 36, 53),
  -- Tall grass from level 41, step 55: caught with five badges
  (18, 1, NULL, NULL, 41, 55),
  -- Tall grass from level 46, step 64: caught with six badges
  (18, 1, NULL, NULL, 46, 64),
  -- Tall grass from level 51, step 69: caught with seven badges
  (18, 1, NULL, NULL, 51, 69),
  -- Tall grass from level 56, step 71: caught with all eight badges
  (18, 1, NULL, NULL, 56, 71),
  -- Ground from level 21, step 27: caught with one badge
  (18, 2, NULL, NULL, 21, 27),
  -- Ground from level 26, step 31: caught with two badges
  (18, 2, NULL, NULL, 26, 31),
  -- Ground from level 31, step 37: caught with three badges
  (18, 2, NULL, NULL, 31, 37),
  -- Ground from level 36, step 53: caught with four badges
  (18, 2, NULL, NULL, 36, 53),
  -- Ground from level 41, step 55: caught with five badges
  (18, 2, NULL, NULL, 41, 55),
  -- Ground from level 46, step 64: caught with six badges
  (18, 2, NULL, NULL, 46, 64),
  -- Ground from level 51, step 69: caught with seven badges
  (18, 2, NULL, NULL, 51, 69),
  -- Ground from level 56, step 71: caught with all eight badges
  (18, 2, NULL, NULL, 56, 71),
  -- Cave from level 21, step 27: caught with one badge
  (18, 3, NULL, NULL, 21, 27),
  -- Cave from level 26, step 31: caught with two badges
  (18, 3, NULL, NULL, 26, 31),
  -- Cave from level 31, step 37: caught with three badges
  (18, 3, NULL, NULL, 31, 37),
  -- Cave from level 36, step 53: caught with four badges
  (18, 3, NULL, NULL, 36, 53),
  -- Cave from level 41, step 55: caught with five badges
  (18, 3, NULL, NULL, 41, 55),
  -- Cave from level 46, step 64: caught with six badges
  (18, 3, NULL, NULL, 46, 64),
  -- Cave from level 51, step 69: caught with seven badges
  (18, 3, NULL, NULL, 51, 69),
  -- Cave from level 56, step 71: caught with all eight badges
  (18, 3, NULL, NULL, 56, 71),
  -- Overworld from level 21, step 27: caught with one badge
  (18, 5, NULL, NULL, 21, 27),
  -- Overworld from level 26, step 31: caught with two badges
  (18, 5, NULL, NULL, 26, 31),
  -- Overworld from level 31, step 37: caught with three badges
  (18, 5, NULL, NULL, 31, 37),
  -- Overworld from level 36, step 53: caught with four badges
  (18, 5, NULL, NULL, 36, 53),
  -- Overworld from level 41, step 55: caught with five badges
  (18, 5, NULL, NULL, 41, 55),
  -- Overworld from level 46, step 64: caught with six badges
  (18, 5, NULL, NULL, 46, 64),
  -- Overworld from level 51, step 69: caught with seven badges
  (18, 5, NULL, NULL, 51, 69),
  -- Overworld from level 56, step 71: caught with all eight badges
  (18, 5, NULL, NULL, 56, 71),
  -- Surfing from level 21, step 27: caught with one badge
  (18, 6, NULL, NULL, 21, 27),
  -- Surfing from level 26, step 31: caught with two badges
  (18, 6, NULL, NULL, 26, 31),
  -- Surfing from level 31, step 37: caught with three badges
  (18, 6, NULL, NULL, 31, 37),
  -- Surfing from level 36, step 53: caught with four badges
  (18, 6, NULL, NULL, 36, 53),
  -- Surfing from level 41, step 55: caught with five badges
  (18, 6, NULL, NULL, 41, 55),
  -- Surfing from level 46, step 64: caught with six badges
  (18, 6, NULL, NULL, 46, 64),
  -- Surfing from level 51, step 69: caught with seven badges
  (18, 6, NULL, NULL, 51, 69),
  -- Surfing from level 56, step 71: caught with all eight badges
  (18, 6, NULL, NULL, 56, 71),
  -- Fishing Rod from level 21, step 27: caught with one badge
  (18, 7, NULL, NULL, 21, 27),
  -- Fishing Rod from level 26, step 31: caught with two badges
  (18, 7, NULL, NULL, 26, 31),
  -- Fishing Rod from level 31, step 37: caught with three badges
  (18, 7, NULL, NULL, 31, 37),
  -- Fishing Rod from level 36, step 53: caught with four badges
  (18, 7, NULL, NULL, 36, 53),
  -- Fishing Rod from level 41, step 55: caught with five badges
  (18, 7, NULL, NULL, 41, 55),
  -- Fishing Rod from level 46, step 64: caught with six badges
  (18, 7, NULL, NULL, 46, 64),
  -- Fishing Rod from level 51, step 69: caught with seven badges
  (18, 7, NULL, NULL, 51, 69),
  -- Fishing Rod from level 56, step 71: caught with all eight badges
  (18, 7, NULL, NULL, 56, 71),
  -- In the sky from level 21, step 27: caught with one badge
  (18, 9, NULL, NULL, 21, 27),
  -- In the sky from level 26, step 31: caught with two badges
  (18, 9, NULL, NULL, 26, 31),
  -- In the sky from level 31, step 37: caught with three badges
  (18, 9, NULL, NULL, 31, 37),
  -- In the sky from level 36, step 53: caught with four badges
  (18, 9, NULL, NULL, 36, 53),
  -- In the sky from level 41, step 55: caught with five badges
  (18, 9, NULL, NULL, 41, 55),
  -- In the sky from level 46, step 64: caught with six badges
  (18, 9, NULL, NULL, 46, 64),
  -- In the sky from level 51, step 69: caught with seven badges
  (18, 9, NULL, NULL, 51, 69),
  -- In the sky from level 56, step 71: caught with all eight badges
  (18, 9, NULL, NULL, 56, 71),
  -- Berry trees from level 21, step 27: caught with one badge
  (18, 21, NULL, NULL, 21, 27),
  -- Berry trees from level 26, step 31: caught with two badges
  (18, 21, NULL, NULL, 26, 31),
  -- Berry trees from level 31, step 37: caught with three badges
  (18, 21, NULL, NULL, 31, 37),
  -- Berry trees from level 36, step 53: caught with four badges
  (18, 21, NULL, NULL, 36, 53),
  -- Berry trees from level 41, step 55: caught with five badges
  (18, 21, NULL, NULL, 41, 55),
  -- Berry trees from level 46, step 64: caught with six badges
  (18, 21, NULL, NULL, 46, 64),
  -- Berry trees from level 51, step 69: caught with seven badges
  (18, 21, NULL, NULL, 51, 69),
  -- Berry trees from level 56, step 71: caught with all eight badges
  (18, 21, NULL, NULL, 56, 71),
  -- Axew's Eye, step 66: across the water
  (18, NULL, 573, NULL, 1, 66),
  -- Lake of Outrage, step 66: across the water
  (18, NULL, 609, NULL, 1, 66),
  -- Route 2, step 66: past the lake
  (18, NULL, 629, NULL, 37, 66),
  -- Slumbering Weald, step 74: its depths, once the Darkest Day begins
  (18, NULL, 638, NULL, 45, 74),
  -- Raid dens, Bridge Field, step 66: Gyarados is only in dens on the water
  (18, 23, 578, 130, 1, 66),
  -- Raid dens, Bridge Field, step 66: Lapras is only in dens on the water
  (18, 23, 578, 131, 1, 66),
  -- Raid dens, Bridge Field, step 66: Qwilfish is only in dens on the water
  (18, 23, 578, 211, 1, 66),
  -- Raid dens, Bridge Field, step 66: Wailmer is only in dens on the water
  (18, 23, 578, 320, 1, 66),
  -- Raid dens, Bridge Field, step 66: Wailord is only in dens on the water
  (18, 23, 578, 321, 1, 66),
  -- Raid dens, Bridge Field, step 66: Milotic is only in dens on the water
  (18, 23, 578, 350, 1, 66),
  -- Raid dens, Bridge Field, step 66: Basculin is only in dens on the water
  (18, 23, 578, 550, 1, 66),
  -- Raid dens, Bridge Field, step 66: Wishiwashi is only in dens on the water
  (18, 23, 578, 746, 1, 66),
  -- Raid dens, Bridge Field, step 66: Mareanie is only in dens on the water
  (18, 23, 578, 747, 1, 66),
  -- Raid dens, Bridge Field, step 66: Toxapex is only in dens on the water
  (18, 23, 578, 748, 1, 66),
  -- Raid dens, Bridge Field, step 66: Pyukumuku is only in dens on the water
  (18, 23, 578, 771, 1, 66),
  -- Raid dens, Bridge Field, step 66: Drednaw is only in dens on the water
  (18, 23, 578, 834, 1, 66),
  -- Raid dens, Bridge Field, step 66: Barraskewda is only in dens on the water
  (18, 23, 578, 847, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Shellder is only in dens on the water
  (18, 23, 585, 90, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Krabby is only in dens on the water
  (18, 23, 585, 98, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Kingler is only in dens on the water
  (18, 23, 585, 99, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Magikarp is only in dens on the water
  (18, 23, 585, 129, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Gyarados is only in dens on the water
  (18, 23, 585, 130, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Qwilfish is only in dens on the water
  (18, 23, 585, 211, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Whiscash is only in dens on the water
  (18, 23, 585, 340, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Corphish is only in dens on the water
  (18, 23, 585, 341, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Crawdaunt is only in dens on the water
  (18, 23, 585, 342, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Tympole is only in dens on the water
  (18, 23, 585, 535, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Wishiwashi is only in dens on the water
  (18, 23, 585, 746, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Dewpider is only in dens on the water
  (18, 23, 585, 751, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Araquanid is only in dens on the water
  (18, 23, 585, 752, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Pyukumuku is only in dens on the water
  (18, 23, 585, 771, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Chewtle is only in dens on the water
  (18, 23, 585, 833, 1, 66),
  -- Raid dens, Dusty Bowl, step 66: Drednaw is only in dens on the water
  (18, 23, 585, 834, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Gyarados is only in dens on the water
  (18, 23, 587, 130, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Lapras is only in dens on the water
  (18, 23, 587, 131, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Lanturn is only in dens on the water
  (18, 23, 587, 171, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Octillery is only in dens on the water
  (18, 23, 587, 224, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Mantine is only in dens on the water
  (18, 23, 587, 226, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Wailmer is only in dens on the water
  (18, 23, 587, 320, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Wailord is only in dens on the water
  (18, 23, 587, 321, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Milotic is only in dens on the water
  (18, 23, 587, 350, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Basculin is only in dens on the water
  (18, 23, 587, 550, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Wishiwashi is only in dens on the water
  (18, 23, 587, 746, 1, 66),
  -- Raid dens, East Lake Axewell, step 66: Pyukumuku is only in dens on the water
  (18, 23, 587, 771, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Kingler is only in dens on the water
  (18, 23, 598, 99, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Lapras is only in dens on the water
  (18, 23, 598, 131, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Vaporeon is only in dens on the water
  (18, 23, 598, 134, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Mantine is only in dens on the water
  (18, 23, 598, 226, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Crawdaunt is only in dens on the water
  (18, 23, 598, 342, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Gastrodon is only in dens on the water
  (18, 23, 598, 423, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Basculin is only in dens on the water
  (18, 23, 598, 550, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Jellicent is only in dens on the water
  (18, 23, 598, 593, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Barbaracle is only in dens on the water
  (18, 23, 598, 689, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Mareanie is only in dens on the water
  (18, 23, 598, 747, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Toxapex is only in dens on the water
  (18, 23, 598, 748, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Pyukumuku is only in dens on the water
  (18, 23, 598, 771, 1, 66),
  -- Raid dens, Giant's Mirror, step 66: Drednaw is only in dens on the water
  (18, 23, 598, 834, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Cloyster is only in dens on the water
  (18, 23, 619, 91, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Krabby is only in dens on the water
  (18, 23, 619, 98, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Kingler is only in dens on the water
  (18, 23, 619, 99, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Lanturn is only in dens on the water
  (18, 23, 619, 171, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Octillery is only in dens on the water
  (18, 23, 619, 224, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Mantine is only in dens on the water
  (18, 23, 619, 226, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Wailord is only in dens on the water
  (18, 23, 619, 321, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Seismitoad is only in dens on the water
  (18, 23, 619, 537, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Basculin is only in dens on the water
  (18, 23, 619, 550, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Wishiwashi is only in dens on the water
  (18, 23, 619, 746, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Pyukumuku is only in dens on the water
  (18, 23, 619, 771, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Arrokuda is only in dens on the water
  (18, 23, 619, 846, 1, 66),
  -- Raid dens, North Lake Miloch, step 66: Barraskewda is only in dens on the water
  (18, 23, 619, 847, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Cloyster is only in dens on the water
  (18, 23, 641, 91, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Krabby is only in dens on the water
  (18, 23, 641, 98, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Kingler is only in dens on the water
  (18, 23, 641, 99, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Gyarados is only in dens on the water
  (18, 23, 641, 130, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Lapras is only in dens on the water
  (18, 23, 641, 131, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Lanturn is only in dens on the water
  (18, 23, 641, 171, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Qwilfish is only in dens on the water
  (18, 23, 641, 211, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Octillery is only in dens on the water
  (18, 23, 641, 224, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Mantine is only in dens on the water
  (18, 23, 641, 226, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Wailmer is only in dens on the water
  (18, 23, 641, 320, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Wailord is only in dens on the water
  (18, 23, 641, 321, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Corphish is only in dens on the water
  (18, 23, 641, 341, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Crawdaunt is only in dens on the water
  (18, 23, 641, 342, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Gastrodon is only in dens on the water
  (18, 23, 641, 423, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Seismitoad is only in dens on the water
  (18, 23, 641, 537, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Basculin is only in dens on the water
  (18, 23, 641, 550, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Wishiwashi is only in dens on the water
  (18, 23, 641, 746, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Mareanie is only in dens on the water
  (18, 23, 641, 747, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Toxapex is only in dens on the water
  (18, 23, 641, 748, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Pyukumuku is only in dens on the water
  (18, 23, 641, 771, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Chewtle is only in dens on the water
  (18, 23, 641, 833, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Drednaw is only in dens on the water
  (18, 23, 641, 834, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Arrokuda is only in dens on the water
  (18, 23, 641, 846, 1, 66),
  -- Raid dens, South Lake Miloch, step 66: Barraskewda is only in dens on the water
  (18, 23, 641, 847, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Lanturn is only in dens on the water
  (18, 23, 657, 171, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Octillery is only in dens on the water
  (18, 23, 657, 224, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Mantine is only in dens on the water
  (18, 23, 657, 226, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Wailmer is only in dens on the water
  (18, 23, 657, 320, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Wailord is only in dens on the water
  (18, 23, 657, 321, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Milotic is only in dens on the water
  (18, 23, 657, 350, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Gastrodon is only in dens on the water
  (18, 23, 657, 423, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Jellicent is only in dens on the water
  (18, 23, 657, 593, 1, 66),
  -- Raid dens, West Lake Axewell, step 66: Barbaracle is only in dens on the water
  (18, 23, 657, 689, 1, 66);
