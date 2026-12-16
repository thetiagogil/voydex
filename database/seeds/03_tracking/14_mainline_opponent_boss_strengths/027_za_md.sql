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
-- Scope note: Mega Dimension's rogue Megas and Primal legendaries in its Story.
-- ============================================================================
-- File Scope
-- ============================================================================
-- How much stronger each boss is than its plain self, matched to its team row
-- by battle (the boss is the battle's only Pokemon, in slot 1).
-- Table: tracking.mainline_opponent_boss_strengths
-- ============================================================================

WITH bosses (battle_id, hp_multiplier, attack_multiplier, defense_multiplier, special_attack_multiplier, special_defense_multiplier, speed_multiplier, cuts_non_plus_damage, cuts_super_effective_damage) AS (
  VALUES
    -- Rogue Mega Absol Z: Absol (btl_ect_boss_0359_z_01)
    (27002, 20.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Staraptor: Staraptor (btl_ect_boss_0398_01)
    (27005, 20.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Tatsugiri: Tatsugiri (btl_ect_boss_0952_01)
    (27006, 15.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Meowstic: Meowstic (btl_ect_boss_0678_01)
    (27009, 22.0, 1.0, 1.3, 1.0, 1.3, 1.0, TRUE, TRUE),
    -- Rogue Mega Heatran: Heatran (btl_ect_boss_0485_01)
    (27010, 20.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Darkrai: Darkrai (btl_ect_boss_0491_01)
    (27011, 22.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Primal Groudon: Groudon (btl_ect_boss_0383_01)
    (27012, 22.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Primal Kyogre: Kyogre (btl_ect_boss_0382_01)
    (27013, 22.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Rayquaza: Rayquaza (btl_ect_boss_0384_01)
    (27014, 22.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE),
    -- Rogue Mega Zeraora: Zeraora (btl_ect_boss_0807_01)
    (27027, 40.0, 1.0, 1.0, 1.0, 1.0, 1.0, TRUE, TRUE)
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
