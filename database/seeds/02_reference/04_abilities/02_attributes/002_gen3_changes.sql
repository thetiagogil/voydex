-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PokemonDB ability list and ability pages for concise effect summaries.
-- Cross-check: Bulbapedia ability pages for generation/version behavior changes.
-- Sanity: PokeAPI ability changelog CSV for older machine-readable change hints.
-- Scope: product-facing summaries for mainline playthrough-game abilities.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Emerald ability change-point summaries.
-- Effect summary is intentionally concise; deeper simulator mechanics belong in docs.
-- ============================================================================

INSERT INTO reference.ability_attributes (ability_id, version_group_start_id, effect_summary)
VALUES
  -- Static
  (9, 7, 'Contact may paralyze the attacker. As lead, makes Electric-type wild encounters more likely.'),
  -- Compound Eyes
  (14, 7, 'Boosts accuracy. As lead, makes wild held items more common.'),
  -- Suction Cups
  (21, 7, 'Prevents forced switching. As lead, makes fishing bites more likely.'),
  -- Intimidate
  (22, 7, 'Lowers opposing Attack on entry. As lead, lowers encounters with weaker wild Pokémon.'),
  -- Synchronize
  (28, 7, 'Mirrors poison, paralysis, or burn. As lead, makes same-nature wild encounters more likely.'),
  -- Lightning Rod
  (31, 7, 'Redirects Electric-type moves without absorbing them or raising Sp. Atk. As lead, increases Match Call activity.'),
  -- Magma Armor
  (40, 7, 'Prevents freezing. Halves Egg hatch cycles while in the party.'),
  -- Magnet Pull
  (42, 7, 'Traps Steel-type Pokémon. As lead, makes Steel-type wild encounters more likely.'),
  -- Pressure
  (46, 7, 'Makes opposing moves use 1 extra PP. As lead, makes higher-level wild encounters more likely.'),
  -- Flame Body
  (49, 7, 'Contact may burn the attacker. Halves Egg hatch cycles while in the party.'),
  -- Keen Eye
  (51, 7, 'Prevents accuracy drops. As lead, lowers encounters with weaker wild Pokémon.'),
  -- Hyper Cutter
  (52, 7, 'Prevents Attack drops. Doubles Cut''s grass-clearing radius while in the party.'),
  -- Hustle
  (55, 7, 'Boosts Attack but lowers physical move accuracy. As lead, makes higher-level wild encounters more likely.'),
  -- Cute Charm
  (56, 7, 'Contact may infatuate the attacker. As lead, makes opposite-gender wild encounters more likely.'),
  -- Sticky Hold
  (60, 7, 'Prevents held item theft. As lead, makes fishing bites more likely.'),
  -- Swarm
  (68, 7, 'Powers up Bug-type moves in a pinch. As lead, makes wild Pokémon cries more common.'),
  -- Arena Trap
  (71, 7, 'Traps grounded opposing Pokémon. As lead, increases wild encounter rate.'),
  -- Vital Spirit
  (72, 7, 'Prevents sleep. As lead, makes higher-level wild encounters more likely.'),
  -- White Smoke
  (73, 7, 'Prevents stat drops caused by opposing Pokémon. As lead, lowers wild encounter rate.');
