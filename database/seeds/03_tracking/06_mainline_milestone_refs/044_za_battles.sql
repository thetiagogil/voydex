-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Pokémon Legends: Z-A, Z-A Royale, Rogue Mega Evolution, Zygarde, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Zygarde's story levels: 10% Forme Lv. 33 is confirmed by one source only; Lv. 57 at Jacinthe's tournament is cross-checked with Thonky.
-- L's only battle (Main Mission 42) and Rogue Mega Absol: Bulbapedia, cross-checked with Nintendo Life and Deltia's Gaming.
-- Promotion matches and Jacinthe's tournament rounds: Bulbapedia Z-A Royale and trainer pages, cross-checked with Serebii, Thonky and Nintendo Life.
-- Rogue Megas of Main Missions 11 to 34 and their partners: Bulbapedia Rogue Mega Evolution page,
-- places cross-checked with Serebii's Mega Stone locations.
-- Scope: Pokémon Legends: Z-A Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links Legends: Z-A's battle milestones to their opponents, in the order
-- they are fought. A battle that is a milestone names it, in the order it is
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
  -- Join Team MZ: Taunie / Urbain
  (26001, 26, 26001, 260003, 1, 'own-team', NULL, 'In front of the hotel'),
  -- Reach Rank Y: Zach
  (26002, 26, 26007, 260013, 1, 'own-team', NULL, NULL),
  -- Looker Bureau, on the way: Emma
  (26003, 26, 26034, NULL, NULL, 'own-team', NULL, 'Main Mission 5. She shows you what Mega Evolution is.'),
  -- Reach Rank X: Yvon
  (26004, 26, 26008, 260014, 1, 'own-team', NULL, NULL),
  -- Hotel Z, on the way: Naveen
  (26005, 26, 26033, NULL, NULL, 'own-team', NULL, 'In front of the hotel (Main Mission 7).'),
  -- Reach Rank W: Xavi
  (26006, 26, 26009, 260015, 1, 'own-team', NULL, NULL),
  -- Hotel Z, on the way: Lida
  (26007, 26, 26032, NULL, NULL, 'own-team', NULL, 'In the empty lot in the back streets where she practises (Main Mission 8).'),
  -- Reach Rank V: Rintaro
  (26008, 26, 26010, 260016, 1, 'own-team', NULL, NULL),
  -- Jaune Sector 6, on the way: Rogue Mega Absol
  (26009, 26, 26002, NULL, NULL, 'lent-pokemon', NULL, 'On the rooftops. You battle with AZ''s Lucario.'),
  -- Rogue Mega Absol: Taunie / Urbain
  (26010, 26, 26001, 260005, 1, 'own-team', NULL, 'In front of the hotel, the next morning'),
  -- Reach Rank F: Vinnie
  (26011, 26, 26011, 260017, 1, 'own-team', NULL, 'On the battle court by the building. His Drampa Mega Evolves'),
  -- Rogue Mega Slowbro: Rogue Mega Slowbro
  (26012, 26, 26017, 260022, 1, 'own-team', NULL, 'Taunie or Urbain fights beside you'),
  -- Rogue Mega Camerupt: Rogue Mega Camerupt
  (26013, 26, 26018, 260023, 1, 'own-team', NULL, 'Lida fights beside you'),
  -- Rogue Mega Victreebel: Rogue Mega Victreebel
  (26014, 26, 26019, 260024, 1, 'own-team', NULL, 'Naveen fights beside you'),
  -- Hotel Z, on the way: Zygarde
  (26015, 26, 26004, NULL, NULL, 'own-team', NULL, 'Outside the hotel, after the first three Rogue Mega Evolutions.'),
  -- Hotel Z, on the way: Naveen
  (26016, 26, 26033, NULL, NULL, 'own-team', NULL, 'He battles you before he tells you what he knows about Canari (Main Mission 14).'),
  -- Reach Rank E: Tarragon
  (26017, 26, 26035, 260018, 1, 'own-team', NULL, 'In the garage, after you win the Canari Quiz Whiz Contest. His Excadrill Mega Evolves.'),
  -- Reach Rank E: Canari
  (26018, 26, 26012, 260018, 2, 'own-team', NULL, 'Her Eelektross Mega Evolves'),
  -- Rogue Mega Beedrill: Rogue Mega Beedrill
  (26019, 26, 26020, 260025, 1, 'own-team', NULL, 'Taunie or Urbain fights beside you'),
  -- Rogue Mega Hawlucha: Rogue Mega Hawlucha
  (26020, 26, 26021, 260026, 1, 'own-team', NULL, 'Lida fights beside you'),
  -- Rogue Mega Banette: Rogue Mega Banette
  (26021, 26, 26022, 260027, 1, 'own-team', NULL, 'Naveen fights beside you'),
  -- Reach Rank D: Gwynn
  (26022, 26, 26036, 260019, 1, 'own-team', NULL, 'In the deepest part of the sewers, before Ivor''s match. Her Chandelure Mega Evolves.'),
  -- Reach Rank D: Ivor
  (26023, 26, 26013, 260019, 2, 'own-team', NULL, 'His Falinks Mega Evolves'),
  -- Rust Syndicate Office, on the way: Philippe
  (26024, 26, 26037, NULL, NULL, 'own-team', NULL, 'In front of the office (Main Mission 20). His Skarmory Mega Evolves.'),
  -- Rogue Mega Mawile: Rogue Mega Mawile
  (26025, 26, 26023, 260028, 1, 'own-team', NULL, 'Taunie or Urbain fights beside you'),
  -- Rogue Mega Barbaracle: Rogue Mega Barbaracle
  (26026, 26, 26024, 260029, 1, 'own-team', NULL, 'Lida fights beside you'),
  -- Rogue Mega Ampharos: Gwynn
  (26027, 26, 26036, 260030, 1, 'own-team', NULL, 'On your way to the Ampharos. She wants to avenge Canari''s loss. Her Chandelure Mega Evolves.'),
  -- Rogue Mega Ampharos: Rogue Mega Ampharos
  (26028, 26, 26025, 260030, 2, 'own-team', NULL, 'Naveen fights beside you'),
  -- Reach Rank C: Corbeau
  (26029, 26, 26014, 260020, 1, 'own-team', NULL, 'His Scolipede Mega Evolves'),
  -- Hotel Z, on the way: Lida
  (26030, 26, 26032, NULL, NULL, 'own-team', NULL, 'On the battle court in Vert Sector 4, with her new Mega Ring (Main Mission 25).'),
  -- Hotel Z, on the way: Naveen
  (26031, 26, 26033, NULL, NULL, 'own-team', NULL, 'On the battle court in Vert Sector 4, right after Lida. His Scrafty Mega Evolves.'),
  -- Rogue Mega Froslass: Rogue Mega Froslass
  (26032, 26, 26026, 260031, 1, 'own-team', NULL, 'Naveen fights beside you'),
  -- Rogue Mega Altaria: Rogue Mega Altaria
  (26033, 26, 26027, 260032, 1, 'own-team', NULL, 'Lida fights beside you'),
  -- Rogue Mega Venusaur: Rogue Mega Venusaur
  (26034, 26, 26028, 260033, 1, 'own-team', NULL, 'Taunie or Urbain fights beside you'),
  -- Hotel Z, on the way: Lebanne
  (26035, 26, 26038, NULL, NULL, 'own-team', NULL, 'At Hotel Z, sent by Jacinthe to press Team MZ into her tournament (Main Mission 26). Her Dragalge Mega Evolves.'),
  -- Reach Rank B: Canari
  (26036, 26, 26012, 260006, 1, 'own-team', NULL, 'Hotel Richissime, round 1 of Jacinthe''s tournament (Main Mission 30)'),
  -- Reach Rank B: Ivor
  (26037, 26, 26013, 260006, 2, 'own-team', NULL, 'Hotel Richissime, round 2 of Jacinthe''s tournament (Main Mission 30)'),
  -- Reach Rank B: Corbeau
  (26038, 26, 26014, 260006, 3, 'own-team', NULL, 'Hotel Richissime, the semifinal of Jacinthe''s tournament (Main Mission 30)'),
  -- Reach Rank B: Zygarde
  (26039, 26, 26004, 260006, 4, 'own-team', NULL, 'Hotel Richissime, when L brings Zygarde to Jacinthe''s tournament (Main Mission 30, before the final)'),
  -- Reach Rank B: Jacinthe
  (26040, 26, 26015, 260006, 5, 'own-team', NULL, 'Hotel Richissime, the tournament final and promotion match (Main Mission 30). Her Clefable Mega Evolves.'),
  -- Rogue Mega Dragonite: Rogue Mega Dragonite
  (26041, 26, 26029, 260034, 1, 'own-team', NULL, 'Taunie or Urbain fights beside you'),
  -- Rogue Mega Tyranitar: Rogue Mega Tyranitar
  (26042, 26, 26030, 260035, 1, 'own-team', NULL, 'Naveen fights beside you'),
  -- Rogue Mega Starmie: Philippe
  (26043, 26, 26037, 260036, 1, 'own-team', NULL, 'He blocks your way to the Starmie and battles you himself. His Skarmory Mega Evolves.'),
  -- Rogue Mega Starmie: Rogue Mega Starmie
  (26044, 26, 26031, 260036, 2, 'own-team', NULL, 'Lida fights beside you'),
  -- Looker Bureau, on the way: Emma
  (26045, 26, 26034, NULL, NULL, 'own-team', NULL, 'She tells you what she knows about Grisham if you win. Her Malamar Mega Evolves.'),
  -- Reach Rank A: Griselle
  (26046, 26, 26039, 260021, 1, 'own-team', NULL, 'Outside Lysandre Café, before you go in. Her Pyroar Mega Evolves.'),
  -- Reach Rank A: Grisham
  (26047, 26, 26016, 260021, 2, 'own-team', NULL, 'After the labs. His Charizard Mega Evolves into Mega Charizard X'),
  -- Stop the Ange Crisis: Taunie / Urbain
  (26048, 26, 26001, 260008, 1, 'own-team', NULL, 'In front of Prism Tower'),
  -- Stop the Ange Crisis: Rogue Mega Gengar
  (26049, 26, 26040, 260008, 2, 'own-team', NULL, 'On Vernal Avenue, with Lida and Naveen fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Heracross
  (26050, 26, 26041, 260008, 3, 'own-team', NULL, 'On Vernal Avenue, with Lida and Naveen fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Kangaskhan
  (26051, 26, 26042, 260008, 4, 'own-team', NULL, 'On Vert Street, with Ivor and Gwynn fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Pidgeot
  (26052, 26, 26043, 260008, 5, 'own-team', NULL, 'On Vert Street, with Ivor and Gwynn fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Garchomp
  (26053, 26, 26044, 260008, 6, 'own-team', NULL, 'On Vert Street, with Ivor and Gwynn fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Blastoise
  (26054, 26, 26045, 260008, 7, 'own-team', NULL, 'On Jaune Street, with Canari fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Steelix
  (26055, 26, 26046, 260008, 8, 'own-team', NULL, 'On Jaune Street, with Canari fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Aggron
  (26056, 26, 26047, 260008, 9, 'own-team', NULL, 'In Jaune Sector 3, with Lebanne fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Salamence
  (26057, 26, 26048, 260008, 10, 'own-team', NULL, 'In Jaune Sector 3, with Lebanne fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Gardevoir
  (26058, 26, 26049, 260008, 11, 'own-team', NULL, 'At the Galerie de la Lune, with Corbeau fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Gallade
  (26059, 26, 26050, 260008, 12, 'own-team', NULL, 'At the Galerie de la Lune, with Corbeau fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Alakazam
  (26060, 26, 26051, 260008, 13, 'own-team', NULL, 'In Magenta Sector 2, with Griselle and Grisham fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Aerodactyl
  (26061, 26, 26052, 260008, 14, 'own-team', NULL, 'In Magenta Sector 2, with Griselle and Grisham fighting beside you.'),
  -- Stop the Ange Crisis: Rogue Mega Metagross
  (26062, 26, 26053, 260008, 15, 'own-team', NULL, 'In Magenta Sector 2, with Griselle and Grisham fighting beside you.'),
  -- Xerneas: Xerneas
  (26063, 26, 26005, 260010, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Yveltal: Yveltal
  (26064, 26, 26006, 260011, 1, 'own-team', NULL, 'On the roof of the Galerie de la Lune. You can skip this battle.'),
  -- Zygarde: Lysandre
  (26065, 26, 26003, 260012, 1, 'own-team', NULL, 'At Hotel Z, where he battles you as L'),
  -- Zygarde: Zygarde
  (26066, 26, 26004, 260012, 2, 'own-team', NULL, 'Beneath Prism Tower. You can skip this battle.');
