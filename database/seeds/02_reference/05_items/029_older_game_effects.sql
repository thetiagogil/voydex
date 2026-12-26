-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Serebii and Bulbapedia item pages, as for the items themselves.
-- Cross-check: Pokemon Showdown's item texts for each generation.
-- Scope note: the item's own row says what it does in the newest games that
-- have it. A game is listed here only when it has the item and the item works
-- differently there.
-- ============================================================================
-- File Scope
-- ============================================================================
-- What a held item does in an older game where it worked differently.
-- Table: reference.item_version_group_effects
-- ============================================================================

INSERT INTO reference.item_version_group_effects (item_id, version_group_id, effect_summary)
VALUES
  -- Griseous Orb in Platinum
  (1, 9, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in HeartGold / SoulSilver
  (1, 10, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Black / White
  (1, 11, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Black 2 / White 2
  (1, 12, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in X / Y
  (1, 13, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Omega Ruby / Alpha Sapphire
  (1, 14, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Sun / Moon
  (1, 15, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Ultra Sun / Ultra Moon
  (1, 16, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Sword / Shield
  (1, 18, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Griseous Orb in Brilliant Diamond / Shining Pearl
  (1, 21, 'Changes Giratina to its Origin Forme and raises the power of its Dragon- and Ghost-type moves by 20%.'),
  -- Metal Coat in Gold / Silver
  (70, 3, 'Raises the power of Steel-type moves by 10%. Onix and Scyther evolve when traded holding it.'),
  -- Metal Coat in Crystal
  (70, 4, 'Raises the power of Steel-type moves by 10%. Onix and Scyther evolve when traded holding it.'),
  -- Metal Coat in Ruby / Sapphire
  (70, 5, 'Raises the power of Steel-type moves by 10%. Onix and Scyther evolve when traded holding it.'),
  -- Metal Coat in FireRed / LeafGreen
  (70, 6, 'Raises the power of Steel-type moves by 10%. Onix and Scyther evolve when traded holding it.'),
  -- Metal Coat in Emerald
  (70, 7, 'Raises the power of Steel-type moves by 10%. Onix and Scyther evolve when traded holding it.'),
  -- Dragon Scale in Gold / Silver
  (71, 3, 'Raises the power of Dragon-type moves by 10%. Seadra evolves into Kingdra when traded while holding it.'),
  -- Dragon Scale in Crystal
  (71, 4, 'Raises the power of Dragon-type moves by 10%. Seadra evolves into Kingdra when traded while holding it.'),
  -- Sitrus Berry in Ruby / Sapphire
  (187, 5, 'Restores 30 HP when the holder''s HP falls to half or less.'),
  -- Sitrus Berry in FireRed / LeafGreen
  (187, 6, 'Restores 30 HP when the holder''s HP falls to half or less.'),
  -- Sitrus Berry in Emerald
  (187, 7, 'Restores 30 HP when the holder''s HP falls to half or less.'),
  -- Figy Berry in Ruby / Sapphire
  (188, 5, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Emerald
  (188, 7, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Diamond / Pearl
  (188, 8, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Platinum
  (188, 9, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in X / Y
  (188, 13, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Omega Ruby / Alpha Sapphire
  (188, 14, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Sun / Moon
  (188, 15, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Figy Berry in Ultra Sun / Ultra Moon
  (188, 16, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Attack.'),
  -- Wiki Berry in Ruby / Sapphire
  (189, 5, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Emerald
  (189, 7, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Diamond / Pearl
  (189, 8, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Platinum
  (189, 9, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in HeartGold / SoulSilver
  (189, 10, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in X / Y
  (189, 13, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Omega Ruby / Alpha Sapphire
  (189, 14, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Sun / Moon
  (189, 15, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Wiki Berry in Ultra Sun / Ultra Moon
  (189, 16, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Sp. Atk.'),
  -- Mago Berry in Ruby / Sapphire
  (190, 5, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Emerald
  (190, 7, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Diamond / Pearl
  (190, 8, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Platinum
  (190, 9, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in X / Y
  (190, 13, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Omega Ruby / Alpha Sapphire
  (190, 14, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Sun / Moon
  (190, 15, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Mago Berry in Ultra Sun / Ultra Moon
  (190, 16, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Speed.'),
  -- Aguav Berry in Ruby / Sapphire
  (191, 5, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Emerald
  (191, 7, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Diamond / Pearl
  (191, 8, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Platinum
  (191, 9, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in HeartGold / SoulSilver
  (191, 10, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in X / Y
  (191, 13, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Omega Ruby / Alpha Sapphire
  (191, 14, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Sun / Moon
  (191, 15, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Aguav Berry in Ultra Sun / Ultra Moon
  (191, 16, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Sp. Def.'),
  -- Iapapa Berry in Ruby / Sapphire
  (192, 5, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in FireRed / LeafGreen
  (192, 6, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Emerald
  (192, 7, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Diamond / Pearl
  (192, 8, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Platinum
  (192, 9, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in HeartGold / SoulSilver
  (192, 10, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in X / Y
  (192, 13, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Omega Ruby / Alpha Sapphire
  (192, 14, 'Restores an eighth of max HP at half HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Sun / Moon
  (192, 15, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Iapapa Berry in Ultra Sun / Ultra Moon
  (192, 16, 'Restores half of max HP at a quarter HP or less. Confuses a holder whose nature lowers Defense.'),
  -- Black Belt in Gold / Silver
  (310, 3, 'Raises the power of Fighting-type moves by 10%.'),
  -- Black Belt in Crystal
  (310, 4, 'Raises the power of Fighting-type moves by 10%.'),
  -- Black Belt in Ruby / Sapphire
  (310, 5, 'Raises the power of Fighting-type moves by 10%.'),
  -- Black Belt in Emerald
  (310, 7, 'Raises the power of Fighting-type moves by 10%.'),
  -- Black Glasses in Gold / Silver
  (311, 3, 'Raises the power of Dark-type moves by 10%.'),
  -- Black Glasses in Crystal
  (311, 4, 'Raises the power of Dark-type moves by 10%.'),
  -- Black Glasses in Ruby / Sapphire
  (311, 5, 'Raises the power of Dark-type moves by 10%.'),
  -- Black Glasses in FireRed / LeafGreen
  (311, 6, 'Raises the power of Dark-type moves by 10%.'),
  -- Black Glasses in Emerald
  (311, 7, 'Raises the power of Dark-type moves by 10%.'),
  -- Charcoal in Gold / Silver
  (312, 3, 'Raises the power of Fire-type moves by 10%.'),
  -- Charcoal in Crystal
  (312, 4, 'Raises the power of Fire-type moves by 10%.'),
  -- Charcoal in Ruby / Sapphire
  (312, 5, 'Raises the power of Fire-type moves by 10%.'),
  -- Charcoal in Emerald
  (312, 7, 'Raises the power of Fire-type moves by 10%.'),
  -- Dragon Fang in Gold / Silver
  (313, 3, 'Does nothing for the Pokémon holding it.'),
  -- Dragon Fang in Crystal
  (313, 4, 'Does nothing for the Pokémon holding it.'),
  -- Dragon Fang in Ruby / Sapphire
  (313, 5, 'Raises the power of Dragon-type moves by 10%.'),
  -- Dragon Fang in FireRed / LeafGreen
  (313, 6, 'Raises the power of Dragon-type moves by 10%.'),
  -- Dragon Fang in Emerald
  (313, 7, 'Raises the power of Dragon-type moves by 10%.'),
  -- Hard Stone in Gold / Silver
  (315, 3, 'Raises the power of Rock-type moves by 10%.'),
  -- Hard Stone in Crystal
  (315, 4, 'Raises the power of Rock-type moves by 10%.'),
  -- Hard Stone in Ruby / Sapphire
  (315, 5, 'Raises the power of Rock-type moves by 10%.'),
  -- Hard Stone in FireRed / LeafGreen
  (315, 6, 'Raises the power of Rock-type moves by 10%.'),
  -- Hard Stone in Emerald
  (315, 7, 'Raises the power of Rock-type moves by 10%.'),
  -- Magnet in Gold / Silver
  (316, 3, 'Raises the power of Electric-type moves by 10%.'),
  -- Magnet in Crystal
  (316, 4, 'Raises the power of Electric-type moves by 10%.'),
  -- Magnet in Ruby / Sapphire
  (316, 5, 'Raises the power of Electric-type moves by 10%.'),
  -- Magnet in FireRed / LeafGreen
  (316, 6, 'Raises the power of Electric-type moves by 10%.'),
  -- Magnet in Emerald
  (316, 7, 'Raises the power of Electric-type moves by 10%.'),
  -- Miracle Seed in Gold / Silver
  (317, 3, 'Raises the power of Grass-type moves by 10%.'),
  -- Miracle Seed in Crystal
  (317, 4, 'Raises the power of Grass-type moves by 10%.'),
  -- Miracle Seed in Ruby / Sapphire
  (317, 5, 'Raises the power of Grass-type moves by 10%.'),
  -- Miracle Seed in Emerald
  (317, 7, 'Raises the power of Grass-type moves by 10%.'),
  -- Mystic Water in Gold / Silver
  (318, 3, 'Raises the power of Water-type moves by 10%.'),
  -- Mystic Water in Crystal
  (318, 4, 'Raises the power of Water-type moves by 10%.'),
  -- Mystic Water in Ruby / Sapphire
  (318, 5, 'Raises the power of Water-type moves by 10%.'),
  -- Mystic Water in Emerald
  (318, 7, 'Raises the power of Water-type moves by 10%.'),
  -- Never-Melt Ice in Gold / Silver
  (319, 3, 'Raises the power of Ice-type moves by 10%.'),
  -- Never-Melt Ice in Crystal
  (319, 4, 'Raises the power of Ice-type moves by 10%.'),
  -- Never-Melt Ice in Ruby / Sapphire
  (319, 5, 'Raises the power of Ice-type moves by 10%.'),
  -- Never-Melt Ice in FireRed / LeafGreen
  (319, 6, 'Raises the power of Ice-type moves by 10%.'),
  -- Never-Melt Ice in Emerald
  (319, 7, 'Raises the power of Ice-type moves by 10%.'),
  -- Poison Barb in Gold / Silver
  (321, 3, 'Raises the power of Poison-type moves by 10%.'),
  -- Poison Barb in Crystal
  (321, 4, 'Raises the power of Poison-type moves by 10%.'),
  -- Poison Barb in Ruby / Sapphire
  (321, 5, 'Raises the power of Poison-type moves by 10%.'),
  -- Poison Barb in FireRed / LeafGreen
  (321, 6, 'Raises the power of Poison-type moves by 10%.'),
  -- Poison Barb in Emerald
  (321, 7, 'Raises the power of Poison-type moves by 10%.'),
  -- Sharp Beak in Gold / Silver
  (323, 3, 'Raises the power of Flying-type moves by 10%.'),
  -- Sharp Beak in Crystal
  (323, 4, 'Raises the power of Flying-type moves by 10%.'),
  -- Sharp Beak in Ruby / Sapphire
  (323, 5, 'Raises the power of Flying-type moves by 10%.'),
  -- Sharp Beak in FireRed / LeafGreen
  (323, 6, 'Raises the power of Flying-type moves by 10%.'),
  -- Sharp Beak in Emerald
  (323, 7, 'Raises the power of Flying-type moves by 10%.'),
  -- Silk Scarf in Ruby / Sapphire
  (324, 5, 'Raises the power of Normal-type moves by 10%.'),
  -- Silk Scarf in FireRed / LeafGreen
  (324, 6, 'Raises the power of Normal-type moves by 10%.'),
  -- Silk Scarf in Emerald
  (324, 7, 'Raises the power of Normal-type moves by 10%.'),
  -- Silver Powder in Gold / Silver
  (325, 3, 'Raises the power of Bug-type moves by 10%.'),
  -- Silver Powder in Crystal
  (325, 4, 'Raises the power of Bug-type moves by 10%.'),
  -- Silver Powder in Ruby / Sapphire
  (325, 5, 'Raises the power of Bug-type moves by 10%.'),
  -- Silver Powder in FireRed / LeafGreen
  (325, 6, 'Raises the power of Bug-type moves by 10%.'),
  -- Silver Powder in Emerald
  (325, 7, 'Raises the power of Bug-type moves by 10%.'),
  -- Soft Sand in Ruby / Sapphire
  (326, 5, 'Raises the power of Ground-type moves by 10%.'),
  -- Soft Sand in FireRed / LeafGreen
  (326, 6, 'Raises the power of Ground-type moves by 10%.'),
  -- Soft Sand in Emerald
  (326, 7, 'Raises the power of Ground-type moves by 10%.'),
  -- Spell Tag in Gold / Silver
  (327, 3, 'Raises the power of Ghost-type moves by 10%.'),
  -- Spell Tag in Crystal
  (327, 4, 'Raises the power of Ghost-type moves by 10%.'),
  -- Spell Tag in Ruby / Sapphire
  (327, 5, 'Raises the power of Ghost-type moves by 10%.'),
  -- Spell Tag in FireRed / LeafGreen
  (327, 6, 'Raises the power of Ghost-type moves by 10%.'),
  -- Spell Tag in Emerald
  (327, 7, 'Raises the power of Ghost-type moves by 10%.'),
  -- Twisted Spoon in Ruby / Sapphire
  (328, 5, 'Raises the power of Psychic-type moves by 10%.'),
  -- Twisted Spoon in FireRed / LeafGreen
  (328, 6, 'Raises the power of Psychic-type moves by 10%.'),
  -- Twisted Spoon in Emerald
  (328, 7, 'Raises the power of Psychic-type moves by 10%.'),
  -- Normal Gem in Black / White
  (329, 11, 'Gives the holder''s first Normal-type move 50% more power, then is used up.'),
  -- Normal Gem in Black 2 / White 2
  (329, 12, 'Gives the holder''s first Normal-type move 50% more power, then is used up.'),
  -- Sea Incense in Ruby / Sapphire
  (347, 5, 'Raises the power of Water-type moves by 5%. A Marill or Azumarill parent holding it lays an Azurill Egg.'),
  -- Sea Incense in FireRed / LeafGreen
  (347, 6, 'Raises the power of Water-type moves by 5%. A Marill or Azumarill parent holding it lays an Azurill Egg.'),
  -- Sea Incense in Emerald
  (347, 7, 'Raises the power of Water-type moves by 5%. A Marill or Azumarill parent holding it lays an Azurill Egg.'),
  -- Lax Incense in Ruby / Sapphire
  (348, 5, 'Lowers the accuracy of moves used on the holder by 5%. A Wobbuffet parent holding it lays a Wynaut Egg.'),
  -- Lax Incense in FireRed / LeafGreen
  (348, 6, 'Lowers the accuracy of moves used on the holder by 5%. A Wobbuffet parent holding it lays a Wynaut Egg.'),
  -- Lax Incense in Emerald
  (348, 7, 'Lowers the accuracy of moves used on the holder by 5%. A Wobbuffet parent holding it lays a Wynaut Egg.'),
  -- Soul Dew in Ruby / Sapphire
  (358, 5, 'Raises Latias''s and Latios''s Sp. Atk and Sp. Def by 50%.'),
  -- Soul Dew in Emerald
  (358, 7, 'Raises Latias''s and Latios''s Sp. Atk and Sp. Def by 50%.'),
  -- Soul Dew in HeartGold / SoulSilver
  (358, 10, 'Raises Latias''s and Latios''s Sp. Atk and Sp. Def by 50%.'),
  -- Soul Dew in Black 2 / White 2
  (358, 12, 'Raises Latias''s and Latios''s Sp. Atk and Sp. Def by 50%.'),
  -- Soul Dew in Omega Ruby / Alpha Sapphire
  (358, 14, 'Raises Latias''s and Latios''s Sp. Atk and Sp. Def by 50%.'),
  -- Light Ball in Ruby / Sapphire
  (364, 5, 'Doubles Pikachu''s Sp. Atk.'),
  -- Light Ball in Emerald
  (364, 7, 'Doubles Pikachu''s Sp. Atk. A Pikachu or Raichu parent holding it passes Volt Tackle to its Pichu Egg.'),
  -- Light Ball in Diamond / Pearl
  (364, 8, 'Doubles the power of Pikachu''s moves. A Pikachu or Raichu parent holding it passes Volt Tackle to its Pichu Egg.'),
  -- Light Ball in Platinum
  (364, 9, 'Doubles the power of Pikachu''s moves. A Pikachu or Raichu parent holding it passes Volt Tackle to its Pichu Egg.'),
  -- Light Ball in HeartGold / SoulSilver
  (364, 10, 'Doubles the power of Pikachu''s moves. A Pikachu or Raichu parent holding it passes Volt Tackle to its Pichu Egg.'),
  -- Binding Band in Black / White
  (376, 11, 'Makes the holder''s binding moves, such as Wrap and Fire Spin, deal an eighth of max HP each turn instead of a sixteenth.'),
  -- Binding Band in Black 2 / White 2
  (376, 12, 'Makes the holder''s binding moves, such as Wrap and Fire Spin, deal an eighth of max HP each turn instead of a sixteenth.'),
  -- Grip Claw in Diamond / Pearl
  (397, 8, 'Makes the holder''s binding moves, such as Wrap, last 5 turns.'),
  -- Grip Claw in Platinum
  (397, 9, 'Makes the holder''s binding moves, such as Wrap, last 5 turns.'),
  -- Grip Claw in HeartGold / SoulSilver
  (397, 10, 'Makes the holder''s binding moves, such as Wrap, last 5 turns.'),
  -- Icy Rock in Diamond / Pearl
  (400, 8, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Platinum
  (400, 9, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in HeartGold / SoulSilver
  (400, 10, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Black / White
  (400, 11, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Black 2 / White 2
  (400, 12, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in X / Y
  (400, 13, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Omega Ruby / Alpha Sapphire
  (400, 14, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Sun / Moon
  (400, 15, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Ultra Sun / Ultra Moon
  (400, 16, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Sword / Shield
  (400, 18, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Icy Rock in Brilliant Diamond / Shining Pearl
  (400, 21, 'Makes hail started by the holder last 8 turns instead of 5.'),
  -- Mental Herb in Ruby / Sapphire
  (408, 5, 'Frees the holder from infatuation once, then is used up.'),
  -- Mental Herb in Emerald
  (408, 7, 'Frees the holder from infatuation once, then is used up.'),
  -- Mental Herb in Diamond / Pearl
  (408, 8, 'Frees the holder from infatuation once, then is used up.'),
  -- Mental Herb in Platinum
  (408, 9, 'Frees the holder from infatuation once, then is used up.'),
  -- Mental Herb in HeartGold / SoulSilver
  (408, 10, 'Frees the holder from infatuation once, then is used up.'),
  -- Power Weight in Diamond / Pearl
  (439, 8, 'Gives 4 extra HP EVs per battle but halves Speed.'),
  -- Power Weight in Platinum
  (439, 9, 'Gives 4 extra HP EVs per battle but halves Speed.'),
  -- Power Weight in HeartGold / SoulSilver
  (439, 10, 'Gives 4 extra HP EVs per battle but halves Speed. A parent holding it passes on its HP IV.'),
  -- Power Weight in Black / White
  (439, 11, 'Gives 4 extra HP EVs per battle but halves Speed. A parent holding it passes on its HP IV.'),
  -- Power Weight in Black 2 / White 2
  (439, 12, 'Gives 4 extra HP EVs per battle but halves Speed. A parent holding it passes on its HP IV.'),
  -- Power Weight in X / Y
  (439, 13, 'Gives 4 extra HP EVs per battle but halves Speed. A parent holding it passes on its HP IV.'),
  -- Power Weight in Omega Ruby / Alpha Sapphire
  (439, 14, 'Gives 4 extra HP EVs per battle but halves Speed. A parent holding it passes on its HP IV.'),
  -- Power Bracer in Diamond / Pearl
  (440, 8, 'Gives 4 extra Attack EVs per battle but halves Speed.'),
  -- Power Bracer in Platinum
  (440, 9, 'Gives 4 extra Attack EVs per battle but halves Speed.'),
  -- Power Bracer in HeartGold / SoulSilver
  (440, 10, 'Gives 4 extra Attack EVs per battle but halves Speed. A parent holding it passes on its Attack IV.'),
  -- Power Bracer in Black / White
  (440, 11, 'Gives 4 extra Attack EVs per battle but halves Speed. A parent holding it passes on its Attack IV.'),
  -- Power Bracer in Black 2 / White 2
  (440, 12, 'Gives 4 extra Attack EVs per battle but halves Speed. A parent holding it passes on its Attack IV.'),
  -- Power Bracer in X / Y
  (440, 13, 'Gives 4 extra Attack EVs per battle but halves Speed. A parent holding it passes on its Attack IV.'),
  -- Power Bracer in Omega Ruby / Alpha Sapphire
  (440, 14, 'Gives 4 extra Attack EVs per battle but halves Speed. A parent holding it passes on its Attack IV.'),
  -- Power Belt in Diamond / Pearl
  (441, 8, 'Gives 4 extra Defense EVs per battle but halves Speed.'),
  -- Power Belt in Platinum
  (441, 9, 'Gives 4 extra Defense EVs per battle but halves Speed.'),
  -- Power Belt in HeartGold / SoulSilver
  (441, 10, 'Gives 4 extra Defense EVs per battle but halves Speed. A parent holding it passes on its Defense IV.'),
  -- Power Belt in Black / White
  (441, 11, 'Gives 4 extra Defense EVs per battle but halves Speed. A parent holding it passes on its Defense IV.'),
  -- Power Belt in Black 2 / White 2
  (441, 12, 'Gives 4 extra Defense EVs per battle but halves Speed. A parent holding it passes on its Defense IV.'),
  -- Power Belt in X / Y
  (441, 13, 'Gives 4 extra Defense EVs per battle but halves Speed. A parent holding it passes on its Defense IV.'),
  -- Power Belt in Omega Ruby / Alpha Sapphire
  (441, 14, 'Gives 4 extra Defense EVs per battle but halves Speed. A parent holding it passes on its Defense IV.'),
  -- Power Lens in Diamond / Pearl
  (442, 8, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed.'),
  -- Power Lens in Platinum
  (442, 9, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed.'),
  -- Power Lens in HeartGold / SoulSilver
  (442, 10, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed. A parent holding it passes on its Sp. Atk IV.'),
  -- Power Lens in Black / White
  (442, 11, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed. A parent holding it passes on its Sp. Atk IV.'),
  -- Power Lens in Black 2 / White 2
  (442, 12, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed. A parent holding it passes on its Sp. Atk IV.'),
  -- Power Lens in X / Y
  (442, 13, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed. A parent holding it passes on its Sp. Atk IV.'),
  -- Power Lens in Omega Ruby / Alpha Sapphire
  (442, 14, 'Gives 4 extra Sp. Atk EVs per battle but halves Speed. A parent holding it passes on its Sp. Atk IV.'),
  -- Power Band in Diamond / Pearl
  (443, 8, 'Gives 4 extra Sp. Def EVs per battle but halves Speed.'),
  -- Power Band in Platinum
  (443, 9, 'Gives 4 extra Sp. Def EVs per battle but halves Speed.'),
  -- Power Band in HeartGold / SoulSilver
  (443, 10, 'Gives 4 extra Sp. Def EVs per battle but halves Speed. A parent holding it passes on its Sp. Def IV.'),
  -- Power Band in Black / White
  (443, 11, 'Gives 4 extra Sp. Def EVs per battle but halves Speed. A parent holding it passes on its Sp. Def IV.'),
  -- Power Band in Black 2 / White 2
  (443, 12, 'Gives 4 extra Sp. Def EVs per battle but halves Speed. A parent holding it passes on its Sp. Def IV.'),
  -- Power Band in X / Y
  (443, 13, 'Gives 4 extra Sp. Def EVs per battle but halves Speed. A parent holding it passes on its Sp. Def IV.'),
  -- Power Band in Omega Ruby / Alpha Sapphire
  (443, 14, 'Gives 4 extra Sp. Def EVs per battle but halves Speed. A parent holding it passes on its Sp. Def IV.'),
  -- Power Anklet in Diamond / Pearl
  (444, 8, 'Gives 4 extra Speed EVs per battle but halves Speed.'),
  -- Power Anklet in Platinum
  (444, 9, 'Gives 4 extra Speed EVs per battle but halves Speed.'),
  -- Power Anklet in HeartGold / SoulSilver
  (444, 10, 'Gives 4 extra Speed EVs per battle but halves Speed. A parent holding it passes on its Speed IV.'),
  -- Power Anklet in Black / White
  (444, 11, 'Gives 4 extra Speed EVs per battle but halves Speed. A parent holding it passes on its Speed IV.'),
  -- Power Anklet in Black 2 / White 2
  (444, 12, 'Gives 4 extra Speed EVs per battle but halves Speed. A parent holding it passes on its Speed IV.'),
  -- Power Anklet in X / Y
  (444, 13, 'Gives 4 extra Speed EVs per battle but halves Speed. A parent holding it passes on its Speed IV.'),
  -- Power Anklet in Omega Ruby / Alpha Sapphire
  (444, 14, 'Gives 4 extra Speed EVs per battle but halves Speed. A parent holding it passes on its Speed IV.');
