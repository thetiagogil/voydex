-- When you can first meet or catch a wild Pokémon (#514): the story step after
-- which a game lets you Surf, fish with a rod, find a swarm, see a raid den's
-- higher stars, catch a higher level or reach a place across water. The Team
-- Planner's battle check reads it to say when a planned Pokémon can join. The
-- rows arrive with the next game data swap.
CREATE TABLE tracking.mainline_encounter_unlocks (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    version_group_id integer NOT NULL,
    encounter_way_id integer REFERENCES reference.encounter_ways (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    location_id integer REFERENCES reference.locations (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    species_id integer REFERENCES reference.pokemon_species (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    minimum_level integer NOT NULL DEFAULT 1,
    sort_order integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_encounter_unlocks_step_fkey FOREIGN KEY (version_group_id, sort_order) REFERENCES tracking.mainline_roadmap_steps (version_group_id, sort_order) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT mainline_encounter_unlocks_names_what_check CHECK (encounter_way_id IS NOT NULL OR location_id IS NOT NULL),
    CONSTRAINT mainline_encounter_unlocks_minimum_level_check CHECK (minimum_level BETWEEN 1 AND 100),
    CONSTRAINT mainline_encounter_unlocks_unique UNIQUE NULLS NOT DISTINCT (version_group_id, encounter_way_id, location_id, species_id, minimum_level)
);

COMMENT ON TABLE tracking.mainline_encounter_unlocks IS 'What has to happen in a version group''s story before some of its wild Pokémon can be met or caught: Surf once you have the move and the badge it needs, a rod once someone hands it over, a swarm once one can appear, a raid den''s stars and the levels you can catch by badge, a place across water. A row covers every encounter that fits what it names (its way, place and species, from its level up), and an encounter waits for all the rows that cover it. One with none needs nothing but being there. An expansion''s encounters follow its base game''s rows too.';

COMMENT ON COLUMN tracking.mainline_encounter_unlocks.encounter_way_id IS 'The way of meeting them; null for every way.';

COMMENT ON COLUMN tracking.mainline_encounter_unlocks.location_id IS 'The place; null for every place.';

COMMENT ON COLUMN tracking.mainline_encounter_unlocks.species_id IS 'The one species it is about; null for every species.';

COMMENT ON COLUMN tracking.mainline_encounter_unlocks.minimum_level IS 'The lowest level it is about, against the encounter''s own lowest.';

COMMENT ON COLUMN tracking.mainline_encounter_unlocks.sort_order IS 'The step, by its place on the version group''s roadmap; they can be met once the step is done.';

ALTER TABLE tracking.mainline_encounter_unlocks ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_encounter_unlocks FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_encounter_unlocks TO authenticated;

GRANT ALL ON TABLE tracking.mainline_encounter_unlocks TO service_role;

CREATE POLICY mainline_encounter_unlocks_read_all ON tracking.mainline_encounter_unlocks
    FOR SELECT TO authenticated
    USING (TRUE);
