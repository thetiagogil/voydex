-- A game's partner milestone is its first Story milestone, when that is a
-- choice of Pokémon. Before, it was the first choice of Pokémon anywhere in
-- Story, so Yellow (which hands you Pikachu) offered its fossils as partners.
CREATE OR REPLACE FUNCTION gameplay.find_mainline_partner_milestone (p_game_id integer)
    RETURNS integer
    LANGUAGE sql
    STABLE
    SECURITY INVOKER
    SET search_path = ''
    AS $$
    -- The partner milestone is the game's first milestone, in Story order,
    -- when its decision is a choice of Pokémon. A game that hands you your
    -- partner (Yellow, the Let's Go games) opens on another milestone and has
    -- none: a later choice of Pokémon (a fossil) is never the partner.
    SELECT
        CASE WHEN EXISTS (
            SELECT
                1
            FROM
                tracking.mainline_milestone_decision_options
            WHERE
                mainline_milestone_decision_options.milestone_id = mainline_milestones.id
                AND mainline_milestone_decision_options.pokemon_species_id IS NOT NULL) THEN
            mainline_milestones.id
        END
    FROM
        reference.games
        JOIN tracking.mainline_milestones ON mainline_milestones.version_group_id = games.version_group_id
            AND (mainline_milestones.game_id IS NULL
                OR mainline_milestones.game_id = games.id)
        JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            AND mainline_categories.version_group_id = mainline_milestones.version_group_id
    WHERE
        games.id = p_game_id
    ORDER BY
        mainline_categories.sort_order,
        mainline_milestones.sort_order,
        mainline_milestones.id
    LIMIT 1;
$$;

COMMENT ON FUNCTION gameplay.find_mainline_partner_milestone (INTEGER) IS 'The game''s partner milestone: its first milestone, in Story order, when its decision is a choice of Pokémon. Null when the game hands you your partner: a later choice of Pokémon (a fossil) is never the partner. Shared by the partner write functions. Runs as SECURITY INVOKER over client-readable tracking data.';
