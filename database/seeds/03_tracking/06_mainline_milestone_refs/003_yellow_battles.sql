-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, and Pokémon Yellow pages.
-- Cross-check: Red / Blue tracking seed structure.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and the pret disassemblies.
-- Jessie & James: the pret pokeyellow disassembly's trainer parties and map
-- scripts, cross-checked with Bulbapedia's Team Rocket trio page.
-- Scope: Pokémon Yellow Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every required Yellow Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: Blue on Route
-- 22, the Elite Four, then Champion Blue. Jessie & James are fought at Mt.
-- Moon (once a Fossil is taken), the Rocket Hideout, Pokémon Tower and Silph
-- Co. A battle that is a milestone names it, in the order it is fought there.
-- A battle fought on the way sits on its own step of the route
-- (13_mainline_roadmap_steps), right after the place it is fought at, and
-- leads to the next required milestone.
-- ============================================================================

INSERT INTO tracking.mainline_battles (
  id,
  version_group_id,
  opponent_id,
  milestone_id,
  sort_order,
  player_side,
  team_size_limit,
  notes
) VALUES
  -- Receive Pikachu: Blue
  (2001, 2, 2014, 20001, 1, 'own-team', NULL, 'Oak''s Lab, Pallet Town'),
  -- Route 22, on the way: Blue
  (2002, 2, 2014, NULL, NULL, 'own-team', NULL, 'Skipped if you stay off Route 22 until you beat Brock.'),
  -- Boulder Badge: Brock
  (2003, 2, 2001, 20003, 1, 'own-team', NULL, NULL),
  -- Choose Fossil: Jessie & James
  (2004, 2, 2020, 20004, 1, 'own-team', NULL, 'Mt. Moon B2F, once you take a Fossil'),
  -- Cerulean City, on the way: Blue
  (2005, 2, 2014, NULL, NULL, 'own-team', NULL, 'At the north exit, before Nugget Bridge.'),
  -- Cascade Badge: Misty
  (2006, 2, 2002, 20005, 1, 'own-team', NULL, NULL),
  -- S.S. Anne: Blue
  (2007, 2, 2014, 20019, 1, 'own-team', NULL, 'S.S. Anne 2F, Vermilion City'),
  -- Thunder Badge: Lt. Surge
  (2008, 2, 2003, 20006, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (2009, 2, 2004, 20007, 1, 'own-team', NULL, NULL),
  -- Rocket Hideout: Jessie & James
  (2010, 2, 2020, 20020, 1, 'own-team', NULL, 'Rocket Hideout B4F, Celadon City, before Giovanni'),
  -- Rocket Hideout: Giovanni
  (2011, 2, 2015, 20020, 2, 'own-team', NULL, 'Rocket Hideout B4F, Celadon City'),
  -- Pokémon Tower: Blue
  (2012, 2, 2014, 20021, 1, 'own-team', NULL, 'Pokémon Tower 2F, Lavender Town'),
  -- Pokémon Tower: Marowak
  (2013, 2, 2021, 20021, 2, 'own-team', NULL, 'Pokémon Tower 6F. You can''t catch it, so beat it to pass.'),
  -- Pokémon Tower: Jessie & James
  (2014, 2, 2020, 20021, 3, 'own-team', NULL, 'Pokémon Tower 7F, Lavender Town'),
  -- Silph Co.: Blue
  (2015, 2, 2014, 20022, 1, 'own-team', NULL, 'Silph Co. 7F, Saffron City'),
  -- Silph Co.: Jessie & James
  (2016, 2, 2020, 20022, 2, 'own-team', NULL, 'Silph Co. 11F, Saffron City, before Giovanni'),
  -- Silph Co.: Giovanni
  (2017, 2, 2015, 20022, 3, 'own-team', NULL, 'Silph Co. 11F, Saffron City'),
  -- Marsh Badge: Sabrina
  (2018, 2, 2006, 20009, 1, 'own-team', NULL, NULL),
  -- Soul Badge: Koga
  (2019, 2, 2005, 20008, 1, 'own-team', NULL, NULL),
  -- Zapdos: Zapdos
  (2020, 2, 2016, 20023, 1, 'own-team', NULL, 'Power Plant. You can skip this battle.'),
  -- Articuno: Articuno
  (2021, 2, 2017, 20024, 1, 'own-team', NULL, 'Seafoam Islands B4F. You can skip this battle.'),
  -- Volcano Badge: Blaine
  (2022, 2, 2007, 20011, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Giovanni
  (2023, 2, 2008, 20012, 1, 'own-team', NULL, NULL),
  -- Route 22, on the way: Blue
  (2024, 2, 2014, NULL, NULL, 'own-team', NULL, NULL),
  -- Moltres: Moltres
  (2025, 2, 2018, 20025, 1, 'own-team', NULL, 'Victory Road 2F. You can skip this battle.'),
  -- Pokémon League: Lorelei
  (2026, 2, 2009, 20017, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (2027, 2, 2010, 20017, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Agatha
  (2028, 2, 2011, 20017, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (2029, 2, 2012, 20017, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Blue
  (2030, 2, 2013, 20017, 5, 'own-team', NULL, NULL),
  -- Mewtwo: Mewtwo
  (2031, 2, 2019, 20026, 1, 'own-team', NULL, 'Cerulean Cave B1F. You can skip this battle.');
