-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Legends: Arceus mission, noble Pokémon and location
-- pages for the story's order and every beat's place.
-- Scope: Pokémon Legends: Arceus story and decision milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Legends: Arceus story and decision milestones, each at the place it happens
-- (location_id), in Red / Blue's pattern. Main Story is the five nobles, the
-- banishment and the Temple of Sinnoh. Post Game is the plates, Volo and
-- Arceus. Side Content is Manaphy, Giratina and the forces of nature. The
-- game has no Gyms and no League.
-- ============================================================================

INSERT INTO tracking.mainline_milestones (
  id,
  version_group_id,
  game_id,
  category_id,
  milestone_type_id,
  snapshot_policy_id,
  parent_milestone_id,
  slug,
  name,
  description,
  history_title,
  sort_order,
  is_required_for_completion,
  location_id
) VALUES
  -- Choose Starter (Jubilife Village)
  (220001, 22, NULL, 2201, 12, 1, NULL, 'choose-starter', 'Choose Starter', 'Professor Laventon lets you keep one of the three Pokémon you caught for him on the beach: Rowlet, Cyndaquil or Oshawott.', NULL, 1, true, 704),
  -- Receive Pokédex (Jubilife Village)
  (220002, 22, NULL, 2201, 1, 1, NULL, 'receive-pokedex', 'Receive Pokédex', 'Pass the Survey Corps''s trial by catching a Bidoof, a Starly and a Shinx. You join the Galaxy Team and start on Hisui''s first Pokédex. Volo, a merchant, battles you at the village gate.', 'Joined the Survey Corps', 2, true, 704),
  -- Lord Kleavor (Grandtree Arena)
  (220003, 22, NULL, 2201, 11, 3, NULL, 'lord-kleavor', 'Lord Kleavor', 'Kleavor, the Lord of the Woods, has gone into a frenzy. Win over its warden Lian and gather its favourite food for balms. Then quell it at Grandtree Arena, throwing balms and battling it when it tires.', NULL, 3, true, 693),
  -- Lady Lilligant (Brava Arena)
  (220004, 22, NULL, 2201, 11, 3, NULL, 'lady-lilligant', 'Lady Lilligant', 'Ride Ursaluna across the Crimson Mirelands to find what Lilligant, the Lady of the Ridge, needs. Then quell her frenzy at Brava Arena.', NULL, 4, true, 945),
  -- Lord Arcanine (Molten Arena)
  (220005, 22, NULL, 2201, 11, 3, NULL, 'lord-arcanine', 'Lord Arcanine', 'Cross the sea on Basculegion to Firespit Island and beat the three Miss Fortune sisters at Molten Arena. The old lord''s heir evolves into Arcanine there and goes into a frenzy. Quell it.', NULL, 5, true, 946),
  -- Lord Electrode (Moonview Arena)
  (220006, 22, NULL, 2201, 11, 3, NULL, 'lord-electrode', 'Lord Electrode', 'Climb the Coronet Highlands on Sneasler. Melli, Electrode''s warden, will not help, so quell the Lord of the Hollow at Moonview Arena without him.', NULL, 6, true, 947),
  -- Lord Avalugg (Icepeak Arena)
  (220007, 22, NULL, 2201, 11, 3, NULL, 'lord-avalugg', 'Lord Avalugg', 'Win over Gaeric at Avalugg''s Legacy and Sabi at Snowpoint Temple, who lends you Braviary to fly on. Then quell Avalugg, the Lord of the Tundra, at Icepeak Arena.', NULL, 7, true, 948),
  -- Choose Clan Leader (Ancient Retreat)
  (220008, 22, NULL, 2201, 12, 1, NULL, 'choose-clan-leader', 'Choose Clan Leader', 'Banished from Jubilife Village, you shelter with Cogita at the Ancient Retreat. Choose Adaman of the Diamond Clan or Irida of the Pearl Clan to go with you to the three lakes for the Red Chain.', NULL, 8, true, 950),
  -- Commander Kamado (Temple of Sinnoh)
  (220009, 22, NULL, 2201, 6, 3, NULL, 'commander-kamado', 'Commander Kamado', 'Climb Mount Coronet to the Temple of Sinnoh. Beat Beni, who bars the Stone Portal, then Commander Kamado at the top. Dialga or Palkia then comes out of the rift, depending on the clan leader you chose. Catch it.', NULL, 9, true, 796),
  -- Origin Dialga or Origin Palkia (Temple of Sinnoh)
  (220010, 22, NULL, 2201, 6, 3, NULL, 'origin-dialga-or-origin-palkia', 'Origin Dialga or Origin Palkia', 'Its counterpart breaks out of the rift in its Origin Forme. With Origin Ore from the Primeval Grotto made into an Origin Ball, quell it at the Temple of Sinnoh and catch it. The credits roll.', NULL, 10, true, 796),
  -- Uxie (Lake Acuity)
  (220020, 22, NULL, 2202, 15, 3, NULL, 'uxie', 'Uxie', 'In the mission The Plate of the Lakes, Cogita sends you after the plates once the credits have rolled. Go back to Acuity Cavern at Lake Acuity and catch Uxie.', NULL, 1, false, 272),
  -- Mesprit (Lake Verity)
  (220021, 22, NULL, 2202, 15, 3, NULL, 'mesprit', 'Mesprit', 'In the mission The Plate of the Lakes, Cogita sends you after the plates once the credits have rolled. Go back to Verity Cavern at Lake Verity and catch Mesprit.', NULL, 2, false, 274),
  -- Azelf (Lake Valor)
  (220022, 22, NULL, 2202, 15, 3, NULL, 'azelf', 'Azelf', 'In the mission The Plate of the Lakes, Cogita sends you after the plates once the credits have rolled. Go back to Valor Cavern at Lake Valor and catch Azelf.', NULL, 3, false, 273),
  -- Heatran (Firespit Island)
  (220014, 22, NULL, 2202, 15, 3, NULL, 'heatran', 'Heatran', 'In the mission The Plate of Firespit Island, break Heatran''s fire shield with balls of mud on Firespit Island, then catch it.', NULL, 4, false, 686),
  -- Cresselia (Moonview Arena)
  (220015, 22, NULL, 2202, 15, 3, NULL, 'cresselia', 'Cresselia', 'In the mission The Plate of Moonview Arena, Cresselia has taken over Moonview Arena. Catch it.', NULL, 5, false, 947),
  -- Regigigas (Snowpoint Temple)
  (220016, 22, NULL, 2202, 15, 3, NULL, 'regigigas', 'Regigigas', 'In the mission The Plate of Snowpoint Temple, open the door at the top of Snowpoint Temple with the Iron, Icicle and Stone Plates, then catch Regigigas.', NULL, 6, false, 322),
  -- Volo (Temple of Sinnoh)
  (220011, 22, NULL, 2202, 6, 3, NULL, 'volo', 'Volo', 'With every plate but one, meet Volo at the Temple of Sinnoh. He wants Arceus for himself. Beat his six Pokémon, then Giratina twice, with no break in between.', NULL, 7, false, 796),
  -- Arceus (Temple of Sinnoh)
  (220012, 22, NULL, 2202, 15, 3, NULL, 'arceus', 'Arceus', 'Catch every kind of Pokémon in Hisui, then play the Azure Flute at the Temple of Sinnoh. Arceus tests you in the Hall of Origin.', NULL, 8, false, 796),
  -- Manaphy (Seaside Hollow)
  (220017, 22, NULL, 2203, 15, 2, NULL, 'manaphy', 'Manaphy', 'In the request The Sea''s Legend, ride between the stone pillars at Sand''s Reach in the evening with Buizel, Mantyke and Overqwil in your party. Seaside Hollow opens, and Manaphy waits inside. Catch it.', NULL, 1, false, 718),
  -- Giratina (Turnback Cave)
  (220018, 22, NULL, 2203, 15, 2, NULL, 'giratina', 'Giratina', 'In the request On the Trail of Giratina, after you beat Volo, Giratina waits in Turnback Cave on the Spring Path. Catch it.', NULL, 2, false, 332),
  -- Tornadus (Bonechill Wastes)
  (220023, 22, NULL, 2203, 15, 2, NULL, 'tornadus', 'Tornadus', 'In the request Incarnate Forces, Cogita asks you to catch three Pokémon after you beat Volo. Tornadus flies over Bonechill Wastes in the Alabaster Icelands in a snowstorm. Catch it.', NULL, 3, false, 669),
  -- Thundurus (Sand's Reach)
  (220024, 22, NULL, 2203, 15, 2, NULL, 'thundurus', 'Thundurus', 'In the request Incarnate Forces, Cogita asks you to catch three Pokémon after you beat Volo. Thundurus flies over the sea off the Cobalt Coastlands in a thunderstorm. Catch it.', NULL, 4, false, 714),
  -- Landorus (Ramanas Island)
  (220025, 22, NULL, 2203, 15, 2, NULL, 'landorus', 'Landorus', 'In the request Incarnate Forces, Cogita asks you to catch three Pokémon after you beat Volo. Landorus flies over Ramanas Island in the Obsidian Fieldlands. Catch it.', NULL, 5, false, 712),
  -- Enamorus (Scarlet Bog)
  (220026, 22, NULL, 2203, 15, 2, NULL, 'enamorus', 'Enamorus', 'Once you have caught Tornadus, Thundurus and Landorus for Cogita, Enamorus appears over Scarlet Bog in the Crimson Mirelands. Catch it.', NULL, 6, false, 716);
