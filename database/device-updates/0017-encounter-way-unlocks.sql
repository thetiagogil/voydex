-- When you can first use a way of meeting Pokémon (#514): the story step
-- after which a game lets you Surf, fish with a rod, find a swarm and so on.
-- The Team Planner's battle check reads it to say when a planned Pokémon can
-- join. The rows arrive with the next game data swap.
CREATE TABLE tracking.mainline_encounter_way_unlocks (
    version_group_id integer NOT NULL,
    encounter_way_id integer NOT NULL REFERENCES reference.encounter_ways (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    sort_order integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_encounter_way_unlocks_pkey PRIMARY KEY (version_group_id, encounter_way_id),
    CONSTRAINT mainline_encounter_way_unlocks_step_fkey FOREIGN KEY (version_group_id, sort_order) REFERENCES tracking.mainline_roadmap_steps (version_group_id, sort_order) ON UPDATE CASCADE ON DELETE RESTRICT
);

COMMENT ON TABLE tracking.mainline_encounter_way_unlocks IS 'The roadmap step after which a way of meeting Pokémon can first be used in a version group: Surf once you have the move and the badge it needs, a rod once someone hands it over, a swarm once one can appear. A way with no row needs nothing but being there. An expansion''s ways count from its base game''s rows.';

COMMENT ON COLUMN tracking.mainline_encounter_way_unlocks.sort_order IS 'The step, by its place on the version group''s roadmap; the way can be used once the step is done.';

ALTER TABLE tracking.mainline_encounter_way_unlocks ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_encounter_way_unlocks FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_encounter_way_unlocks TO authenticated;

GRANT ALL ON TABLE tracking.mainline_encounter_way_unlocks TO service_role;

CREATE POLICY mainline_encounter_way_unlocks_read_all ON tracking.mainline_encounter_way_unlocks
    FOR SELECT TO authenticated
    USING (TRUE);
