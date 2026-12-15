-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, and Platinum pages.
-- Cross-check: Pokémon Platinum source page.
-- Legendary encounters: Serebii, cross-checked with Pokémon Database and the pret disassemblies.
-- Galactic Commanders (Mars, Jupiter, Saturn): the pret pokeplatinum trainer data,
-- which names each battle's place, cross-checked with Bulbapedia's trainer pages.
-- Scope: Pokémon Platinum Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Platinum Story battle, in Red / Blue's pattern. The Pokémon League
-- holds its six battles in the order they are fought: Barry in the lobby, the
-- Elite Four, then Champion Cynthia. A Gym lists only its own battle, so each
-- Commander is on the beat where she or he is fought. A battle that is a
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
  -- Choose Starter: Barry
  (9001, 9, 9014, 90001, 1, 'own-team', NULL, 'Right after you both pick.'),
  -- Route 203, on the way: Barry
  (9002, 9, 9014, NULL, NULL, 'own-team', NULL, 'Just outside Jubilife City, on your way to Oreburgh Gate.'),
  -- Coal Badge: Roark
  (9003, 9, 9001, 90003, 1, 'own-team', NULL, NULL),
  -- Valley Windworks: Mars
  (9004, 9, 9028, 90028, 1, 'own-team', NULL, 'Valley Windworks, the back room'),
  -- Forest Badge: Gardenia
  (9005, 9, 9002, 90004, 1, 'own-team', NULL, NULL),
  -- Team Galactic Eterna Building: Jupiter
  (9006, 9, 9029, 90029, 1, 'own-team', NULL, 'Team Galactic Eterna Building, top floor'),
  -- Relic Badge: Fantina
  (9007, 9, 9003, 90005, 1, 'own-team', NULL, NULL),
  -- Hearthome City, on the way: Barry
  (9008, 9, 9014, NULL, NULL, 'own-team', NULL, 'At the gate to Route 209, after the Relic Badge.'),
  -- Cobble Badge: Maylene
  (9009, 9, 9004, 90006, 1, 'own-team', NULL, NULL),
  -- Pastoria City, on the way: Barry
  (9010, 9, 9014, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Fen Badge: Crasher Wake
  (9011, 9, 9005, 90007, 1, 'own-team', NULL, NULL),
  -- Celestic Town: Cyrus
  (9012, 9, 9015, 90017, 1, 'own-team', NULL, 'Inside the Celestic Town ruins'),
  -- Canalave City, on the way: Barry
  (9013, 9, 9014, NULL, NULL, 'own-team', NULL, 'On the drawbridge.'),
  -- Mine Badge: Byron
  (9014, 9, 9006, 90008, 1, 'own-team', NULL, NULL),
  -- Lake Valor: Saturn
  (9015, 9, 9030, 90030, 1, 'own-team', NULL, 'Valor Cavern'),
  -- Lake Verity: Mars
  (9016, 9, 9028, 90031, 1, 'own-team', NULL, 'By the water, where she has cornered the professor''s assistant'),
  -- Icicle Badge: Candice
  (9017, 9, 9007, 90009, 1, 'own-team', NULL, NULL),
  -- Team Galactic HQ: Cyrus
  (9018, 9, 9015, 90018, 1, 'own-team', NULL, 'Team Galactic HQ, Cyrus''s office'),
  -- Team Galactic HQ: Saturn
  (9019, 9, 9030, 90018, 2, 'own-team', NULL, 'Team Galactic HQ, the laboratory'),
  -- Spear Pillar, on the way: Mars & Jupiter
  (9020, 9, 9031, NULL, NULL, 'own-team', NULL, 'A Multi Battle with Barry at your side'),
  -- Distortion World: Cyrus
  (9021, 9, 9015, 90019, 1, 'own-team', NULL, 'Deep in the Distortion World'),
  -- Distortion World: Giratina
  (9022, 9, 9016, 90019, 2, 'own-team', NULL, 'After Cyrus, in its Origin Forme'),
  -- Beacon Badge: Volkner
  (9023, 9, 9008, 90010, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Barry
  (9024, 9, 9014, 90015, 1, 'own-team', NULL, 'In the lobby, before the Elite Four''s door'),
  -- Pokémon League: Aaron
  (9025, 9, 9009, 90015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bertha
  (9026, 9, 9010, 90015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Flint
  (9027, 9, 9011, 90015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lucian
  (9028, 9, 9012, 90015, 5, 'own-team', NULL, NULL),
  -- Pokémon League: Cynthia
  (9029, 9, 9013, 90015, 6, 'own-team', NULL, NULL),
  -- Stark Mountain: Barry
  (9030, 9, 9014, 90020, 1, 'own-team', NULL, 'In the Survival Area. You can skip this battle.'),
  -- Stark Mountain: Mars
  (9031, 9, 9028, 90020, 2, 'own-team', NULL, 'Stark Mountain, entrance chamber'),
  -- Stark Mountain: Jupiter
  (9032, 9, 9029, 90020, 3, 'own-team', NULL, 'Stark Mountain, entrance chamber, right after Mars'),
  -- Heatran: Heatran
  (9033, 9, 9020, 90033, 1, 'own-team', NULL, 'Stark Mountain, the room where Charon was arrested. You can skip this battle.'),
  -- Uxie: Uxie
  (9034, 9, 9017, 90034, 1, 'own-team', NULL, 'Acuity Cavern, Lake Acuity. You can skip this battle.'),
  -- Azelf: Azelf
  (9035, 9, 9018, 90035, 1, 'own-team', NULL, 'Valor Cavern, Lake Valor. You can skip this battle.'),
  -- Roaming Mesprit: Mesprit
  (9036, 9, 9019, 90032, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it in Verity Cavern. You can skip this battle.'),
  -- Roaming Cresselia: Cresselia
  (9037, 9, 9021, 90022, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it on Fullmoon Island. You can skip this battle.'),
  -- Regigigas: Regigigas
  (9038, 9, 9022, 90023, 1, 'own-team', NULL, 'Snowpoint Temple B5F. You can skip this battle.'),
  -- Dialga: Dialga
  (9039, 9, 9023, 90036, 1, 'own-team', NULL, 'The blue rift, with the Adamant Orb. You can skip this battle.'),
  -- Palkia: Palkia
  (9040, 9, 9024, 90037, 1, 'own-team', NULL, 'The pink rift, with the Lustrous Orb. You can skip this battle.'),
  -- Roaming Articuno: Articuno
  (9041, 9, 9025, 90025, 1, 'own-team', NULL, 'Roams Sinnoh. You can skip this battle.'),
  -- Roaming Zapdos: Zapdos
  (9042, 9, 9026, 90026, 1, 'own-team', NULL, 'Roams Sinnoh. You can skip this battle.'),
  -- Roaming Moltres: Moltres
  (9043, 9, 9027, 90027, 1, 'own-team', NULL, 'Roams Sinnoh. You can skip this battle.');
