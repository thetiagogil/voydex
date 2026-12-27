-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex product definition.
-- Cross-check: Bulbapedia, Serebii, and PokemonDB terminology.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Pokémon, move, and item availability method lookup rows.
-- ============================================================================
INSERT INTO reference.availability_methods (id, slug, name, description, sort_order)
VALUES
  -- Native Encounter
  (1, 'native_encounter', 'Native Encounter', 'Found in the wild.', 1),
  -- Static Encounter
  (2, 'static_encounter', 'Static Encounter', 'Waits in one fixed spot. It is not a random wild Pokémon.', 2),
  -- Starter
  (3, 'starter', 'Starter', 'One of the first partners you choose from.', 3),
  -- Gift
  (4, 'gift', 'Gift', 'Given to you by a character, or won as a prize.', 4),
  -- In-Game Trade
  (5, 'in_game_trade', 'In-Game Trade', 'A character trades it for one of your Pokémon.', 5),
  -- Fossil Restoration
  (6, 'fossil_restoration', 'Fossil Restoration', 'Revived from a fossil.', 6),
  -- Evolution
  (7, 'evolution', 'Evolution', 'Evolve an earlier stage that the game has.', 7),
  -- Breeding
  (8, 'breeding', 'Breeding', 'Breed its family and hatch the Egg.', 8),
  -- Roaming Encounter
  (9, 'roaming_encounter', 'Roaming Encounter', 'Roams the map and moves from place to place once it is set loose.', 9),
  -- Raid or Special Encounter
  (10, 'raid_or_special', 'Raid or Special Encounter', 'Found in raids, outbreaks, dens and similar special encounters.', 10),
  -- Event
  (11, 'event', 'Event', 'Only from an official event or giveaway.', 11),
  -- External Trade
  (12, 'external_trade', 'External Trade', 'Not found in this game. Trade it from a game that can trade with this one.', 12),
  -- Transfer Only
  (13, 'transfer_only', 'Transfer Only', 'Not found in this game. It can only be moved in from an older game or a transfer service.', 13);