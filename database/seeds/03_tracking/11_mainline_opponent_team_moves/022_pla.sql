-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PokéWiki trainer team tables for this game, matched to each
-- team by its Pokémon and their levels.
-- Fixed encounters (legendaries and other one-off Pokémon): the game's
-- data-mined encounter table; where it sets no moves, the game's default from
-- its own level-up learnset. Cross-checked with Serebii and Bulbapedia.
-- Fixed encounters, totems, Titans, story bosses and trainers the sources
-- above leave out: Serebii, Bulbapedia and PokéWiki, kept where two agree;
-- where they disagree or only one covers it, Bulbapedia, then Serebii.
-- Pokémon no source confirms are left without moves (Voydex reads their types).
-- Lian, Irida, Adaman, Ingo, Melli, Sabi, Beni and the Miss Fortunes (#115 audit): Bulbapedia.
-- Scope: Legends: Arceus Story battle opponents' moves.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The moves of each Legends: Arceus opponent's Pokémon in each Story battle, by
-- slot, matched to its team row by battle, opponent, game, choice, variant
-- and team slot.
-- ============================================================================

WITH team_moves (battle_id, game_id, decision_milestone_id, decision_option_slug, variant_slug, member_slot, move_ids) AS (
  VALUES
    -- Kleavor: Kleavor Lv. 18: Aerial Ace, Double Hit, Stealth Rock, Air Slash
    (22006, NULL, NULL, NULL, NULL, 1, ARRAY[332, 458, 446, 403]),
    -- Lian, Grandtree Arena: Goomy Lv. 15: Bubble, Acid Armor, Acid Spray
    (22004, NULL, NULL, NULL, NULL, 1, ARRAY[145, 151, 491]),
    -- Irida, Grandtree Arena: Glaceon Lv. 17: Quick Attack, Powder Snow, Swift
    (22005, NULL, NULL, NULL, NULL, 1, ARRAY[98, 181, 129]),
    -- Hisuian Lilligant: Hisuian Lilligant Lv. 30: Stun Spore, Poison Powder, Energy Ball, Rock Smash
    (22010, NULL, NULL, NULL, NULL, 1, ARRAY[78, 77, 412, 249]),
    -- Irida, Mirelands base camp: Glaceon Lv. 30: Quick Attack, Baby-Doll Eyes, Ice Beam
    (22011, NULL, NULL, NULL, NULL, 1, ARRAY[98, 608, 58]),
    -- Irida, Mirelands base camp: Eevee Lv. 15: Quick Attack, Baby-Doll Eyes
    (22011, NULL, NULL, NULL, NULL, 2, ARRAY[98, 608]),
    -- Hisuian Arcanine: Hisuian Arcanine Lv. 36: Fire Fang, Rock Slide, Raging Fury, Crunch
    (22015, NULL, NULL, NULL, NULL, 1, ARRAY[424, 157, 833, 242]),
    -- Clover, Molten Arena: Abomasnow Lv. 35: Icicle Crash, Energy Ball, Ice Shard
    (22012, NULL, NULL, NULL, NULL, 1, ARRAY[556, 412, 420]),
    -- Coin, Molten Arena: Toxicroak Lv. 34: Poison Jab, Mud Bomb, Rock Smash
    (22013, NULL, NULL, NULL, NULL, 1, ARRAY[398, 426, 249]),
    -- Charm, Molten Arena: Rhydon Lv. 34: Stealth Rock, Bulldoze, Rock Slide
    (22014, NULL, NULL, NULL, NULL, 1, ARRAY[446, 523, 157]),
    -- Charm, Molten Arena: Gengar Lv. 35: Dark Pulse, Hypnosis, Hex, Venoshock
    (22014, NULL, NULL, NULL, NULL, 2, ARRAY[399, 95, 506, 474]),
    -- Hisuian Electrode: Hisuian Electrode Lv. 46: Thunder Wave, Energy Ball, Thunderbolt, Thunder
    (22019, NULL, NULL, NULL, NULL, 1, ARRAY[86, 412, 85, 87]),
    -- Adaman, Jubilife Village: Leafeon Lv. 36: Leaf Blade, Quick Attack, Calm Mind
    (22016, NULL, NULL, NULL, NULL, 1, ARRAY[348, 98, 347]),
    -- Adaman, Jubilife Village: Eevee Lv. 18: Quick Attack, Baby-Doll Eyes
    (22016, NULL, NULL, NULL, NULL, 2, ARRAY[98, 608]),
    -- Ingo, Clamberclaw Cliffs: Machoke Lv. 41: Bullet Punch, Bulk Up, Double-Edge, Rock Smash
    (22017, NULL, NULL, NULL, NULL, 1, ARRAY[418, 339, 38, 249]),
    -- Ingo, Clamberclaw Cliffs: Tangela Lv. 41: Stun Spore, Energy Ball, Ancient Power
    (22017, NULL, NULL, NULL, NULL, 2, ARRAY[78, 412, 246]),
    -- Ingo, Clamberclaw Cliffs: Gliscor Lv. 42: Quick Attack, Aerial Ace, Mud Bomb, Poison Jab
    (22017, NULL, NULL, NULL, NULL, 3, ARRAY[98, 332, 426, 398]),
    -- Melli, Moonview Arena: Skuntank Lv. 44: Poison Jab, Night Slash, Flamethrower
    (22018, NULL, NULL, NULL, NULL, 1, ARRAY[398, 400, 53]),
    -- Melli, Moonview Arena: Skorupi Lv. 22: Venoshock, Bite
    (22018, NULL, NULL, NULL, NULL, 2, ARRAY[474, 44]),
    -- Melli, Moonview Arena: Zubat Lv. 22: Hypnosis, Gust
    (22018, NULL, NULL, NULL, NULL, 3, ARRAY[95, 16]),
    -- Hisuian Avalugg: Hisuian Avalugg Lv. 56: Earth Power, Mountain Gale, Blizzard, Double-Edge
    (22023, NULL, NULL, NULL, NULL, 1, ARRAY[414, 836, 59, 38]),
    -- Origin Dialga / Origin Palkia: Palkia (Origin Forme) Lv. 65: Earth Power, Aqua Tail, Hydro Pump, Spacial Rend
    (22027, NULL, 220008, 'adaman', NULL, 1, ARRAY[414, 401, 56, 460]),
    -- Origin Dialga / Origin Palkia: Dialga (Origin Forme) Lv. 65: Earth Power, Iron Tail, Flash Cannon, Roar of Time
    (22027, NULL, 220008, 'irida', NULL, 1, ARRAY[414, 231, 430, 459]),
    -- Volo: Spiritomb Lv. 68: Hypnosis, Dark Pulse, Extrasensory, Shadow Ball
    (22036, NULL, NULL, NULL, NULL, 1, ARRAY[95, 399, 326, 247]),
    -- Volo: Roserade Lv. 68: Poison Jab, Petal Dance, Spikes
    (22036, NULL, NULL, NULL, NULL, 2, ARRAY[398, 80, 191]),
    -- Volo: Togekiss Lv. 68: Calm Mind, Moonblast, Extrasensory, Air Slash
    (22036, NULL, NULL, NULL, NULL, 3, ARRAY[347, 585, 326, 403]),
    -- Volo: Hisuian Arcanine Lv. 68: Raging Fury, Crunch, Rock Slide
    (22036, NULL, NULL, NULL, NULL, 4, ARRAY[833, 242, 157]),
    -- Volo: Lucario Lv. 68: Close Combat, Crunch, Bulk Up, Bullet Punch
    (22036, NULL, NULL, NULL, NULL, 5, ARRAY[370, 242, 339, 418]),
    -- Volo: Garchomp Lv. 68: Dragon Claw, Earth Power, Slash, Iron Head
    (22036, NULL, NULL, NULL, NULL, 6, ARRAY[337, 414, 163, 442]),
    -- Arceus: Arceus Lv. 75: Calm Mind, Recover, Judgment, Hyper Beam
    (22038, NULL, NULL, NULL, NULL, 1, ARRAY[347, 105, 449, 63]),
    -- Volo: Togepi Lv. 5: Tackle
    (22001, NULL, NULL, NULL, NULL, 1, ARRAY[33]),
    -- Volo: Togepi Lv. 22: Calm Mind, Draining Kiss, Tackle
    (22009, NULL, NULL, NULL, NULL, 1, ARRAY[347, 577, 33]),
    -- Volo: Gible Lv. 22: Twister, Bulldoze
    (22009, NULL, NULL, NULL, NULL, 2, ARRAY[239, 523]),
    -- Dialga / Palkia: Dialga Lv. 65: Earth Power, Iron Tail, Flash Cannon, Roar of Time
    (22026, NULL, 220008, 'adaman', NULL, 1, ARRAY[414, 231, 430, 459]),
    -- Dialga / Palkia: Palkia Lv. 65: Earth Power, Aqua Tail, Hydro Pump, Spacial Rend
    (22026, NULL, 220008, 'irida', NULL, 1, ARRAY[414, 401, 56, 460]),
    -- Giratina: Giratina Lv. 70: Aura Sphere, Dragon Claw, Earth Power, Shadow Force
    (22037, NULL, NULL, NULL, NULL, 1, ARRAY[396, 337, 414, 467]),
    -- Giratina: Giratina (Origin) Lv. 70: Aura Sphere, Dragon Claw, Earth Power, Shadow Force
    (22037, NULL, NULL, NULL, NULL, 2, ARRAY[396, 337, 414, 467]),
    -- Sabi, Snowpoint Temple: Rhyperior Lv. 50: Rock Slide, High Horsepower, Rock Smash
    (22022, NULL, NULL, NULL, NULL, 1, ARRAY[157, 667, 249]),
    -- Sabi, Snowpoint Temple: Magmortar Lv. 30: Poison Gas, Flamethrower
    (22022, NULL, NULL, NULL, NULL, 2, ARRAY[139, 53]),
    -- Sabi, Snowpoint Temple: Electivire Lv. 30: Thunder Wave, Thunder Punch
    (22022, NULL, NULL, NULL, NULL, 3, ARRAY[86, 9]),
    -- Adaman, Lake Valor: Leafeon Lv. 64: Quick Attack, Baby-Doll Eyes, Leaf Blade
    (22032, NULL, NULL, NULL, NULL, 1, ARRAY[98, 608, 348]),
    -- Adaman, Lake Valor: Umbreon Lv. 32: Quick Attack, Baby-Doll Eyes, Dark Pulse
    (22032, NULL, NULL, NULL, NULL, 2, ARRAY[98, 608, 399]),
    -- Adaman, Lake Valor: Vaporeon Lv. 32: Quick Attack, Baby-Doll Eyes, Aqua Tail
    (22032, NULL, NULL, NULL, NULL, 3, ARRAY[98, 608, 401]),
    -- Irida, Pearl Settlement: Glaceon Lv. 64: Quick Attack, Baby-Doll Eyes, Ice Beam
    (22029, NULL, NULL, NULL, NULL, 1, ARRAY[98, 608, 58]),
    -- Irida, Pearl Settlement: Espeon Lv. 32: Quick Attack, Baby-Doll Eyes, Psychic
    (22029, NULL, NULL, NULL, NULL, 2, ARRAY[98, 608, 94]),
    -- Irida, Pearl Settlement: Flareon Lv. 32: Quick Attack, Baby-Doll Eyes, Flamethrower
    (22029, NULL, NULL, NULL, NULL, 3, ARRAY[98, 608, 53]),
    -- Uxie: Uxie Lv. 70: Swift, Extrasensory, Mystical Power, Hypnosis
    (22028, NULL, NULL, NULL, NULL, 1, ARRAY[129, 326, 832, 95]),
    -- Mesprit: Mesprit Lv. 70: Swift, Extrasensory, Mystical Power, Recover
    (22030, NULL, NULL, NULL, NULL, 1, ARRAY[129, 326, 832, 105]),
    -- Azelf: Azelf Lv. 70: Swift, Double Hit, Extrasensory, Mystical Power
    (22031, NULL, NULL, NULL, NULL, 1, ARRAY[129, 458, 326, 832]),
    -- Heatran: Heatran Lv. 70: Iron Head, Crunch, Earth Power, Magma Storm
    (22033, NULL, NULL, NULL, NULL, 1, ARRAY[442, 242, 414, 463]),
    -- Cresselia: Cresselia Lv. 70: Psycho Cut, Psychic, Moonblast, Lunar Blessing
    (22034, NULL, NULL, NULL, NULL, 1, ARRAY[427, 94, 585, 849]),
    -- Regigigas: Regigigas Lv. 70: Zen Headbutt, Iron Head, Crush Grip, Giga Impact
    (22035, NULL, NULL, NULL, NULL, 1, ARRAY[428, 442, 462, 416]),
    -- Manaphy: Manaphy Lv. 50: Water Pulse, Zen Headbutt, Moonblast, Bubble
    (22039, NULL, NULL, NULL, NULL, 1, ARRAY[352, 428, 585, 145]),
    -- Giratina: Giratina (Origin) Lv. 70: Dragon Claw, Dragon Pulse, Earth Power, Shadow Force
    (22040, NULL, NULL, NULL, NULL, 1, ARRAY[337, 406, 414, 467]),
    -- Tornadus: Tornadus Lv. 70: Extrasensory, Crunch, Hurricane, Bleakwind Storm
    (22041, NULL, NULL, NULL, NULL, 1, ARRAY[326, 242, 542, 846]),
    -- Thundurus: Thundurus Lv. 70: Extrasensory, Crunch, Thunder, Wildbolt Storm
    (22042, NULL, NULL, NULL, NULL, 1, ARRAY[326, 242, 87, 847]),
    -- Landorus: Landorus Lv. 70: Extrasensory, Crunch, Earth Power, Sandsear Storm
    (22043, NULL, NULL, NULL, NULL, 1, ARRAY[326, 242, 414, 848]),
    -- Enamorus: Enamorus Lv. 70: Extrasensory, Crunch, Moonblast, Springtide Storm
    (22044, NULL, NULL, NULL, NULL, 1, ARRAY[326, 242, 585, 831]),
    -- Beni, Stone Portal: Mismagius Lv. 59: Shadow Ball, Power Gem, Extrasensory, Hypnosis
    (22024, NULL, NULL, NULL, NULL, 1, ARRAY[247, 408, 326, 95]),
    -- Beni, Stone Portal: Sneasler Lv. 59: Dire Claw, Close Combat, Quick Attack
    (22024, NULL, NULL, NULL, NULL, 2, ARRAY[827, 370, 98]),
    -- Beni, Stone Portal: Gardevoir Lv. 60: Calm Mind, Dazzling Gleam, Psychic
    (22024, NULL, NULL, NULL, NULL, 3, ARRAY[347, 605, 94]),
    -- Beni, Stone Portal: Gallade Lv. 60: Swords Dance, Drain Punch, Psycho Cut
    (22024, NULL, NULL, NULL, NULL, 4, ARRAY[14, 409, 427]),
    -- Commander Kamado: Hisuian Braviary Lv. 61: Esper Wing, Air Slash, Quick Attack
    (22025, NULL, NULL, NULL, NULL, 1, ARRAY[840, 403, 98]),
    -- Commander Kamado: Golem Lv. 61: Stealth Rock, Rock Slide, Double-Edge
    (22025, NULL, NULL, NULL, NULL, 2, ARRAY[446, 157, 38]),
    -- Commander Kamado: Clefable Lv. 61: Draining Kiss, Psychic, Calm Mind, Baby-Doll Eyes
    (22025, NULL, NULL, NULL, NULL, 3, ARRAY[577, 94, 347, 608]),
    -- Commander Kamado: Snorlax Lv. 62: Zen Headbutt, High Horsepower, Giga Impact
    (22025, NULL, NULL, NULL, NULL, 4, ARRAY[428, 667, 416]),
    -- Mai: Munchlax Lv. 10: Tackle, Rollout
    (22003, NULL, NULL, NULL, NULL, 1, ARRAY[33, 205]),
    -- Gaeric: Glalie Lv. 48: Ice Shard, Crunch, Icicle Crash
    (22021, NULL, NULL, NULL, NULL, 1, ARRAY[420, 242, 556]),
    -- Gaeric: Froslass Lv. 24: Powder Snow, Hex
    (22021, NULL, NULL, NULL, NULL, 2, ARRAY[181, 506]),
    -- Akari / Rei: Pikachu Lv. 9: Quick Attack, Thunder Wave, Thunder Shock
    (22002, NULL, NULL, NULL, NULL, 1, ARRAY[98, 86, 84]),
    -- Akari / Rei: Mime Jr. Lv. 19: Zen Headbutt, Iron Defense, Hypnosis
    (22007, NULL, NULL, NULL, NULL, 1, ARRAY[428, 334, 95]),
    -- Akari / Rei: Pikachu Lv. 20: Quick Attack, Thunder Wave, Thunder Shock
    (22007, NULL, NULL, NULL, NULL, 2, ARRAY[98, 86, 84]),
    -- Akari / Rei: Mr. Mime Lv. 46: Psychic, Calm Mind, Iron Defense, Hypnosis
    (22020, NULL, NULL, NULL, NULL, 1, ARRAY[94, 347, 334, 95]),
    -- Akari / Rei: Staravia Lv. 46: Quick Attack, Brave Bird, Roost
    (22020, NULL, NULL, NULL, NULL, 2, ARRAY[98, 413, 355]),
    -- Akari / Rei: Pikachu Lv. 47: Quick Attack, Iron Tail, Thunderbolt
    (22020, NULL, NULL, NULL, NULL, 3, ARRAY[98, 231, 85]),
    -- Coin: Toxicroak Lv. 23: Venoshock, Rock Smash
    (22008, NULL, NULL, NULL, NULL, 1, ARRAY[474, 249])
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
