-- ============================================================================
-- Source
-- ============================================================================
-- Fixed encounters (legendaries and other one-off Pokémon): the game's
-- data-mined encounter table; where it sets no moves, the game's default from
-- its own level-up learnset. Cross-checked with Serebii and Bulbapedia.
-- Fixed encounters, totems, Titans, story bosses and trainers the sources
-- above leave out: Serebii, Bulbapedia and PokéWiki, kept where two agree;
-- where they disagree or only one covers it, Bulbapedia, then Serebii.
-- Rogue Megas of Hyperspace Missions 1, 3, 6 and 8: the moves the game's
-- data-mined encounter table gives the Pokémon you catch.
-- Pokémon no source confirms are left without moves (Voydex reads their types).
-- Special Scan legendaries, Zeraora and Magearna (#115 audit): Bulbapedia's event list, cross-checked with Serebii.
-- Naveen, Lida, Emma, Tarragon, Gwynn, Philippe, Lebanne and Griselle's Story
-- battles, Korrina's test and the two Hyperspace Multi Battles: Bulbapedia's
-- trainer pages only (team, levels, held Mega Stones and moves). The Multi
-- Battle teams are stored at their lower level and list two moves each.
-- Scope: Legends: Z-A: Mega Dimension Story battle opponents' moves.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The moves of each Legends: Z-A: Mega Dimension opponent's Pokémon in each Story battle, by
-- slot, matched to its team row by battle, opponent, game, choice, variant
-- and team slot.
-- ============================================================================

WITH team_moves (battle_id, game_id, decision_milestone_id, decision_option_slug, variant_slug, member_slot, move_ids) AS (
  VALUES
    -- Darkrai: Mega Darkrai Lv. 85: Dark Void, Future Sight, Dream Eater, Snarl
    (27011, NULL, NULL, NULL, NULL, 1, ARRAY[464, 248, 138, 555]),
    -- Groudon: Primal Groudon Lv. 80: Precipice Blades, Fire Blast, Solar Beam, Scorching Sands
    (27012, NULL, NULL, NULL, NULL, 1, ARRAY[619, 126, 76, 815]),
    -- Kyogre: Primal Kyogre Lv. 80: Origin Pulse, Ice Beam, Surf, Thunder
    (27013, NULL, NULL, NULL, NULL, 1, ARRAY[618, 58, 57, 87]),
    -- Rayquaza: Mega Rayquaza Lv. 85: Dragon Ascent, Hyper Voice, Meteor Beam, Outrage
    (27014, NULL, NULL, NULL, NULL, 1, ARRAY[620, 304, 800, 200]),
    -- Heatran: Mega Heatran Lv. 80: Magma Storm, Flash Cannon, Bulldoze, Overheat
    (27010, NULL, NULL, NULL, NULL, 1, ARRAY[463, 430, 523, 315]),
    -- Genesect: Genesect Lv. 60: Techno Blast, Flash Cannon, Lunge, Bug Buzz
    (27015, NULL, NULL, NULL, NULL, 1, ARRAY[546, 430, 679, 405]),
    -- Marshadow: Marshadow Lv. 80: Spectral Thief, Close Combat, Shadow Punch, Shadow Sneak
    (27016, NULL, NULL, NULL, NULL, 1, ARRAY[712, 370, 325, 425]),
    -- Meltan: Meltan Lv. 70: Flash Cannon, Brutal Swing, Acid Armor, Thunder Wave
    (27017, NULL, NULL, NULL, NULL, 1, ARRAY[430, 693, 151, 86]),
    -- Volcanion: Volcanion Lv. 80: Steam Eruption, Hydro Pump, Haze, Overheat
    (27018, NULL, NULL, NULL, NULL, 1, ARRAY[592, 56, 114, 315]),
    -- Hoopa: Hoopa (Unbound) Lv. 80: Hyperspace Hole, Psychic, Nasty Plot, Phantom Force
    (27019, NULL, NULL, NULL, NULL, 1, ARRAY[593, 94, 417, 566]),
    -- Rogue Mega Absol Z: Mega Absol Z Lv. 75: Knock Off, Night Slash, Snarl, Shadow Sneak
    (27002, NULL, NULL, NULL, NULL, 1, ARRAY[282, 400, 555, 425]),
    -- Rogue Mega Staraptor: Mega Staraptor Lv. 75: Focus Blast, Dual Wingbeat, Double-Edge, Close Combat
    (27005, NULL, NULL, NULL, NULL, 1, ARRAY[411, 814, 38, 370]),
    -- Rogue Mega Tatsugiri: Mega Tatsugiri Lv. 75: Waterfall, Ice Beam, Dragon Rush, Whirlpool
    (27006, NULL, NULL, NULL, NULL, 1, ARRAY[127, 58, 407, 250]),
    -- Rogue Mega Meowstic: Mega Meowstic Lv. 75: Psychic, Reflect, Light Screen, Psybeam
    (27009, NULL, NULL, NULL, NULL, 1, ARRAY[94, 115, 113, 60]),
    -- Latias: Latias Lv. 60: Dragon Pulse, Aura Sphere, Mystical Fire, Air Slash
    (27020, NULL, NULL, NULL, NULL, 1, ARRAY[406, 396, 595, 403]),
    -- Latios: Latios Lv. 60: Dragon Pulse, Aura Sphere, Mystical Fire, Air Slash
    (27021, NULL, NULL, NULL, NULL, 1, ARRAY[406, 396, 595, 403]),
    -- Cobalion: Cobalion Lv. 60: Air Slash, Megahorn, Sacred Sword, Swords Dance
    (27022, NULL, NULL, NULL, NULL, 1, ARRAY[403, 224, 533, 14]),
    -- Terrakion: Terrakion Lv. 60: Rock Slide, Megahorn, Sacred Sword, Swords Dance
    (27023, NULL, NULL, NULL, NULL, 1, ARRAY[157, 224, 533, 14]),
    -- Virizion: Virizion Lv. 60: Air Slash, Megahorn, Sacred Sword, Swords Dance
    (27024, NULL, NULL, NULL, NULL, 1, ARRAY[403, 224, 533, 14]),
    -- Keldeo: Keldeo Lv. 60: Air Slash, Megahorn, Sacred Sword, Swords Dance
    (27025, NULL, NULL, NULL, NULL, 1, ARRAY[403, 224, 533, 14]),
    -- Meloetta: Meloetta Lv. 60: Psychic, U-turn, Relic Song, Psybeam
    (27026, NULL, NULL, NULL, NULL, 1, ARRAY[94, 369, 547, 60]),
    -- Rogue Mega Zeraora: Mega Zeraora Lv. 85: Plasma Fists, Electroweb, Dynamic Punch, Wild Charge
    (27027, NULL, NULL, NULL, NULL, 1, ARRAY[721, 527, 223, 528]),
    -- Korrina: Machamp Lv. 85: Dynamic Punch, Close Combat, Bulk Up, Low Sweep
    (27001, NULL, NULL, NULL, NULL, 1, ARRAY[223, 370, 339, 490]),
    -- Korrina: Hawlucha Lv. 85: Flying Press, Swords Dance, Feather Dance, Brave Bird
    (27001, NULL, NULL, NULL, NULL, 2, ARRAY[560, 14, 297, 413]),
    -- Korrina: Sirfetch'd Lv. 85: Swords Dance, Meteor Assault, First Impression, Detect
    (27001, NULL, NULL, NULL, NULL, 3, ARRAY[14, 794, 660, 197]),
    -- Korrina: Mega Lucario Z Lv. 85: Aura Sphere, Close Combat, Dragon Pulse, Extreme Speed
    (27001, NULL, NULL, NULL, NULL, 4, ARRAY[396, 370, 406, 245]),
    -- Lebanne: Tyrantrum Lv. 69: Earthquake, Breaking Swipe
    (27003, NULL, NULL, NULL, NULL, 1, ARRAY[89, 784]),
    -- Lebanne: Noivern Lv. 69: Hurricane, Super Fang
    (27003, NULL, NULL, NULL, NULL, 2, ARRAY[542, 162]),
    -- Lebanne: Mega Dragalge Lv. 70: Sludge Bomb, Dragon Pulse
    (27003, NULL, NULL, NULL, NULL, 3, ARRAY[188, 406]),
    -- Gwynn: Banette Lv. 69: Phantom Force, Shadow Claw
    (27004, NULL, NULL, NULL, NULL, 1, ARRAY[566, 421]),
    -- Gwynn: Gourgeist (Small) Lv. 69: Trick-or-Treat, Shadow Claw
    (27004, NULL, NULL, NULL, NULL, 2, ARRAY[567, 421]),
    -- Gwynn: Mega Chandelure Lv. 70: Flamethrower, Calm Mind
    (27004, NULL, NULL, NULL, NULL, 3, ARRAY[53, 347]),
    -- Jacinthe: Carbink Lv. 69: Stone Edge, Moonblast
    (27007, NULL, NULL, NULL, NULL, 1, ARRAY[444, 585]),
    -- Jacinthe: Sylveon Lv. 70: Moonblast, Shadow Ball
    (27007, NULL, NULL, NULL, NULL, 2, ARRAY[585, 247]),
    -- Jacinthe: Mega Clefable Lv. 71: Air Slash, Moonblast
    (27007, NULL, NULL, NULL, NULL, 3, ARRAY[403, 585]),
    -- Griselle: Camerupt Lv. 69: Earthquake, Lava Plume
    (27008, NULL, NULL, NULL, NULL, 1, ARRAY[89, 436]),
    -- Griselle: Metagross Lv. 70: Bullet Punch, Psycho Cut
    (27008, NULL, NULL, NULL, NULL, 2, ARRAY[418, 427]),
    -- Griselle: Mega Pyroar Lv. 71: Flamethrower, Earth Power
    (27008, NULL, NULL, NULL, NULL, 3, ARRAY[53, 414])
)
INSERT INTO tracking.mainline_opponent_team_member_moves (team_member_id, slot, move_id)
SELECT
  members.id,
  moves.slot,
  moves.move_id
FROM team_moves
LEFT JOIN tracking.mainline_opponent_team_members AS members
  ON members.battle_id = team_moves.battle_id
  AND members.ally_opponent_id IS NULL
  AND members.game_id IS NOT DISTINCT FROM team_moves.game_id::integer
  AND members.decision_milestone_id IS NOT DISTINCT FROM team_moves.decision_milestone_id::integer
  AND members.decision_option_slug IS NOT DISTINCT FROM team_moves.decision_option_slug::text
  AND members.variant_slug IS NOT DISTINCT FROM team_moves.variant_slug::text
  AND members.slot = team_moves.member_slot
CROSS JOIN LATERAL UNNEST(team_moves.move_ids) WITH ORDINALITY AS moves (move_id, slot);
