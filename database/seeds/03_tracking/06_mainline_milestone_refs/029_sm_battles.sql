-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Sun / Moon, Island challenge, Elite Four, Champion, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- Team size: Bulbapedia's Battle Royal Dome page (the player fights with the lead Pokémon in their party), matching a walkthrough's "one pokémon per trainer".
-- Scope: Pokémon Sun / Moon Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Sun / Moon Story battle, in Red / Blue's pattern. The Pokémon League
-- holds its eight battles in the order they are fought: Gladion and Hau on
-- Mount Lanakila, the Elite Four, Professor Kukui, then Tapu Koko after the
-- Hall of Fame. A trial lists its Totem Pokémon and the battles on the way to
-- it. The Battle Royal is fought with one Pokémon. A battle that is a
-- milestone names it, in the order it is fought there. A battle fought on the
-- way sits on its own step of the route (13_mainline_roadmap_steps), right
-- after the place it is fought at, and leads to the next required milestone.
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
  (15001, 15, 15016, 150001, 1, 'own-team', NULL, 'Right after you pick.'),
  -- Iki Town Festival: Hau
  (15002, 15, 15016, 150027, 1, 'own-team', NULL, 'On the festival stage.'),
  -- Hau'oli City, on the way: Ilima
  (15003, 15, 15001, NULL, NULL, 'own-team', NULL, 'At the marina, to see if you are ready for his trial.'),
  -- Ilima's Trial: Totem Gumshoos
  (15004, 15, 15036, 150003, 1, 'own-team', NULL, 'Totem''s Den (Sun)'),
  -- Ilima's Trial: Totem Raticate
  (15005, 15, 15037, 150003, 2, 'own-team', NULL, 'Totem''s Den (Moon)'),
  -- Route 3, on the way: Hau
  (15006, 15, 15016, NULL, NULL, 'own-team', NULL, 'Once you have found Nebby in Melemele Meadow.'),
  -- Hala's Grand Trial: Hala
  (15007, 15, 15002, 150004, 1, 'own-team', NULL, NULL),
  -- Paniola Town, on the way: Hau
  (15008, 15, 15016, NULL, NULL, 'own-team', NULL, 'On your way through town.'),
  -- Route 5, on the way: Gladion
  (15009, 15, 15017, NULL, NULL, 'own-team', NULL, 'Gladion, Team Skull''s enforcer, stops you.'),
  -- Lana's Trial: Totem Wishiwashi
  (15010, 15, 15038, 150005, 1, 'own-team', NULL, 'At the bottom of the hill'),
  -- Royal Avenue, on the way: Hau, Gladion & the Masked Royal
  (15011, 15, 15018, NULL, NULL, 'own-team', 1, 'A Battle Royal, with one Pokémon each.'),
  -- Kiawe's Trial: Totem Salazzle
  (15012, 15, 15039, 150006, 1, 'own-team', NULL, 'At the top of the park'),
  -- Mallow's Trial: Totem Lurantis
  (15013, 15, 15040, 150007, 1, 'own-team', NULL, NULL),
  -- Akala Outskirts, on the way: Plumeria
  (15014, 15, 15044, NULL, NULL, 'own-team', NULL, 'Plumeria, Team Skull''s big sister, steps in.'),
  -- Olivia's Grand Trial: Olivia
  (15015, 15, 15006, 150008, 1, 'own-team', NULL, NULL),
  -- Nihilego: Nihilego
  (15016, 15, 15021, 150028, 1, 'own-team', NULL, 'You can''t catch it.'),
  -- Malie City, on the way: Hau
  (15017, 15, 15016, NULL, NULL, 'own-team', NULL, 'When you land on Ula''ula Island.'),
  -- Malie Garden, on the way: Guzma
  (15018, 15, 15019, NULL, NULL, 'own-team', NULL, 'Guzma, the boss of Team Skull, turns on you.'),
  -- Mount Hokulani, on the way: Molayne
  (15019, 15, 15045, NULL, NULL, 'own-team', NULL, 'Before he takes you in to Sophocles.'),
  -- Sophocles's Trial: Totem Vikavolt
  (15020, 15, 15041, 150009, 1, 'own-team', NULL, NULL),
  -- Acerola's Trial: Totem Mimikyu
  (15021, 15, 15042, 150010, 1, 'own-team', NULL, NULL),
  -- Route 15, on the way: Plumeria
  (15022, 15, 15044, NULL, NULL, 'own-team', NULL, 'When Team Skull takes the Yungoos.'),
  -- Po Town: Guzma
  (15023, 15, 15019, 150029, 1, 'own-team', NULL, 'In the Shady House'),
  -- Aether House, on the way: Gladion
  (15024, 15, 15017, NULL, NULL, 'own-team', NULL, 'He blames you for losing Lillie.'),
  -- Nanu's Grand Trial: Nanu
  (15025, 15, 15009, 150011, 1, 'own-team', NULL, NULL),
  -- Aether Paradise: Faba
  (15026, 15, 15043, 150021, 1, 'own-team', NULL, 'At the entrance'),
  -- Aether Paradise: Faba
  (15027, 15, 15043, 150021, 2, 'own-team', NULL, 'In Secret Lab B'),
  -- Aether Paradise: Guzma
  (15028, 15, 15019, 150021, 3, 'own-team', NULL, 'In front of Lusamine''s house'),
  -- Aether Paradise: Lusamine
  (15029, 15, 15020, 150021, 4, 'own-team', NULL, 'In her house'),
  -- Hapu's Grand Trial: Hapu
  (15030, 15, 15010, 150013, 1, 'own-team', NULL, NULL),
  -- Vast Poni Canyon Trial: Totem Kommo-o
  (15031, 15, 15035, 150012, 1, 'own-team', NULL, NULL),
  -- Ultra Space: Lusamine
  (15032, 15, 15020, 150022, 1, 'own-team', NULL, 'In Ultra Space, merged with a Nihilego'),
  -- Ultra Space: Solgaleo
  (15033, 15, 15022, 150022, 2, 'own-team', NULL, 'At the Altar of the Sunne (Sun). You have to catch it.'),
  -- Ultra Space: Lunala
  (15034, 15, 15023, 150022, 3, 'own-team', NULL, 'At the Altar of the Moone (Moon). You have to catch it.'),
  -- Mount Lanakila, on the way: Gladion
  (15035, 15, 15017, NULL, NULL, 'own-team', NULL, 'At the foot of the mountain.'),
  -- Mount Lanakila, on the way: Hau
  (15036, 15, 15016, NULL, NULL, 'own-team', NULL, 'At the peak, before the League.'),
  -- Pokémon League: Hala
  (15037, 15, 15011, 150018, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Olivia
  (15038, 15, 15012, 150018, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Acerola
  (15039, 15, 15013, 150018, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Kahili
  (15040, 15, 15014, 150018, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Professor Kukui
  (15041, 15, 15015, 150018, 5, 'own-team', NULL, NULL),
  -- Ruins of Conflict, on the way: Tapu Koko
  (15042, 15, 15024, NULL, NULL, 'own-team', NULL, 'At the Ruins of Conflict, after the Hall of Fame. Catch or defeat it.'),
  -- Ultra Beast Missions: Nihilego
  (15043, 15, 15021, 150020, 1, 'own-team', NULL, 'Diglett''s Tunnel or Wela Volcano Park. You can skip this battle.'),
  -- Ultra Beast Missions: Buzzwole
  (15044, 15, 15025, 150020, 2, 'own-team', NULL, 'Melemele Meadow (Sun). You can skip this battle.'),
  -- Ultra Beast Missions: Pheromosa
  (15045, 15, 15026, 150020, 3, 'own-team', NULL, 'Verdant Cavern (Moon). You can skip this battle.'),
  -- Ultra Beast Missions: Xurkitree
  (15046, 15, 15027, 150020, 4, 'own-team', NULL, 'Lush Jungle or Memorial Hill. You can skip this battle.'),
  -- Ultra Beast Missions: Kartana
  (15047, 15, 15028, 150020, 5, 'own-team', NULL, 'Route 17 or Malie Garden (Sun). You can skip this battle.'),
  -- Ultra Beast Missions: Celesteela
  (15048, 15, 15029, 150020, 6, 'own-team', NULL, 'Haina Desert or Malie Garden (Moon). You can skip this battle.'),
  -- Ultra Beast Missions: Guzzlord
  (15049, 15, 15030, 150020, 7, 'own-team', NULL, 'Resolution Cave. You can skip this battle.'),
  -- Tapu Lele: Tapu Lele
  (15050, 15, 15031, 150023, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Bulu: Tapu Bulu
  (15051, 15, 15032, 150024, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tapu Fini: Tapu Fini
  (15052, 15, 15033, 150025, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Necrozma: Necrozma
  (15053, 15, 15034, 150026, 1, 'own-team', NULL, 'You can skip this battle.');
