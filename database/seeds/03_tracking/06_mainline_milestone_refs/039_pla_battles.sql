-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Pokémon Legends: Arceus, Noble Pokémon, Volo, Arceus, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Scope: Pokémon Legends: Arceus Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links Legends: Arceus battle milestones to their opponents, in the order
-- they are met. A noble Pokémon and Arceus are quelled, not battled
-- (player_side not-a-battle), and come last on their milestone. A battle that
-- is a milestone names it, in the order it is fought there. A battle fought
-- on the way sits on its own step of the route (13_mainline_roadmap_steps),
-- right after the place it is fought at, and leads to the next required
-- milestone.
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
  -- Receive Pokédex: Volo
  (22001, 22, 22008, 220002, 1, 'own-team', NULL, 'At the village''s front gate'),
  -- Jubilife Village, on the way: Akari / Rei
  (22002, 22, 22035, NULL, NULL, 'own-team', NULL, 'On the training grounds, once you are a First Star.'),
  -- Deertrack Path, on the way: Mai
  (22003, 22, 22033, NULL, NULL, 'own-team', NULL, 'She wants to see how you handle Pokémon.'),
  -- Lord Kleavor: Lian
  (22004, 22, 22023, 220003, 1, 'own-team', NULL, 'Lian, Kleavor''s warden'),
  -- Lord Kleavor: Irida
  (22005, 22, 22024, 220003, 2, 'own-team', NULL, 'Irida tests you'),
  -- Lord Kleavor: Kleavor
  (22006, 22, 22001, 220003, 3, 'not-a-battle', NULL, NULL),
  -- Jubilife Village, on the way: Akari / Rei
  (22007, 22, 22035, NULL, NULL, 'own-team', NULL, 'At the front gate, before you leave for the Crimson Mirelands.'),
  -- Golden Lowlands, on the way: Coin
  (22008, 22, 22026, NULL, NULL, 'own-team', NULL, 'At the bandits'' camp by the river, for the Wall Fragment.'),
  -- Solaceon Ruins, on the way: Volo
  (22009, 22, 22008, NULL, NULL, 'own-team', NULL, 'Volo, at the ruins.'),
  -- Lady Lilligant: Hisuian Lilligant
  (22010, 22, 22002, 220004, 1, 'not-a-battle', NULL, NULL),
  -- Lord Arcanine: Irida
  (22011, 22, 22024, 220005, 1, 'own-team', NULL, 'Irida, at the camp where you arrive in the Cobalt Coastlands. You go on even if you lose'),
  -- Lord Arcanine: Clover
  (22012, 22, 22025, 220005, 2, 'own-team', NULL, 'Clover of the Miss Fortune sisters'),
  -- Lord Arcanine: Coin
  (22013, 22, 22026, 220005, 3, 'own-team', NULL, 'Coin of the Miss Fortune sisters'),
  -- Lord Arcanine: Charm
  (22014, 22, 22027, 220005, 4, 'own-team', NULL, 'Charm of the Miss Fortune sisters'),
  -- Lord Arcanine: Hisuian Arcanine
  (22015, 22, 22003, 220005, 5, 'not-a-battle', NULL, NULL),
  -- Jubilife Village, on the way: Adaman
  (22016, 22, 22028, NULL, NULL, 'own-team', NULL, 'Adaman tests you before you leave.'),
  -- Clamberclaw Cliffs, on the way: Ingo
  (22017, 22, 22029, NULL, NULL, 'own-team', NULL, 'Ingo, Sneasler''s warden.'),
  -- Lord Electrode: Melli
  (22018, 22, 22030, 220006, 1, 'own-team', NULL, 'Melli, in front of the arena'),
  -- Lord Electrode: Hisuian Electrode
  (22019, 22, 22004, 220006, 2, 'not-a-battle', NULL, NULL),
  -- Jubilife Village, on the way: Akari / Rei
  (22020, 22, 22035, NULL, NULL, 'own-team', NULL, 'At the front gate, before you leave for the Alabaster Icelands.'),
  -- Avalugg's Legacy, on the way: Gaeric
  (22021, 22, 22034, NULL, NULL, 'own-team', NULL, 'Gaeric, Avalugg''s warden, wants to know your heart.'),
  -- Snowpoint Temple, on the way: Sabi
  (22022, 22, 22031, NULL, NULL, 'own-team', NULL, 'Sabi, on the temple roof.'),
  -- Lord Avalugg: Hisuian Avalugg
  (22023, 22, 22005, 220007, 1, 'not-a-battle', NULL, NULL),
  -- Stone Portal, on the way: Beni
  (22024, 22, 22032, NULL, NULL, 'own-team', NULL, 'Beni bars the way.'),
  -- Commander Kamado: Commander Kamado
  (22025, 22, 22006, 220009, 1, 'own-team', NULL, NULL),
  -- Commander Kamado: Dialga / Palkia
  (22026, 22, 22010, 220009, 2, 'own-team', NULL, 'Comes out of the rift after Kamado''s battle. You catch it.'),
  -- Origin Dialga or Origin Palkia: Origin Dialga / Origin Palkia
  (22027, 22, 22007, 220010, 1, 'not-a-battle', NULL, 'The counterpart, in its Origin Forme.'),
  -- Uxie: Uxie
  (22028, 22, 22012, 220020, 1, 'own-team', NULL, 'Acuity Cavern, Lake Acuity'),
  -- Uxie: Irida
  (22029, 22, 22024, 220020, 2, 'own-team', NULL, 'Irida, at the Pearl Settlement'),
  -- Mesprit: Mesprit
  (22030, 22, 22013, 220021, 1, 'own-team', NULL, 'Verity Cavern, Lake Verity'),
  -- Azelf: Azelf
  (22031, 22, 22014, 220022, 1, 'own-team', NULL, 'Valor Cavern, Lake Valor'),
  -- Azelf: Adaman
  (22032, 22, 22028, 220022, 2, 'own-team', NULL, 'Adaman, at Lake Valor'),
  -- Heatran: Heatran
  (22033, 22, 22015, 220014, 1, 'own-team', NULL, NULL),
  -- Cresselia: Cresselia
  (22034, 22, 22016, 220015, 1, 'own-team', NULL, NULL),
  -- Regigigas: Regigigas
  (22035, 22, 22017, 220016, 1, 'own-team', NULL, NULL),
  -- Volo: Volo
  (22036, 22, 22008, 220011, 1, 'own-team', NULL, NULL),
  -- Volo: Giratina
  (22037, 22, 22011, 220011, 2, 'own-team', NULL, 'Right after Volo''s six Pokémon, twice over'),
  -- Arceus: Arceus
  (22038, 22, 22009, 220012, 1, 'not-a-battle', NULL, NULL),
  -- Manaphy: Manaphy
  (22039, 22, 22018, 220017, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Giratina: Giratina
  (22040, 22, 22011, 220018, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tornadus: Tornadus
  (22041, 22, 22019, 220023, 1, 'own-team', NULL, 'Bonechill Wastes, in a snowstorm. You can skip this battle.'),
  -- Thundurus: Thundurus
  (22042, 22, 22020, 220024, 1, 'own-team', NULL, 'Off the Cobalt Coastlands, in a thunderstorm. You can skip this battle.'),
  -- Landorus: Landorus
  (22043, 22, 22021, 220025, 1, 'own-team', NULL, 'Ramanas Island. You can skip this battle.'),
  -- Enamorus: Enamorus
  (22044, 22, 22022, 220026, 1, 'own-team', NULL, 'Scarlet Bog, after the three. You can skip this battle.');
