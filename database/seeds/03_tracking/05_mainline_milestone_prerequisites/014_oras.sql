-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex curated mainline milestone order, following Bulbapedia's
-- Omega Ruby / Alpha Sapphire walkthrough.
-- Scope: Previous-step and unlock prerequisite links derived from seeded milestone definitions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Omega Ruby / Alpha Sapphire mainline milestone prerequisite links, in Red /
-- Blue's pattern: each Main Story beat suggests the one before it in Story
-- order, Post Game carries on from the Pokémon League, and each side-content
-- beat names the beat that opens it (opens-after).
-- ============================================================================

INSERT INTO tracking.mainline_milestone_prerequisites (
  milestone_id,
  prerequisite_milestone_id,
  version_group_id,
  prerequisite_kind_id,
  sort_order,
  notes
) VALUES
  -- Receive Pokédex <- Choose Starter
  (140002, 140001, 14, 1, 1, NULL),
  -- Stone Badge <- Receive Pokédex
  (140003, 140002, 14, 1, 1, NULL),
  -- Rusturf Tunnel <- Stone Badge
  (140034, 140003, 14, 1, 1, NULL),
  -- Knuckle Badge <- Rusturf Tunnel
  (140004, 140034, 14, 1, 1, NULL),
  -- Oceanic Museum <- Knuckle Badge
  (140035, 140004, 14, 1, 1, NULL),
  -- Dynamo Badge <- Oceanic Museum
  (140005, 140035, 14, 1, 1, NULL),
  -- Meteor Falls <- Dynamo Badge
  (140036, 140005, 14, 1, 1, NULL),
  -- Mt. Chimney <- Meteor Falls
  (140019, 140036, 14, 1, 1, NULL),
  -- Heat Badge <- Mt. Chimney
  (140007, 140019, 14, 1, 1, NULL),
  -- Balance Badge <- Heat Badge
  (140008, 140007, 14, 1, 1, NULL),
  -- Southern Island <- Balance Badge
  (140037, 140008, 14, 1, 1, NULL),
  -- Weather Institute <- Southern Island
  (140038, 140037, 14, 1, 1, NULL),
  -- Feather Badge <- Weather Institute
  (140009, 140038, 14, 1, 1, NULL),
  -- Mt. Pyre <- Feather Badge
  (140039, 140009, 14, 1, 1, NULL),
  -- Team Magma or Aqua Hideout <- Mt. Pyre
  (140040, 140039, 14, 1, 1, NULL),
  -- Mind Badge <- Team Magma or Aqua Hideout
  (140010, 140040, 14, 1, 1, NULL),
  -- Seafloor Cavern <- Mind Badge
  (140020, 140010, 14, 1, 1, NULL),
  -- Cave of Origin <- Seafloor Cavern
  (140033, 140020, 14, 1, 1, NULL),
  -- Rain Badge <- Cave of Origin
  (140011, 140033, 14, 1, 1, NULL),
  -- Pokémon League <- Rain Badge
  (140016, 140011, 14, 1, 1, NULL),
  -- Choose Johto Starter <- Pokémon League
  (140058, 140016, 14, 1, 1, NULL),
  -- Delta Episode <- Pokémon League
  (140018, 140016, 14, 1, 1, NULL),
  -- Choose Unova Starter <- Delta Episode
  (140059, 140018, 14, 1, 1, NULL),
  -- Choose Unova Starter <- Choose Johto Starter
  (140059, 140058, 14, 1, 2, NULL),
  -- Choose Sinnoh Starter <- Choose Unova Starter
  (140060, 140059, 14, 1, 1, 'Enter the Hall of Fame a second time first.'),
  -- Choose Fossil opens after Heat Badge
  (140006, 140007, 14, 4, 1, 'The Go-Goggles you get after the Heat Badge let you into the desert.'),
  -- Sealed Chamber opens after Mind Badge
  (140021, 140010, 14, 4, 1, 'Needs Dive, and a Relicanth and a Wailord.'),
  -- Regirock opens after Sealed Chamber
  (140042, 140021, 14, 4, 1, NULL),
  -- Regice opens after Sealed Chamber
  (140043, 140021, 14, 4, 1, NULL),
  -- Registeel opens after Sealed Chamber
  (140044, 140021, 14, 4, 1, NULL),
  -- Heatran opens after Cave of Origin
  (140022, 140033, 14, 4, 1, NULL),
  -- Ho-Oh or Lugia opens after Pokémon League
  (140023, 140016, 14, 4, 1, NULL),
  -- Cresselia opens after Pokémon League
  (140024, 140016, 14, 4, 1, NULL),
  -- Tornadus or Thundurus opens after Pokémon League
  (140045, 140016, 14, 4, 1, NULL),
  -- Landorus opens after Tornadus or Thundurus
  (140046, 140045, 14, 4, 1, 'Needs both Tornadus and Thundurus.'),
  -- Regigigas opens after Pokémon League
  (140026, 140016, 14, 4, 1, NULL),
  -- Raikou opens after Pokémon League
  (140047, 140016, 14, 4, 1, NULL),
  -- Entei opens after Pokémon League
  (140048, 140016, 14, 4, 1, NULL),
  -- Suicune opens after Pokémon League
  (140049, 140016, 14, 4, 1, NULL),
  -- Uxie opens after Pokémon League
  (140050, 140016, 14, 4, 1, NULL),
  -- Mesprit opens after Pokémon League
  (140051, 140016, 14, 4, 1, NULL),
  -- Azelf opens after Pokémon League
  (140052, 140016, 14, 4, 1, NULL),
  -- Palkia or Dialga opens after Pokémon League
  (140053, 140016, 14, 4, 1, NULL),
  -- Giratina opens after Palkia or Dialga
  (140054, 140053, 14, 4, 1, 'Needs both Dialga and Palkia.'),
  -- Cobalion opens after Pokémon League
  (140055, 140016, 14, 4, 1, NULL),
  -- Terrakion opens after Pokémon League
  (140056, 140016, 14, 4, 1, NULL),
  -- Virizion opens after Pokémon League
  (140057, 140016, 14, 4, 1, NULL),
  -- Reshiram or Zekrom opens after Pokémon League
  (140031, 140016, 14, 4, 1, NULL),
  -- Kyurem opens after Pokémon League
  (140032, 140016, 14, 4, 1, NULL),
  -- Mirage Spots opens after Cave of Origin
  (140041, 140033, 14, 4, 1, 'Needs the Eon Flute.');
