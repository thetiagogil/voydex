-- A Story milestone can carry what History says once it is recorded, in the
-- past tense (Beat Giovanni in the Rocket Hideout). The game data that fills
-- it arrives with the next swap.
ALTER TABLE tracking.mainline_milestones
    ADD COLUMN history_title text;

ALTER TABLE tracking.mainline_milestones
    ADD CONSTRAINT mainline_milestones_history_title_length_check CHECK (history_title IS NULL OR CHAR_LENGTH(BTRIM(history_title)) BETWEEN 1 AND 60);

COMMENT ON COLUMN tracking.mainline_milestones.history_title IS 'What History says once the milestone is recorded, in the past tense (Beat Giovanni in the Rocket Hideout). NULL where a rule writes it from the milestone''s kind (a badge, a trial, a legendary Pokémon, a person you beat) or the name says enough.';
