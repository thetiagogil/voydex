-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Omega Ruby / Alpha Sapphire, Fossil, Delta Episode, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii.
-- Magma and Aqua Admins (Tabitha, Courtney, Shelly, Matt) and the Brendan / May and
-- Steven partner teams: Bulbapedia's trainer pages, cross-checked with Serebii's Pokéarth
-- where it lists them (Southern Island and the Space Center Grunts are Bulbapedia only).
-- Scope: Pokémon Omega Ruby / Alpha Sapphire Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Omega Ruby / Alpha Sapphire Story battle, in Red / Blue's pattern.
-- The Pokémon League holds its six battles in the order they are fought:
-- Wally in Victory Road, the Elite Four, then Champion Steven. A Gym lists
-- only its own battle, so each Admin is on the beat where he or she is
-- fought. Team Magma's battles are Omega Ruby's and Team Aqua's are Alpha
-- Sapphire's. A battle that is a milestone names it, in the order it is
-- fought there. A battle fought on the way sits on its own step of the route
-- (13_mainline_roadmap_steps), right after the place it is fought at, and
-- leads to the next required milestone.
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
  -- Route 103, on the way: May / Brendan
  (14001, 14, 14015, NULL, NULL, 'own-team', NULL, 'At the north end of the route, before you go back to the lab.'),
  -- Stone Badge: Roxanne
  (14002, 14, 14001, 140003, 1, 'own-team', NULL, NULL),
  -- Knuckle Badge: Brawly
  (14003, 14, 14002, 140004, 1, 'own-team', NULL, NULL),
  -- Route 110, on the way: May / Brendan
  (14004, 14, 14015, NULL, NULL, 'own-team', NULL, 'Near the Trick House. Your rival gives you a Dowsing Machine afterward.'),
  -- Mauville City, on the way: Wally
  (14005, 14, 14016, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Dynamo Badge: Wattson
  (14006, 14, 14003, 140005, 1, 'own-team', NULL, NULL),
  -- Meteor Falls: Tabitha & Grunt
  (14007, 14, 14051, 140036, 1, 'own-team', NULL, 'A Multi Battle with your rival at your side (Omega Ruby)'),
  -- Meteor Falls: Shelly & Grunt
  (14008, 14, 14056, 140036, 2, 'own-team', NULL, 'A Multi Battle with your rival at your side (Alpha Sapphire)'),
  -- Mt. Chimney: Tabitha
  (14009, 14, 14052, 140019, 1, 'own-team', NULL, 'On the glass bridge, before Maxie (Omega Ruby)'),
  -- Mt. Chimney: Maxie
  (14010, 14, 14017, 140019, 2, 'own-team', NULL, 'At the crater (Omega Ruby)'),
  -- Mt. Chimney: Shelly
  (14011, 14, 14057, 140019, 3, 'own-team', NULL, 'On the glass bridge, before Archie (Alpha Sapphire)'),
  -- Mt. Chimney: Archie
  (14012, 14, 14018, 140019, 4, 'own-team', NULL, 'At the crater (Alpha Sapphire)'),
  -- Heat Badge: Flannery
  (14013, 14, 14004, 140007, 1, 'own-team', NULL, NULL),
  -- Balance Badge: Norman
  (14014, 14, 14005, 140008, 1, 'own-team', NULL, NULL),
  -- Southern Island: Courtney & Grunt
  (14015, 14, 14053, 140037, 1, 'own-team', NULL, 'A Multi Battle with Steven at your side (Omega Ruby)'),
  -- Southern Island: Matt & Grunt
  (14016, 14, 14058, 140037, 2, 'own-team', NULL, 'A Multi Battle with Steven at your side (Alpha Sapphire)'),
  -- Weather Institute: Tabitha
  (14017, 14, 14052, 140038, 1, 'own-team', NULL, 'Weather Institute 2F (Omega Ruby)'),
  -- Weather Institute: Shelly
  (14018, 14, 14057, 140038, 2, 'own-team', NULL, 'Weather Institute 2F (Alpha Sapphire)'),
  -- Route 119, on the way: May / Brendan
  (14019, 14, 14015, NULL, NULL, 'own-team', NULL, 'Past the Weather Institute. Your rival gives you HM02 Fly afterward.'),
  -- Feather Badge: Winona
  (14020, 14, 14006, 140009, 1, 'own-team', NULL, NULL),
  -- Mt. Pyre: Courtney
  (14021, 14, 14054, 140039, 1, 'own-team', NULL, 'At the summit, after Maxie leaves with the orb (Omega Ruby)'),
  -- Mt. Pyre: Matt
  (14022, 14, 14059, 140039, 2, 'own-team', NULL, 'At the summit, after Archie leaves with the orb (Alpha Sapphire)'),
  -- Team Magma or Aqua Hideout: May / Brendan
  (14023, 14, 14015, 140040, 1, 'own-team', NULL, 'In front of the Lilycove Department Store. You can skip this battle.'),
  -- Team Magma or Aqua Hideout: Courtney
  (14024, 14, 14054, 140040, 2, 'own-team', NULL, 'Team Magma Hideout, by the submarine (Omega Ruby)'),
  -- Team Magma or Aqua Hideout: Matt
  (14025, 14, 14059, 140040, 3, 'own-team', NULL, 'Team Aqua Hideout, by the submarine (Alpha Sapphire)'),
  -- Mind Badge: Tate & Liza
  (14026, 14, 14007, 140010, 1, 'own-team', NULL, NULL),
  -- Seafloor Cavern: Maxie
  (14027, 14, 14017, 140020, 1, 'own-team', NULL, 'Deepest chamber (Omega Ruby)'),
  -- Seafloor Cavern: Archie
  (14028, 14, 14018, 140020, 2, 'own-team', NULL, 'Deepest chamber (Alpha Sapphire)'),
  -- Cave of Origin: Groudon
  (14029, 14, 14019, 140033, 1, 'own-team', NULL, 'Primal Groudon (Omega Ruby)'),
  -- Cave of Origin: Kyogre
  (14030, 14, 14020, 140033, 2, 'own-team', NULL, 'Primal Kyogre (Alpha Sapphire)'),
  -- Rain Badge: Wallace
  (14031, 14, 14008, 140011, 1, 'own-team', NULL, NULL),
  -- Regirock: Regirock
  (14032, 14, 14023, 140042, 1, 'own-team', NULL, 'Desert Ruins (Route 111). You can skip this battle.'),
  -- Regice: Regice
  (14033, 14, 14024, 140043, 1, 'own-team', NULL, 'Island Cave (Route 105). You can skip this battle.'),
  -- Registeel: Registeel
  (14034, 14, 14025, 140044, 1, 'own-team', NULL, 'Ancient Tomb (Route 120). You can skip this battle.'),
  -- Victory Road, on the way: Wally
  (14035, 14, 14016, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Sidney
  (14036, 14, 14009, 140016, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Phoebe
  (14037, 14, 14010, 140016, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Glacia
  (14038, 14, 14011, 140016, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Drake
  (14039, 14, 14012, 140016, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Steven
  (14040, 14, 14013, 140016, 5, 'own-team', NULL, NULL),
  -- Delta Episode: Courtney
  (14041, 14, 14054, 140018, 1, 'own-team', NULL, 'In front of Wally''s house in Petalburg City (Omega Ruby)'),
  -- Delta Episode: Matt
  (14042, 14, 14059, 140018, 2, 'own-team', NULL, 'In front of Wally''s house in Petalburg City (Alpha Sapphire)'),
  -- Delta Episode: Zinnia
  (14043, 14, 14014, 140018, 3, 'own-team', NULL, 'Granite Cave, by the wall painting'),
  -- Delta Episode: Courtney & Grunt
  (14044, 14, 14053, 140018, 4, 'own-team', NULL, 'Mossdeep Space Center, a Multi Battle with Steven at your side (Omega Ruby)'),
  -- Delta Episode: Matt & Grunt
  (14045, 14, 14058, 140018, 5, 'own-team', NULL, 'Mossdeep Space Center, a Multi Battle with Steven at your side (Alpha Sapphire)'),
  -- Delta Episode: Wallace
  (14046, 14, 14008, 140018, 6, 'own-team', NULL, 'Route 131, at the foot of the Sky Pillar'),
  -- Delta Episode: Rayquaza
  (14047, 14, 14021, 140018, 7, 'own-team', NULL, 'Sky Pillar summit. You have to catch it.'),
  -- Delta Episode: Zinnia
  (14048, 14, 14014, 140018, 8, 'own-team', NULL, 'Sky Pillar summit, right after Rayquaza'),
  -- Delta Episode: Deoxys
  (14049, 14, 14022, 140018, 9, 'own-team', NULL, 'In space, once Mega Rayquaza has broken the meteoroid'),
  -- Delta Episode: May / Brendan
  (14050, 14, 14015, 140018, 10, 'own-team', NULL, 'Route 103, after the Delta Episode'),
  -- Heatran: Heatran
  (14051, 14, 14026, 140022, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Ho-Oh or Lugia: Ho-Oh
  (14052, 14, 14027, 140023, 1, 'own-team', NULL, 'At the end of the upper beam (Omega Ruby). You can skip this battle.'),
  -- Ho-Oh or Lugia: Lugia
  (14053, 14, 14028, 140023, 2, 'own-team', NULL, 'In the underwater control room (Alpha Sapphire). You can skip this battle.'),
  -- Cresselia: Cresselia
  (14054, 14, 14029, 140024, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Tornadus or Thundurus: Tornadus
  (14055, 14, 14030, 140045, 1, 'own-team', NULL, 'With a Castform (Omega Ruby). You can skip this battle.'),
  -- Tornadus or Thundurus: Thundurus
  (14056, 14, 14031, 140045, 2, 'own-team', NULL, 'With a Castform (Alpha Sapphire). You can skip this battle.'),
  -- Landorus: Landorus
  (14057, 14, 14032, 140046, 1, 'own-team', NULL, 'With Tornadus and Thundurus. You can skip this battle.'),
  -- Regigigas: Regigigas
  (14058, 14, 14033, 140026, 1, 'own-team', NULL, 'Regice''s chamber. You can skip this battle.'),
  -- Raikou: Raikou
  (14059, 14, 14034, 140047, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Entei: Entei
  (14060, 14, 14035, 140048, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Suicune: Suicune
  (14061, 14, 14036, 140049, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Uxie: Uxie
  (14062, 14, 14037, 140050, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Mesprit: Mesprit
  (14063, 14, 14038, 140051, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Azelf: Azelf
  (14064, 14, 14039, 140052, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Palkia or Dialga: Palkia
  (14065, 14, 14040, 140053, 1, 'own-team', NULL, 'With the lake trio (Omega Ruby). You can skip this battle.'),
  -- Palkia or Dialga: Dialga
  (14066, 14, 14041, 140053, 2, 'own-team', NULL, 'With the lake trio (Alpha Sapphire). You can skip this battle.'),
  -- Giratina: Giratina
  (14067, 14, 14042, 140054, 1, 'own-team', NULL, 'With Dialga and Palkia. You can skip this battle.'),
  -- Cobalion: Cobalion
  (14068, 14, 14043, 140055, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Terrakion: Terrakion
  (14069, 14, 14044, 140056, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Virizion: Virizion
  (14070, 14, 14045, 140057, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Reshiram or Zekrom: Reshiram
  (14071, 14, 14046, 140031, 1, 'own-team', NULL, '(Omega Ruby) You can skip this battle.'),
  -- Reshiram or Zekrom: Zekrom
  (14072, 14, 14047, 140031, 2, 'own-team', NULL, '(Alpha Sapphire) You can skip this battle.'),
  -- Kyurem: Kyurem
  (14073, 14, 14048, 140032, 1, 'own-team', NULL, 'You can skip this battle.');
