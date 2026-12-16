-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Pokemon Legends: Z-A game data, its boss encounter table
-- (StrengthenValue, HP|Atk|Def|SpA|SpD|Spe in tenths, so 220 is 22x), read
-- through a public spreadsheet of the decoded boss data ("LZA Boss Battles").
-- Damage cuts: a public disassembly of the game's damage formula (version
-- 1.0.3): 0.3x from moves that aren't Plus Moves in the rogue Mega arena, a
-- further 0.63x from 4x or 8x hits for arena rogue Megas and Zygarde, and
-- neither for the endgame rogue Megas fought around the city.
-- Cross-check: Bulbapedia Rogue Mega Evolution (several times their HP,
-- greatly reduced damage from moves that aren't Plus Moves, a few with higher
-- other stats). It gives no numbers.
-- Scope note: Legends: Z-A's rogue Megas and the final Zygarde.
-- ============================================================================
-- File Scope
-- ============================================================================
-- How much stronger each boss is than its plain self, matched to its team row
-- by battle (the boss is the battle's only Pokemon, in slot 1).
-- Table: tracking.mainline_opponent_boss_strengths
-- ============================================================================

WITH bosses (battle_id, hp_multiplier, attack_multiplier, defense_multiplier, special_attack_multiplier, special_defense_multiplier, speed_multiplier, cuts_non_plus_damage, cuts_super_effective_damage) AS (
  VALUES
    -- Rogue Mega Absol: Absol (btl_ect_boss_0359_01)
    (26009, 22.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Slowbro: Slowbro (btl_ect_boss_0080_01)
    (26012, 11.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Camerupt: Camerupt (btl_ect_boss_0323_01)
    (26013, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Victreebel: Victreebel (btl_ect_boss_0071_01)
    (26014, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Beedrill: Beedrill (btl_ect_boss_0015_01)
    (26019, 20.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Hawlucha: Hawlucha (btl_ect_boss_0701_01)
    (26020, 13.0, 1.0, 1.0, 1.3, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Banette: Banette (btl_ect_boss_0354_01)
    (26021, 13.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Mawile: Mawile (btl_ect_boss_0303_01)
    (26025, 14.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Barbaracle: Barbaracle (btl_ect_boss_0689_01)
    (26026, 14.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Ampharos: Ampharos (btl_ect_boss_0181_01)
    (26028, 14.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Froslass: Froslass (btl_ect_boss_0478_01)
    (26032, 18.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Altaria: Altaria (btl_ect_boss_0334_01)
    (26033, 14.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Venusaur: Venusaur (btl_ect_boss_0003_01)
    (26034, 18.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Dragonite: Dragonite (btl_ect_boss_0149_01)
    (26041, 16.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Tyranitar: Tyranitar (btl_ect_boss_0448_01)
    (26042, 16.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Starmie: Starmie (btl_ect_boss_0009_01)
    (26044, 18.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Zygarde, the final battle: its three phases in a row (btl_ect_boss_0718_01 to 03), HP added up, other stats the highest of the three
    (26066, 34.0, 2.0, 1.0, 2.0, 1.0, 1.0, FALSE, TRUE),
    -- Rogue Mega Gengar: Gengar (m09_mega_00_01)
    (26049, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Heracross: Heracross (m09_mega_00_02)
    (26050, 10.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Kangaskhan: Kangaskhan (m09_mega_01_01)
    (26051, 8.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Pidgeot: Pidgeot (m09_mega_01_02)
    (26052, 8.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Garchomp: Garchomp (m09_mega_01_03)
    (26053, 6.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Blastoise: Blastoise (m09_mega_02_01)
    (26054, 10.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Steelix: Steelix (m09_mega_02_02)
    (26055, 6.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Aggron: Aggron (m09_mega_03_02)
    (26056, 6.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Salamence: Salamence (m09_mega_03_01)
    (26057, 6.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Gardevoir: Gardevoir (m09_mega_04_01)
    (26058, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Gallade: Gallade (m09_mega_04_02)
    (26059, 10.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Alakazam: Alakazam (m09_mega_05_03)
    (26060, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Aerodactyl: Aerodactyl (m09_mega_05_02)
    (26061, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE),
    -- Rogue Mega Metagross: Metagross (m09_mega_05_01)
    (26062, 12.0, 1.0, 1.0, 1.0, 1.0, 1.0, FALSE, FALSE)
)
INSERT INTO tracking.mainline_opponent_boss_strengths (team_member_id, hp_multiplier, attack_multiplier, defense_multiplier, special_attack_multiplier, special_defense_multiplier, speed_multiplier, cuts_non_plus_damage, cuts_super_effective_damage)
SELECT
  members.id,
  bosses.hp_multiplier,
  bosses.attack_multiplier,
  bosses.defense_multiplier,
  bosses.special_attack_multiplier,
  bosses.special_defense_multiplier,
  bosses.speed_multiplier,
  bosses.cuts_non_plus_damage,
  bosses.cuts_super_effective_damage
FROM bosses
LEFT JOIN tracking.mainline_opponent_team_members AS members
  ON members.battle_id = bosses.battle_id
  AND members.ally_opponent_id IS NULL
  AND members.slot = 1;
