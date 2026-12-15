-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PokéWiki trainer team tables for this game, matched to each
-- team by its Pokémon and their levels.
-- Fixed encounters (legendaries and other one-off Pokémon): the game's
-- data-mined encounter table; where it sets no moves, the game's default from
-- its own level-up learnset. Cross-checked with Serebii and Bulbapedia.
-- Pokémon no source confirms are left without moves (Voydex reads their types).
-- Jessie & James, Archer, Blue at Silph Co. and Red at Indigo Plateau (#115 audit): Bulbapedia.
-- Scope: Let's Go, Pikachu! / Let's Go, Eevee! Story battle opponents' moves.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The moves of each Let's Go, Pikachu! / Let's Go, Eevee! opponent's Pokémon in each Story battle, by
-- slot, matched to its team row by battle, opponent, game, choice, variant
-- and team slot.
-- ============================================================================

WITH team_moves (battle_id, game_id, decision_milestone_id, decision_option_slug, variant_slug, member_slot, move_ids) AS (
  VALUES
    -- Brock: Geodude Lv. 11: Tackle
    (17003, NULL, NULL, NULL, NULL, 1, ARRAY[33]),
    -- Brock: Onix Lv. 12: Headbutt, Bind, Rock Throw
    (17003, NULL, NULL, NULL, NULL, 2, ARRAY[29, 20, 88]),
    -- Jessie & James, Mt. Moon: Ekans Lv. 12: Wrap, Acid
    (17004, NULL, NULL, NULL, NULL, 1, ARRAY[35, 51]),
    -- Jessie & James, Mt. Moon: Koffing Lv. 12: Poison Gas, Tackle
    (17004, NULL, NULL, NULL, NULL, 2, ARRAY[139, 33]),
    -- Misty: Psyduck Lv. 18: Water Gun, Confusion
    (17006, NULL, NULL, NULL, NULL, 1, ARRAY[55, 93]),
    -- Misty: Starmie Lv. 19: Scald, Psywave, Swift
    (17006, NULL, NULL, NULL, NULL, 2, ARRAY[503, 149, 129]),
    -- Lt. Surge: Voltorb Lv. 25: Thunderbolt, Swift, Light Screen
    (17008, NULL, NULL, NULL, NULL, 1, ARRAY[85, 129, 113]),
    -- Lt. Surge: Magnemite Lv. 25: Thunderbolt, Sonic Boom
    (17008, NULL, NULL, NULL, NULL, 2, ARRAY[85, 49]),
    -- Lt. Surge: Raichu Lv. 26: Thunderbolt, Quick Attack, Double Kick
    (17008, NULL, NULL, NULL, NULL, 3, ARRAY[85, 98, 24]),
    -- Erika: Tangela Lv. 33: Mega Drain, Sleep Powder, Bind
    (17010, NULL, NULL, NULL, NULL, 1, ARRAY[72, 79, 20]),
    -- Erika: Weepinbell Lv. 33: Mega Drain, Poison Jab
    (17010, NULL, NULL, NULL, NULL, 2, ARRAY[72, 398]),
    -- Erika: Vileplume Lv. 34: Mega Drain, Moonblast
    (17010, NULL, NULL, NULL, NULL, 3, ARRAY[72, 585]),
    -- Jessie & James, Pokémon Tower: Arbok Lv. 34: Poison Jab, Glare, Crunch
    (17014, NULL, NULL, NULL, NULL, 1, ARRAY[398, 137, 242]),
    -- Jessie & James, Pokémon Tower: Weezing Lv. 34: Dark Pulse, Sludge Bomb
    (17014, NULL, NULL, NULL, NULL, 2, ARRAY[399, 188]),
    -- Jessie & James (Route 17): Arbok Lv. 52: Poison Jab, Glare, Crunch, Rock Slide
    (17020, NULL, NULL, NULL, NULL, 1, ARRAY[398, 137, 242, 157]),
    -- Jessie & James (Route 17): Weezing Lv. 52: Sludge Bomb, Dark Pulse, Flamethrower, Thunderbolt
    (17020, NULL, NULL, NULL, NULL, 2, ARRAY[188, 399, 53, 85]),
    -- Koga: Weezing Lv. 43: Toxic, Protect, Sludge Bomb, Explosion
    (17021, NULL, NULL, NULL, NULL, 1, ARRAY[92, 182, 188, 153]),
    -- Koga: Muk Lv. 43: Toxic, Protect, Sludge Bomb, Moonblast
    (17021, NULL, NULL, NULL, NULL, 2, ARRAY[92, 182, 188, 585]),
    -- Koga: Golbat Lv. 43: Toxic, Protect, Fly, Leech Life
    (17021, NULL, NULL, NULL, NULL, 3, ARRAY[92, 182, 19, 141]),
    -- Koga: Venomoth Lv. 44: Sludge Bomb, Protect, Psychic, Bug Buzz
    (17021, NULL, NULL, NULL, NULL, 4, ARRAY[188, 182, 94, 405]),
    -- Sabrina: Mr. Mime Lv. 43: Psychic, Reflect, Light Screen, Double Slap
    (17019, NULL, NULL, NULL, NULL, 1, ARRAY[94, 115, 113, 3]),
    -- Sabrina: Slowbro Lv. 43: Psychic, Yawn, Surf, Calm Mind
    (17019, NULL, NULL, NULL, NULL, 2, ARRAY[94, 281, 57, 347]),
    -- Sabrina: Jynx Lv. 43: Psychic, Lovely Kiss, Ice Punch
    (17019, NULL, NULL, NULL, NULL, 3, ARRAY[94, 142, 8]),
    -- Sabrina: Alakazam Lv. 44: Psychic, Night Shade
    (17019, NULL, NULL, NULL, NULL, 4, ARRAY[94, 101]),
    -- Blaine: Magmar Lv. 47: Flamethrower, Low Kick, Confuse Ray
    (17024, NULL, NULL, NULL, NULL, 1, ARRAY[53, 67, 109]),
    -- Blaine: Rapidash Lv. 47: Flare Blitz, Quick Attack, Fury Attack
    (17024, NULL, NULL, NULL, NULL, 2, ARRAY[394, 98, 31]),
    -- Blaine: Ninetales Lv. 47: Fire Blast, Quick Attack
    (17024, NULL, NULL, NULL, NULL, 3, ARRAY[126, 98]),
    -- Blaine: Arcanine Lv. 48: Flare Blitz, Outrage, Crunch
    (17024, NULL, NULL, NULL, NULL, 4, ARRAY[394, 200, 242]),
    -- Giovanni: Dugtrio Lv. 49: Earthquake, Sucker Punch, Slash
    (17025, NULL, NULL, NULL, NULL, 1, ARRAY[89, 389, 163]),
    -- Giovanni: Nidoqueen Lv. 49: Earthquake, Super Fang, Crunch
    (17025, NULL, NULL, NULL, NULL, 2, ARRAY[89, 162, 242]),
    -- Giovanni: Nidoking Lv. 49: Earthquake, Horn Drill, Megahorn, Poison Jab
    (17025, NULL, NULL, NULL, NULL, 3, ARRAY[89, 32, 224, 398]),
    -- Giovanni: Rhydon Lv. 50: Earthquake, Rock Slide, Megahorn
    (17025, NULL, NULL, NULL, NULL, 4, ARRAY[89, 157, 224]),
    -- Lorelei: Dewgong Lv. 51: Aqua Jet, Ice Shard, Waterfall
    (17028, NULL, NULL, NULL, NULL, 1, ARRAY[453, 420, 127]),
    -- Lorelei: Jynx Lv. 51: Lovely Kiss, Blizzard, Psychic
    (17028, NULL, NULL, NULL, NULL, 2, ARRAY[142, 59, 94]),
    -- Lorelei: Cloyster Lv. 51: Ice Beam, Spike Cannon, Hydro Pump
    (17028, NULL, NULL, NULL, NULL, 3, ARRAY[58, 131, 56]),
    -- Lorelei: Slowbro Lv. 51: Psychic, Surf, Flamethrower
    (17028, NULL, NULL, NULL, NULL, 4, ARRAY[94, 57, 53]),
    -- Lorelei: Lapras Lv. 52: Hydro Pump, Blizzard, Dragon Pulse
    (17028, NULL, NULL, NULL, NULL, 5, ARRAY[56, 59, 406]),
    -- Bruno: Onix Lv. 52: Iron Tail, Stealth Rock, Earthquake
    (17029, NULL, NULL, NULL, NULL, 1, ARRAY[231, 446, 89]),
    -- Bruno: Hitmonlee Lv. 52: Brick Break, Feint, Rock Slide
    (17029, NULL, NULL, NULL, NULL, 2, ARRAY[280, 364, 157]),
    -- Bruno: Hitmonchan Lv. 52: Ice Punch, Thunder Punch, Fire Punch
    (17029, NULL, NULL, NULL, NULL, 3, ARRAY[8, 9, 7]),
    -- Bruno: Poliwrath Lv. 52: Superpower, Waterfall, Body Slam
    (17029, NULL, NULL, NULL, NULL, 4, ARRAY[276, 127, 34]),
    -- Bruno: Machamp Lv. 53: Earthquake, Superpower, Rock Slide
    (17029, NULL, NULL, NULL, NULL, 5, ARRAY[89, 276, 157]),
    -- Agatha: Arbok Lv. 53: Glare, Crunch, Poison Jab
    (17030, NULL, NULL, NULL, NULL, 1, ARRAY[137, 242, 398]),
    -- Agatha: Gengar Lv. 53: Will-O-Wisp, Shadow Ball, Sludge Bomb
    (17030, NULL, NULL, NULL, NULL, 2, ARRAY[261, 247, 188]),
    -- Agatha: Golbat Lv. 53: Air Slash, Crunch, Quick Attack
    (17030, NULL, NULL, NULL, NULL, 3, ARRAY[403, 242, 98]),
    -- Agatha: Weezing Lv. 53: Sludge Bomb, Shadow Ball, Thunderbolt
    (17030, NULL, NULL, NULL, NULL, 4, ARRAY[188, 247, 85]),
    -- Agatha: Gengar Lv. 54: Dazzling Gleam, Shadow Ball, Sludge Bomb
    (17030, NULL, NULL, NULL, NULL, 5, ARRAY[605, 247, 188]),
    -- Lance: Seadra Lv. 54: Hydro Pump, Dragon Pulse, Hyper Beam
    (17031, NULL, NULL, NULL, NULL, 1, ARRAY[56, 406, 63]),
    -- Lance: Aerodactyl Lv. 54: Rock Slide, Earthquake, Hyper Beam
    (17031, NULL, NULL, NULL, NULL, 2, ARRAY[157, 89, 63]),
    -- Lance: Gyarados Lv. 54: Waterfall, Iron Tail, Hyper Beam
    (17031, NULL, NULL, NULL, NULL, 3, ARRAY[127, 231, 63]),
    -- Lance: Charizard Lv. 54: Air Slash, Dragon Pulse, Hyper Beam
    (17031, NULL, NULL, NULL, NULL, 4, ARRAY[403, 406, 63]),
    -- Lance: Dragonite Lv. 55: Outrage, Fire Punch, Hyper Beam
    (17031, NULL, NULL, NULL, NULL, 5, ARRAY[200, 7, 63]),
    -- Rival: Pidgeot Lv. 56: Quick Attack, Air Slash, Heat Wave
    (17032, 29, NULL, NULL, NULL, 1, ARRAY[98, 403, 257]),
    -- Rival: Vileplume Lv. 56: Solar Beam, Reflect, Sludge Bomb
    (17032, 29, NULL, NULL, NULL, 2, ARRAY[76, 115, 188]),
    -- Rival: Marowak Lv. 56: Fire Punch, Bonemerang, Brick Break
    (17032, 29, NULL, NULL, NULL, 3, ARRAY[7, 155, 280]),
    -- Rival: Rapidash Lv. 56: Flare Blitz, Quick Attack, Poison Jab
    (17032, 29, NULL, NULL, NULL, 4, ARRAY[394, 98, 398]),
    -- Rival: Slowbro Lv. 56: Psychic, Surf, Light Screen
    (17032, 29, NULL, NULL, NULL, 5, ARRAY[94, 57, 113]),
    -- Rival: Jolteon Lv. 57: Thunder, Quick Attack, Pin Missile
    (17032, 29, NULL, NULL, NULL, 6, ARRAY[87, 98, 42]),
    -- Rival: Pidgeot Lv. 56: Quick Attack, Air Slash, Heat Wave
    (17032, 30, NULL, NULL, NULL, 1, ARRAY[98, 403, 257]),
    -- Rival: Vileplume Lv. 56: Solar Beam, Reflect, Sludge Bomb
    (17032, 30, NULL, NULL, NULL, 2, ARRAY[76, 115, 188]),
    -- Rival: Marowak Lv. 56: Fire Punch, Bonemerang, Brick Break
    (17032, 30, NULL, NULL, NULL, 3, ARRAY[7, 155, 280]),
    -- Rival: Rapidash Lv. 56: Flare Blitz, Quick Attack, Poison Jab
    (17032, 30, NULL, NULL, NULL, 4, ARRAY[394, 98, 398]),
    -- Rival: Slowbro Lv. 56: Psychic, Surf, Light Screen
    (17032, 30, NULL, NULL, NULL, 5, ARRAY[94, 57, 113]),
    -- Rival: Raichu Lv. 57: Thunder, Quick Attack, Iron Tail
    (17032, 30, NULL, NULL, NULL, 6, ARRAY[87, 98, 231]),
    -- Blue: Tauros Lv. 66: Double-Edge, Earthquake, Rock Slide, Iron Tail
    (17033, NULL, NULL, NULL, NULL, 1, ARRAY[38, 89, 157, 231]),
    -- Blue: Gyarados Lv. 66: Waterfall, Crunch, Outrage, Earthquake
    (17033, NULL, NULL, NULL, NULL, 2, ARRAY[127, 242, 200, 89]),
    -- Blue: Aerodactyl Lv. 66: Rock Slide, Crunch, Iron Tail, Earthquake
    (17033, NULL, NULL, NULL, NULL, 3, ARRAY[157, 242, 231, 89]),
    -- Blue: Alakazam Lv. 66: Dazzling Gleam, Reflect, Psychic, Foul Play
    (17033, NULL, NULL, NULL, NULL, 4, ARRAY[605, 115, 94, 492]),
    -- Blue: Exeggutor Lv. 66: Power Whip, Psychic, Stomp, Light Screen
    (17033, NULL, NULL, NULL, NULL, 5, ARRAY[438, 94, 23, 113]),
    -- Blue: Charizard Lv. 68: Fire Blast, Hyper Beam, Air Slash, Dragon Pulse
    (17033, NULL, NULL, NULL, NULL, 6, ARRAY[126, 63, 403, 406]),
    -- Green: Clefable Lv. 66: Moonblast, Light Screen, Reflect, Tri Attack
    (17035, NULL, NULL, NULL, NULL, 1, ARRAY[585, 113, 115, 161]),
    -- Green: Gengar Lv. 66: Dark Pulse, Shadow Ball, Sludge Bomb, Will-O-Wisp
    (17035, NULL, NULL, NULL, NULL, 2, ARRAY[399, 247, 188, 261]),
    -- Green: Kangaskhan Lv. 66: Dizzy Punch, Sucker Punch, Thunder Punch, Brick Break
    (17035, NULL, NULL, NULL, NULL, 3, ARRAY[146, 389, 9, 280]),
    -- Green: Victreebel Lv. 66: Power Whip, Poison Jab, Sucker Punch, Leech Life
    (17035, NULL, NULL, NULL, NULL, 4, ARRAY[438, 398, 389, 141]),
    -- Green: Ninetales Lv. 66: Fire Blast, Dark Pulse, Foul Play, Hyper Beam
    (17035, NULL, NULL, NULL, NULL, 5, ARRAY[126, 399, 492, 63]),
    -- Green: Blastoise Lv. 68: Hydro Pump, Flash Cannon, Ice Beam, Fake Out
    (17035, NULL, NULL, NULL, NULL, 6, ARRAY[56, 430, 58, 252]),
    -- Trace: Eevee Lv. 6: Tackle, Growl
    (17001, 29, NULL, NULL, NULL, 1, ARRAY[33, 45]),
    -- Trace: Pikachu Lv. 6: Thunder Shock, Growl
    (17001, 30, NULL, NULL, NULL, 1, ARRAY[84, 45]),
    -- Trace: Pidgey Lv. 3: Tackle, Sand Attack
    (17002, 29, NULL, NULL, NULL, 1, ARRAY[33, 28]),
    -- Trace: Eevee Lv. 7: Tackle, Quick Attack
    (17002, 29, NULL, NULL, NULL, 2, ARRAY[33, 98]),
    -- Trace: Pidgey Lv. 3: Tackle, Sand Attack
    (17002, 30, NULL, NULL, NULL, 1, ARRAY[33, 28]),
    -- Trace: Pikachu Lv. 7: Thunder Shock, Quick Attack
    (17002, 30, NULL, NULL, NULL, 2, ARRAY[84, 98]),
    -- Trace: Pidgey Lv. 12: Quick Attack, Sand Attack, Gust
    (17005, 29, NULL, NULL, NULL, 1, ARRAY[98, 28, 16]),
    -- Trace: Oddish Lv. 12: Absorb, Acid, Poison Powder
    (17005, 29, NULL, NULL, NULL, 2, ARRAY[71, 51, 77]),
    -- Trace: Eevee Lv. 13: Quick Attack, Tail Whip, Double Kick
    (17005, 29, NULL, NULL, NULL, 3, ARRAY[98, 39, 24]),
    -- Trace: Pidgey Lv. 12: Quick Attack, Sand Attack, Gust
    (17005, 30, NULL, NULL, NULL, 1, ARRAY[98, 28, 16]),
    -- Trace: Oddish Lv. 12: Absorb, Acid, Poison Powder
    (17005, 30, NULL, NULL, NULL, 2, ARRAY[71, 51, 77]),
    -- Trace: Pikachu Lv. 13: Thunder Shock, Double Team, Quick Attack
    (17005, 30, NULL, NULL, NULL, 3, ARRAY[84, 104, 98]),
    -- Trace: Pidgeotto Lv. 20: Quick Attack, Sand Attack, Wing Attack
    (17007, 29, NULL, NULL, NULL, 1, ARRAY[98, 28, 17]),
    -- Trace: Oddish Lv. 20: Razor Leaf, Acid, Sleep Powder
    (17007, 29, NULL, NULL, NULL, 2, ARRAY[75, 51, 79]),
    -- Trace: Eevee Lv. 21: Double Kick, Quick Attack, Bite
    (17007, 29, NULL, NULL, NULL, 3, ARRAY[24, 98, 44]),
    -- Trace: Pidgeotto Lv. 20: Quick Attack, Sand Attack, Wing Attack
    (17007, 30, NULL, NULL, NULL, 1, ARRAY[98, 28, 17]),
    -- Trace: Oddish Lv. 20: Razor Leaf, Acid, Sleep Powder
    (17007, 30, NULL, NULL, NULL, 2, ARRAY[75, 51, 79]),
    -- Trace: Pikachu Lv. 21: Thunder Shock, Quick Attack, Double Kick
    (17007, 30, NULL, NULL, NULL, 3, ARRAY[84, 98, 24]),
    -- Trace: Pidgeotto Lv. 27: Quick Attack, Wing Attack, Sand Attack
    (17009, 29, NULL, NULL, NULL, 1, ARRAY[98, 17, 28]),
    -- Trace: Gloom Lv. 27: Razor Leaf, Sleep Powder, Acid
    (17009, 29, NULL, NULL, NULL, 2, ARRAY[75, 79, 51]),
    -- Trace: Jolteon Lv. 28: Thunder Shock, Quick Attack, Pin Missile
    (17009, 29, NULL, NULL, NULL, 3, ARRAY[84, 98, 42]),
    -- Trace: Pidgeotto Lv. 27: Quick Attack, Wing Attack, Sand Attack
    (17009, 30, NULL, NULL, NULL, 1, ARRAY[98, 17, 28]),
    -- Trace: Gloom Lv. 27: Razor Leaf, Sleep Powder, Acid
    (17009, 30, NULL, NULL, NULL, 2, ARRAY[75, 79, 51]),
    -- Trace: Raichu Lv. 28: Thunder Shock, Quick Attack, Thunder Punch
    (17009, 30, NULL, NULL, NULL, 3, ARRAY[84, 98, 9]),
    -- Jessie & James, Rocket Hideout: Arbok Lv. 32: Poison Jab, Glare, Crunch
    (17011, NULL, NULL, NULL, NULL, 1, ARRAY[398, 137, 242]),
    -- Jessie & James, Rocket Hideout: Weezing Lv. 32: Toxic, Sludge
    (17011, NULL, NULL, NULL, NULL, 2, ARRAY[92, 124]),
    -- Archer, Rocket Hideout: Weezing Lv. 33: Sludge Bomb, Flamethrower, Dark Pulse
    (17012, NULL, NULL, NULL, NULL, 1, ARRAY[188, 53, 399]),
    -- Archer, Rocket Hideout: Golbat Lv. 33: Air Slash, Crunch
    (17012, NULL, NULL, NULL, NULL, 2, ARRAY[403, 242]),
    -- Giovanni: Persian Lv. 35: Slash, Feint, Fake Out
    (17013, NULL, NULL, NULL, NULL, 1, ARRAY[163, 364, 252]),
    -- Giovanni: Rhyhorn Lv. 35: Drill Run, Take Down, Megahorn, Rock Throw
    (17013, NULL, NULL, NULL, NULL, 2, ARRAY[529, 36, 224, 88]),
    -- Blue, Silph Co.: Exeggutor Lv. 38: Power Whip, Psychic, Light Screen
    (17015, NULL, NULL, NULL, NULL, 1, ARRAY[438, 94, 113]),
    -- Blue, Silph Co.: Charizard Lv. 40: Heat Wave, Air Slash, Slash
    (17015, NULL, NULL, NULL, NULL, 2, ARRAY[257, 403, 163]),
    -- Jessie & James, Silph Co.: Arbok Lv. 36: Poison Jab, Glare, Crunch, Rock Slide
    (17016, NULL, NULL, NULL, NULL, 1, ARRAY[398, 137, 242, 157]),
    -- Jessie & James, Silph Co.: Weezing Lv. 36: Sludge Bomb, Dark Pulse, Flamethrower, Thunderbolt
    (17016, NULL, NULL, NULL, NULL, 2, ARRAY[188, 399, 53, 85]),
    -- Archer, Silph Co.: Electrode Lv. 37: Self-Destruct, Thunderbolt, Swift
    (17017, NULL, NULL, NULL, NULL, 1, ARRAY[120, 85, 129]),
    -- Archer, Silph Co.: Golbat Lv. 37: Air Slash, Crunch
    (17017, NULL, NULL, NULL, NULL, 2, ARRAY[403, 242]),
    -- Archer, Silph Co.: Weezing Lv. 37: Sludge Bomb, Flamethrower, Dark Pulse, Protect
    (17017, NULL, NULL, NULL, NULL, 3, ARRAY[188, 53, 399, 182]),
    -- Archer, Silph Co.: Muk Lv. 34: Toxic, Screech, Minimize, Protect
    (17017, NULL, NULL, NULL, NULL, 4, ARRAY[92, 103, 107, 182]),
    -- Archer, Silph Co.: Raticate Lv. 34: Sucker Punch, Quick Attack
    (17017, NULL, NULL, NULL, NULL, 5, ARRAY[389, 98]),
    -- Giovanni: Persian Lv. 39: Slash, Feint, Fake Out, Play Rough
    (17018, NULL, NULL, NULL, NULL, 1, ARRAY[163, 364, 252, 583]),
    -- Giovanni: Rhyhorn Lv. 39: Drill Run, Take Down, Megahorn, Rock Throw
    (17018, NULL, NULL, NULL, NULL, 2, ARRAY[529, 36, 224, 88]),
    -- Giovanni: Nidoqueen Lv. 39: Body Slam, Crunch
    (17018, NULL, NULL, NULL, NULL, 3, ARRAY[34, 242]),
    -- Trace: Pidgeot Lv. 50: Quick Attack, Air Slash, Sand Attack, Roost
    (17026, 29, NULL, NULL, NULL, 1, ARRAY[98, 403, 28, 355]),
    -- Trace: Vileplume Lv. 50: Petal Dance, Toxic, Acid
    (17026, 29, NULL, NULL, NULL, 2, ARRAY[80, 92, 51]),
    -- Trace: Marowak Lv. 50: Focus Energy, Bonemerang, Thrash, Swords Dance
    (17026, 29, NULL, NULL, NULL, 3, ARRAY[116, 155, 37, 14]),
    -- Trace: Jolteon Lv. 51: Thunder, Quick Attack, Pin Missile, Double Kick
    (17026, 29, NULL, NULL, NULL, 4, ARRAY[87, 98, 42, 24]),
    -- Trace: Pidgeot Lv. 50: Quick Attack, Air Slash, Sand Attack, Roost
    (17026, 30, NULL, NULL, NULL, 1, ARRAY[98, 403, 28, 355]),
    -- Trace: Vileplume Lv. 50: Petal Dance, Toxic, Acid
    (17026, 30, NULL, NULL, NULL, 2, ARRAY[80, 92, 51]),
    -- Trace: Marowak Lv. 50: Focus Energy, Bonemerang, Thrash, Swords Dance
    (17026, 30, NULL, NULL, NULL, 3, ARRAY[116, 155, 37, 14]),
    -- Trace: Raichu Lv. 51: Thunder, Quick Attack, Thunder Punch, Slam
    (17026, 30, NULL, NULL, NULL, 4, ARRAY[87, 98, 9, 21]),
    -- Zapdos: Zapdos Lv. 50: Drill Peck, Thunderbolt, Agility, Light Screen
    (17022, NULL, NULL, NULL, NULL, 1, ARRAY[65, 85, 97, 113]),
    -- Articuno: Articuno Lv. 50: Mirror Coat, Ice Beam, Agility, Reflect
    (17023, NULL, NULL, NULL, NULL, 1, ARRAY[243, 58, 97, 115]),
    -- Moltres: Moltres Lv. 50: Air Slash, Flamethrower, Agility, Heat Wave
    (17027, NULL, NULL, NULL, NULL, 1, ARRAY[403, 53, 97, 257]),
    -- Mewtwo: Mewtwo Lv. 70: Swift, Amnesia, Recover, Psychic
    (17034, NULL, NULL, NULL, NULL, 1, ARRAY[129, 133, 105, 94]),
    -- Red, Indigo Plateau: Pikachu Lv. 85: Thunderbolt, Brick Break, Iron Tail, Reflect
    (17036, NULL, NULL, NULL, NULL, 1, ARRAY[85, 280, 231, 115]),
    -- Red, Indigo Plateau: Machamp Lv. 85: Superpower, Fire Blast, Earthquake, Hyper Beam
    (17036, NULL, NULL, NULL, NULL, 2, ARRAY[276, 126, 89, 63]),
    -- Red, Indigo Plateau: Arcanine Lv. 85: Heat Wave, Crunch, Will-O-Wisp, Roar
    (17036, NULL, NULL, NULL, NULL, 3, ARRAY[257, 242, 261, 46]),
    -- Red, Indigo Plateau: Lapras Lv. 85: Ice Shard, Waterfall, Body Slam, Megahorn
    (17036, NULL, NULL, NULL, NULL, 4, ARRAY[420, 127, 34, 224]),
    -- Red, Indigo Plateau: Snorlax Lv. 85: Toxic, Protect, Rest, Body Slam
    (17036, NULL, NULL, NULL, NULL, 5, ARRAY[92, 182, 156, 34]),
    -- Red, Indigo Plateau: Venusaur Lv. 85: Sludge Bomb, Mega Drain, Leech Seed, Amnesia
    (17036, NULL, NULL, NULL, NULL, 6, ARRAY[188, 72, 73, 133])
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
