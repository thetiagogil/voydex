-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex curated mainline milestone order, following Bulbapedia's
-- Ultra Sun / Ultra Moon walkthrough.
-- Scope: Previous-step and unlock prerequisite links derived from seeded milestone definitions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Ultra Sun / Ultra Moon mainline milestone prerequisite links, in Red /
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
  (160002, 160001, 16, 1, 1, NULL),
  -- Iki Town Festival <- Receive Pokédex
  (160033, 160002, 16, 1, 1, NULL),
  -- Ilima's Trial <- Iki Town Festival
  (160003, 160033, 16, 1, 1, NULL),
  -- Hala's Grand Trial <- Ilima's Trial
  (160004, 160003, 16, 1, 1, NULL),
  -- Lana's Trial <- Hala's Grand Trial
  (160005, 160004, 16, 1, 1, NULL),
  -- Kiawe's Trial <- Lana's Trial
  (160006, 160005, 16, 1, 1, NULL),
  -- Mallow's Trial <- Kiawe's Trial
  (160007, 160006, 16, 1, 1, NULL),
  -- Olivia's Grand Trial <- Mallow's Trial
  (160008, 160007, 16, 1, 1, NULL),
  -- Nihilego <- Olivia's Grand Trial
  (160034, 160008, 16, 1, 1, NULL),
  -- Sophocles's Trial <- Nihilego
  (160009, 160034, 16, 1, 1, NULL),
  -- Acerola's Trial <- Sophocles's Trial
  (160010, 160009, 16, 1, 1, NULL),
  -- Po Town <- Acerola's Trial
  (160035, 160010, 16, 1, 1, NULL),
  -- Nanu's Grand Trial <- Po Town
  (160011, 160035, 16, 1, 1, NULL),
  -- Aether Paradise <- Nanu's Grand Trial
  (160023, 160011, 16, 1, 1, NULL),
  -- Vast Poni Canyon Trial <- Aether Paradise
  (160013, 160023, 16, 1, 1, NULL),
  -- Ultra Necrozma <- Vast Poni Canyon Trial
  (160015, 160013, 16, 1, 1, NULL),
  -- Mina's Trial <- Ultra Necrozma
  (160012, 160015, 16, 1, 1, NULL),
  -- Hapu's Grand Trial <- Mina's Trial
  (160014, 160012, 16, 1, 1, NULL),
  -- Pokémon League <- Hapu's Grand Trial
  (160020, 160014, 16, 1, 1, NULL),
  -- Team Rainbow Rocket <- Pokémon League
  (160022, 160020, 16, 1, 1, NULL),
  -- Solgaleo or Lunala opens after Pokémon League
  (160024, 160020, 16, 4, 1, NULL),
  -- Necrozma opens after Hapu's Grand Trial
  (160025, 160014, 16, 4, 1, NULL),
  -- Tapu Koko opens after Pokémon League
  (160026, 160020, 16, 4, 1, NULL),
  -- Tapu Lele opens after Pokémon League
  (160027, 160020, 16, 4, 1, NULL),
  -- Tapu Bulu opens after Pokémon League
  (160028, 160020, 16, 4, 1, NULL),
  -- Tapu Fini opens after Pokémon League
  (160029, 160020, 16, 4, 1, NULL),
  -- Zygarde opens after Pokémon League
  (160030, 160020, 16, 4, 1, NULL),
  -- Blacephalon or Stakataka opens after Pokémon League
  (160031, 160020, 16, 4, 1, NULL),
  -- Ilima's Bonus Trial opens after Pokémon League
  (160032, 160020, 16, 4, 1, NULL),
  -- Ultra Space Wilds opens after Pokémon League
  (160036, 160020, 16, 4, 1, NULL);
