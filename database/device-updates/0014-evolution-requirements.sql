-- Evolution conditions (#539): each way to evolve keeps what it takes as
-- finished lines, one per thing, in place of a summary the app took apart at
-- every ";". Until the next game data swap, a device's old rows show their
-- summary as one line.
ALTER TABLE reference.pokemon_evolution_edges
    ADD COLUMN requirements jsonb;

UPDATE
    reference.pokemon_evolution_edges
SET
    requirements = JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT('text', COALESCE(REPLACE(condition_summary, '; ', ', '), 'Condition not recorded'), 'mark', 'special'));

ALTER TABLE reference.pokemon_evolution_edges
    ALTER COLUMN requirements SET NOT NULL,
    DROP COLUMN condition_summary,
    ADD CONSTRAINT pokemon_evolution_edges_requirements_check CHECK (JSONB_TYPEOF(requirements) = 'array' AND JSONB_ARRAY_LENGTH(requirements) BETWEEN 1 AND 5);

COMMENT ON COLUMN reference.pokemon_evolution_edges.requirements IS 'What this way to evolve takes, as the app shows it: one line per thing, all needed at once. Each line is {"text", "mark"}: text is the finished words, mark the picture beside them (levelUp, item, trade, friendship, gender, time, location, party, games or special, a way no other mark stands for). A gender mark adds "gender" (female or male), a time mark adds "time" (day, dusk or night), and "item": true puts the edge''s item beside a level-up line.';
