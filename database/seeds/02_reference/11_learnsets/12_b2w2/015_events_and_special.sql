-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Black 2 / White 2 moves a Pokémon only knows from an event, a set
-- encounter, a linked spin-off game or a form change.
-- Rules: docs/database/reference-data.md.
-- ============================================================================

INSERT INTO reference.pokemon_learnsets (
  species_id,
  form_id,
  move_id,
  version_group_id,
  game_id,
  learn_method_id,
  level_learned_at,
  source_item_id,
  move_machine_id,
  condition_summary,
  sort_order
) VALUES
  -- Bulbasaur - False Swipe - Event
  (1, 100, 206, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Bulbasaur - Weather Ball - Event
  (1, 100, 311, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Bulbasaur - Block - Event
  (1, 100, 335, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Bulbasaur - Frenzy Plant - Event
  (1, 100, 338, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Charmander - False Swipe - Event
  (4, 400, 206, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Charmander - Blast Burn - Event
  (4, 400, 307, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Charmander - Block - Event
  (4, 400, 335, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Charmander - Acrobatics - Event
  (4, 400, 512, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Squirtle - False Swipe - Event
  (7, 700, 206, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Squirtle - Follow Me - Event
  (7, 700, 266, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Squirtle - Hydro Cannon - Event
  (7, 700, 308, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Squirtle - Block - Event
  (7, 700, 335, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Beedrill - Fury Cutter - Event
  (15, 1500, 210, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Beedrill - Air Cutter - Event
  (15, 1500, 314, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Pidgey - Secret Power - Event
  (16, 1600, 290, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Pikachu - Headbutt - Event
  (25, 2500, 29, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Pikachu - Sing - Event
  (25, 2500, 47, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Pikachu - Encore - Event
  (25, 2500, 227, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Pikachu - Extreme Speed - Event
  (25, 2500, 245, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Nidoran F - Sucker Punch - Event
  (29, 2900, 389, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Meowth - Sing - Event
  (52, 5200, 47, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Meowth - Secret Power - Event
  (52, 5200, 290, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 78),
  -- Psyduck - Brine - Event
  (54, 5400, 362, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 76),
  -- Growlithe - Endure - Event
  (58, 5800, 203, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Poliwhirl - Haze - Event
  (61, 6100, 114, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Poliwhirl - Water Pulse - Event
  (61, 6100, 352, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Cloyster - Icicle Spear - Event
  (91, 9100, 333, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Cloyster - Rock Blast - Event
  (91, 9100, 350, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Cloyster - Razor Shell - Event
  (91, 9100, 534, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Gastly - Sludge Wave - Event
  (92, 9200, 482, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 76),
  -- Voltorb - Natural Gift - Event
  (100, 10000, 363, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Lickitung - Rock Climb - Event
  (108, 10800, 431, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 82),
  -- Koffing - Sludge Wave - Event
  (109, 10900, 482, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Rhyhorn - Double-Edge - Event
  (111, 11100, 38, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 77),
  -- Tauros - Rock Climb - Event
  (128, 12800, 431, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Magikarp - Hydro Pump - Event
  (129, 12900, 56, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Eevee - Sing - Event
  (133, 13300, 47, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Eevee - Swift - Event
  (133, 13300, 129, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Dragonite - Extreme Speed - Event
  (149, 14900, 245, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or the Dream World.', 88),
  -- Mewtwo - Electro Ball - Event
  (150, 15000, 486, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 100),
  -- Mewtwo - Heal Pulse - Event
  (150, 15000, 505, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 101),
  -- Mewtwo - Hurricane - Event
  (150, 15000, 542, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 102),
  -- Sentret - Endure - Event
  (161, 16100, 203, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 75),
  -- Mareep - Reflect - Event
  (179, 17900, 115, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Mareep - Shock Wave - Event
  (179, 17900, 351, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Jumpluff - False Swipe - Event
  (189, 18900, 206, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Misdreavus - Inferno - Event
  (200, 20000, 517, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 77),
  -- Wobbuffet - Charm - Event
  (202, 20200, 204, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Wobbuffet - Encore - Event
  (202, 20200, 227, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 6),
  -- Qwilfish - Secret Power - Event
  (211, 21100, 290, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Scizor - Steel Wing - Event
  (212, 21200, 211, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Teddiursa - Focus Punch - Event
  (216, 21600, 264, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 76),
  -- Remoraid - Brine - Event
  (223, 22300, 362, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 63),
  -- Delibird - Focus Punch - Event
  (225, 22500, 264, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Mantine - Air Cutter - Event
  (226, 22600, 314, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 70),
  -- Kingdra - Muddy Water - Event
  (230, 23000, 330, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Smeargle - Spore - Event
  (235, 23500, 147, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 11),
  -- Smeargle - False Swipe - Event
  (235, 23500, 206, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 12),
  -- Smeargle - Mean Look - Event
  (235, 23500, 212, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 13),
  -- Smeargle - Sleep Talk - Event
  (235, 23500, 214, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 14),
  -- Smeargle - Odor Sleuth - Event
  (235, 23500, 316, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 15),
  -- Smeargle - Captivate - Event
  (235, 23500, 445, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 16),
  -- Hitmontop - Fake Out - Event
  (237, 23700, 252, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Hitmontop - Sucker Punch - Event
  (237, 23700, 389, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Tyranitar - Seismic Toss - Event
  (248, 24800, 69, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 92),
  -- Swampert - Hydro Pump - Event
  (260, 26000, 56, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Lotad - Water Pulse - Event
  (270, 27000, 352, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Ludicolo - Hydro Pump - Event
  (272, 27200, 56, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Ludicolo - Fake Out - Event
  (272, 27200, 252, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Taillow - Endure - Event
  (276, 27600, 203, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Slakoth - Sucker Punch - Event
  (287, 28700, 389, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 67),
  -- Nosepass - Ancient Power - Event
  (299, 29900, 246, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Sableye - Octazooka - Event
  (302, 30200, 190, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 90),
  -- Sableye - Tickle - Event
  (302, 30200, 321, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 91),
  -- Meditite - Endure - Event
  (307, 30700, 203, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 82),
  -- Roselia - Swift - Event
  (315, 31500, 129, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Spinda - Superpower - Event
  (327, 32700, 276, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 80),
  -- Altaria - False Swipe - Event
  (334, 33400, 206, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 70),
  -- Lunatone - Moonlight - Event
  (337, 33700, 236, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 74),
  -- Solrock - Morning Sun - Event
  (338, 33800, 234, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 79),
  -- Milotic - Mirror Coat - Event
  (350, 35000, 243, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Castform - Water Pulse - Event
  (351, 35100, 352, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Kecleon - Reflect Type - Event
  (352, 35200, 513, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 95),
  -- Banette - Cotton Guard - Event
  (354, 35400, 538, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Tropius - Silver Wind - Event
  (357, 35700, 318, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Snorunt - Water Pulse - Event
  (361, 36100, 352, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Walrein - Brine - Event
  (365, 36500, 362, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Clamperl - Captivate - Event
  (366, 36600, 445, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 41),
  -- Salamence - Dragon Dance - Event
  (373, 37300, 349, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Metagross - Double-Edge - Event
  (376, 37600, 38, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 72),
  -- Rayquaza - V-create - Event
  (384, 38400, 557, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Jirachi - Follow Me - Event
  (385, 38500, 266, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Jirachi - Meteor Mash - Event
  (385, 38500, 309, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Jirachi - Draco Meteor - Event
  (385, 38500, 434, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Deoxys - Dark Pulse - Event
  (386, 38600, 399, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Deoxys - Nasty Plot - Event
  (386, 38600, 417, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Deoxys (Attack) - Dark Pulse - Event
  (386, 38601, 399, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Deoxys (Attack) - Nasty Plot - Event
  (386, 38601, 417, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Deoxys (Defense) - Dark Pulse - Event
  (386, 38602, 399, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys (Defense) - Nasty Plot - Event
  (386, 38602, 417, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Deoxys (Speed) - Dark Pulse - Event
  (386, 38603, 399, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys (Speed) - Nasty Plot - Event
  (386, 38603, 417, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Piplup - Sing - Event
  (393, 39300, 47, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Staravia - Feather Dance - Event
  (397, 39700, 297, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Bidoof - Secret Power - Event
  (399, 39900, 290, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Combee - Air Cutter - Event
  (415, 41500, 314, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 9),
  -- Pachirisu - Shock Wave - Event
  (417, 41700, 351, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 65),
  -- Buizel - Water Pulse - Event
  (418, 41800, 352, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Cherubi - Bullet Seed - Event
  (420, 42000, 331, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Glameow - Secret Power - Event
  (431, 43100, 290, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 67),
  -- Stunky - Sucker Punch - Event
  (434, 43400, 389, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Spiritomb - Silver Wind - Event
  (442, 44200, 318, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Gible - Endure - Event
  (443, 44300, 203, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 65),
  -- Riolu - Focus Punch - Event
  (447, 44700, 264, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 73),
  -- Lucario - Bullet Punch - Event
  (448, 44800, 418, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or the Dream World.', 76),
  -- Togekiss - Present - Event
  (468, 46800, 217, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 12, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 52),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 12, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 52),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 12, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 52),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 12, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 52),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 12, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 52),
  -- Victini - Glaciate - Event
  (494, 49400, 549, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Victini - Bolt Strike - Event
  (494, 49400, 550, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Victini - Blue Flare - Event
  (494, 49400, 551, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Victini - V-create - Event
  (494, 49400, 557, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Victini - Fusion Flare - Event
  (494, 49400, 558, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Victini - Fusion Bolt - Event
  (494, 49400, 559, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Snivy - Aromatherapy - Event
  (495, 49500, 312, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Liepard - Encore - Event
  (510, 51000, 227, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Boldore - Curse - Event
  (525, 52500, 174, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Boldore - Heavy Slam - Event
  (525, 52500, 484, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Audino - Present - Event
  (531, 53100, 217, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 95),
  -- Gurdurr - Mach Punch - Event
  (533, 53300, 183, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Scolipede - Toxic Spikes - Event
  (545, 54500, 390, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Whimsicott - Beat Up - Event
  (547, 54700, 251, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Krookodile - Counter - Event
  (553, 55300, 68, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 83),
  -- Krookodile - Mean Look - Event
  (553, 55300, 212, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 84),
  -- Crustle - Counter - Event
  (558, 55800, 68, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Crustle - Night Slash - Event
  (558, 55800, 400, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Gothorita - Mirror Coat - Event
  (575, 57500, 243, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 75),
  -- Gothorita - Imprison - Event
  (575, 57500, 286, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 76),
  -- Duosion - Imprison - Event
  (578, 57800, 286, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Vanillish - Imprison - Event
  (583, 58300, 286, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Vanillish - Ice Shard - Event
  (583, 58300, 420, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Galvantula - Disable - Event
  (596, 59600, 50, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Galvantula - Pursuit - Event
  (596, 59600, 228, 12, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Volcarona - Morning Sun - Event
  (637, 63700, 234, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Reshiram - Mist - Event
  (643, 64300, 54, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Zekrom - Haze - Event
  (644, 64400, 114, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Genesect - Extreme Speed - Event
  (649, 64900, 245, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Genesect - Blaze Kick - Event
  (649, 64900, 299, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Genesect - Shift Gear - Event
  (649, 64900, 508, 12, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75);
