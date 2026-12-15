-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Ultra Sun / Ultra Moon, Island challenge, Elite Four, Champion, Team Rainbow Rocket, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- When Solgaleo / Lunala can be caught on Mahalo Trail is confirmed by one source only.
-- Team size: Bulbapedia's Battle Royal Dome page (the player fights with the lead Pokémon in their party), matching a walkthrough's "one pokémon per trainer".
-- Dulse and Soliera's first two battles (Seaward Cave, Paniola Ranch): Bulbapedia's
-- trainer pages, with Serebii as the second reading.
-- Scope: Pokémon Ultra Sun / Ultra Moon Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Ultra Sun / Ultra Moon Story battle, in Red / Blue's pattern. The
-- Pokémon League holds its six battles in the order they are fought: Gladion
-- on Mount Lanakila, the Elite Four, then Hau. A trial lists its Totem
-- Pokémon and the battles on the way to it. Mina's trial lists the captains
-- it sends you to, each with its place in the note. The Battle Royal is
-- fought with one Pokémon. A battle that is a milestone names it, in the
-- order it is fought there. A battle fought on the way sits on its own step
-- of the route (13_mainline_roadmap_steps), right after the place it is
-- fought at, and leads to the next required milestone.
-- ============================================================================

INSERT INTO tracking.mainline_battles (
  id,
  version_group_id,
  opponent_id,
  milestone_id,
  sort_order,
  player_side,
  team_size_limit,
  notes
) VALUES
  -- Choose Starter: Hau
  (16001, 16, 16019, 160001, 1, 'own-team', NULL, 'Right after you pick.'),
  -- Iki Town Festival: Hau
  (16002, 16, 16019, 160033, 1, 'own-team', NULL, 'On the festival stage.'),
  -- Hau'oli City, on the way: Ilima
  (16003, 16, 16001, NULL, NULL, 'own-team', NULL, 'At the marina, to see if you are ready for his trial.'),
  -- Ilima's Trial: Totem Gumshoos
  (16004, 16, 16038, 160003, 1, 'own-team', NULL, 'Totem''s Den (Ultra Sun)'),
  -- Ilima's Trial: Totem Raticate
  (16005, 16, 16039, 160003, 2, 'own-team', NULL, 'Totem''s Den (Ultra Moon)'),
  -- Route 3, on the way: Hau
  (16006, 16, 16019, NULL, NULL, 'own-team', NULL, 'Once you have found Nebby.'),
  -- Seaward Cave, on the way: Dulse
  (16007, 16, 16050, NULL, NULL, 'own-team', NULL, 'The Ultra Recon Squad tests you (Ultra Sun).'),
  -- Seaward Cave, on the way: Soliera
  (16008, 16, 16051, NULL, NULL, 'own-team', NULL, 'The Ultra Recon Squad tests you (Ultra Moon).'),
  -- Hala's Grand Trial: Hala
  (16009, 16, 16002, 160004, 1, 'own-team', NULL, NULL),
  -- Paniola Town, on the way: Hau
  (16010, 16, 16019, NULL, NULL, 'own-team', NULL, 'On your way through town.'),
  -- Paniola Ranch, on the way: Dulse
  (16011, 16, 16050, NULL, NULL, 'own-team', NULL, 'The Ultra Recon Squad again (Ultra Sun).'),
  -- Paniola Ranch, on the way: Soliera
  (16012, 16, 16051, NULL, NULL, 'own-team', NULL, 'The Ultra Recon Squad again (Ultra Moon).'),
  -- Route 5, on the way: Gladion
  (16013, 16, 16020, NULL, NULL, 'own-team', NULL, 'Gladion, Team Skull''s enforcer, stops you.'),
  -- Lana's Trial: Totem Araquanid
  (16014, 16, 16040, 160005, 1, 'own-team', NULL, 'At the bottom of the hill'),
  -- Royal Avenue, on the way: Hau, Gladion & the Masked Royal
  (16015, 16, 16021, NULL, NULL, 'own-team', 1, 'A Battle Royal, with one Pokémon each.'),
  -- Kiawe's Trial: Totem Marowak
  (16016, 16, 16041, 160006, 1, 'own-team', NULL, 'At the top of the park'),
  -- Mallow's Trial: Totem Lurantis
  (16017, 16, 16042, 160007, 1, 'own-team', NULL, NULL),
  -- Akala Outskirts, on the way: Plumeria
  (16018, 16, 16049, NULL, NULL, 'own-team', NULL, 'Plumeria, Team Skull''s big sister, steps in.'),
  -- Olivia's Grand Trial: Olivia
  (16019, 16, 16006, 160008, 1, 'own-team', NULL, NULL),
  -- Nihilego: Nihilego
  (16020, 16, 16024, 160034, 1, 'own-team', NULL, 'You can''t catch it.'),
  -- Malie City, on the way: Hau
  (16021, 16, 16019, NULL, NULL, 'own-team', NULL, 'When you land on Ula''ula Island.'),
  -- Malie Garden, on the way: Guzma
  (16022, 16, 16022, NULL, NULL, 'own-team', NULL, 'Guzma, the boss of Team Skull, turns on you.'),
  -- Sophocles's Trial: Totem Togedemaru
  (16023, 16, 16043, 160009, 1, 'own-team', NULL, NULL),
  -- Acerola's Trial: Totem Mimikyu
  (16024, 16, 16044, 160010, 1, 'own-team', NULL, NULL),
  -- Route 15, on the way: Plumeria
  (16025, 16, 16049, NULL, NULL, 'own-team', NULL, 'When Team Skull takes the Yungoos.'),
  -- Po Town: Guzma
  (16026, 16, 16022, 160035, 1, 'own-team', NULL, 'In the Shady House'),
  -- Aether House, on the way: Gladion
  (16027, 16, 16020, NULL, NULL, 'own-team', NULL, 'He blames you for losing Lillie.'),
  -- Nanu's Grand Trial: Nanu
  (16028, 16, 16009, 160011, 1, 'own-team', NULL, NULL),
  -- Aether Paradise: Faba
  (16029, 16, 16046, 160023, 1, 'own-team', NULL, 'At the entrance'),
  -- Aether Paradise: Faba
  (16030, 16, 16046, 160023, 2, 'own-team', NULL, 'In Secret Lab B'),
  -- Aether Paradise: Guzma
  (16031, 16, 16022, 160023, 3, 'own-team', NULL, 'In front of Lusamine''s house'),
  -- Aether Paradise: Dulse
  (16032, 16, 16050, 160023, 4, 'own-team', NULL, 'In Lusamine''s house (Ultra Sun)'),
  -- Aether Paradise: Soliera
  (16033, 16, 16051, 160023, 5, 'own-team', NULL, 'In Lusamine''s house (Ultra Moon)'),
  -- Aether Paradise: Lusamine
  (16034, 16, 16023, 160023, 6, 'own-team', NULL, 'In her house'),
  -- Vast Poni Canyon Trial: Dulse
  (16035, 16, 16050, 160013, 1, 'own-team', NULL, 'On the way up (Ultra Sun)'),
  -- Vast Poni Canyon Trial: Soliera
  (16036, 16, 16051, 160013, 2, 'own-team', NULL, 'On the way up (Ultra Moon)'),
  -- Vast Poni Canyon Trial: Totem Kommo-o
  (16037, 16, 16037, 160013, 3, 'own-team', NULL, NULL),
  -- Ultra Necrozma: Necrozma
  (16038, 16, 16025, 160015, 1, 'own-team', NULL, 'At the Altar of the Sunne (Ultra Sun)'),
  -- Ultra Necrozma: Necrozma
  (16039, 16, 16026, 160015, 2, 'own-team', NULL, 'At the Altar of the Moone (Ultra Moon)'),
  -- Ultra Necrozma: Ultra Necrozma
  (16040, 16, 16012, 160015, 3, 'own-team', NULL, 'At the top of Megalo Tower'),
  -- Mina's Trial: Mina
  (16041, 16, 16010, 160012, 1, 'own-team', NULL, 'At her houseboat, to start the trial'),
  -- Mina's Trial: Ilima
  (16042, 16, 16001, 160012, 2, 'own-team', NULL, 'Hau''oli Cemetery'),
  -- Mina's Trial: Mallow
  (16043, 16, 16005, 160012, 3, 'own-team', NULL, 'Lush Jungle (Ultra Sun)'),
  -- Mina's Trial: Lana
  (16044, 16, 16003, 160012, 4, 'own-team', NULL, 'Lush Jungle (Ultra Moon)'),
  -- Mina's Trial: Kiawe
  (16045, 16, 16004, 160012, 5, 'own-team', NULL, 'Wela Volcano Park'),
  -- Mina's Trial: Sophocles
  (16046, 16, 16007, 160012, 6, 'own-team', NULL, 'Hokulani Observatory (Ultra Sun)'),
  -- Mina's Trial: Nanu
  (16047, 16, 16052, 160012, 7, 'own-team', NULL, 'Aether House (Ultra Moon)'),
  -- Mina's Trial: Totem Ribombee
  (16048, 16, 16045, 160012, 8, 'own-team', NULL, 'Back at Mina''s houseboat'),
  -- Hapu's Grand Trial: Hapu
  (16049, 16, 16011, 160014, 1, 'own-team', NULL, NULL),
  -- Mount Lanakila, on the way: Gladion
  (16050, 16, 16020, NULL, NULL, 'own-team', NULL, 'On the way up the mountain.'),
  -- Pokémon League: Molayne
  (16051, 16, 16013, 160020, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Olivia
  (16052, 16, 16014, 160020, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Acerola
  (16053, 16, 16015, 160020, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Kahili
  (16054, 16, 16016, 160020, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Hau
  (16055, 16, 16017, 160020, 5, 'own-team', NULL, NULL),
  -- Team Rainbow Rocket: Faba
  (16056, 16, 16046, 160022, 1, 'own-team', NULL, 'Outside, before the castle'),
  -- Team Rainbow Rocket: Archie
  (16057, 16, 16053, 160022, 2, 'own-team', NULL, 'In the castle'),
  -- Team Rainbow Rocket: Maxie
  (16058, 16, 16054, 160022, 3, 'own-team', NULL, 'In the castle'),
  -- Team Rainbow Rocket: Cyrus
  (16059, 16, 16055, 160022, 4, 'own-team', NULL, 'In the castle'),
  -- Team Rainbow Rocket: Lysandre
  (16060, 16, 16056, 160022, 5, 'own-team', NULL, 'In the castle'),
  -- Team Rainbow Rocket: Ghetsis
  (16061, 16, 16057, 160022, 6, 'own-team', NULL, 'In the castle, before Giovanni'),
  -- Team Rainbow Rocket: Giovanni
  (16062, 16, 16018, 160022, 7, 'own-team', NULL, 'In the last room'),
  -- Solgaleo or Lunala: Solgaleo
  (16063, 16, 16027, 160024, 1, 'own-team', NULL, '(Ultra Sun) You can skip this battle.'),
  -- Solgaleo or Lunala: Lunala
  (16064, 16, 16028, 160024, 2, 'own-team', NULL, '(Ultra Moon) You can skip this battle.'),
  -- Necrozma: Necrozma
  (16065, 16, 16029, 160025, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Koko: Tapu Koko
  (16066, 16, 16030, 160026, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Lele: Tapu Lele
  (16067, 16, 16031, 160027, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Bulu: Tapu Bulu
  (16068, 16, 16032, 160028, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Fini: Tapu Fini
  (16069, 16, 16033, 160029, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Zygarde: Zygarde
  (16070, 16, 16034, 160030, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Blacephalon or Stakataka: Blacephalon
  (16071, 16, 16035, 160031, 1, 'own-team', NULL, '(Ultra Sun) You can skip this battle.'),
  -- Blacephalon or Stakataka: Stakataka
  (16072, 16, 16036, 160031, 2, 'own-team', NULL, '(Ultra Moon) You can skip this battle.'),
  -- Ilima's Bonus Trial: Totem Gumshoos
  (16073, 16, 16038, 160032, 1, 'own-team', NULL, '(Ultra Sun) You can skip this battle.'),
  -- Ilima's Bonus Trial: Totem Raticate
  (16074, 16, 16039, 160032, 2, 'own-team', NULL, '(Ultra Moon) You can skip this battle.');
