-- The ID changes list can also name a milestone that counts, new in a game
-- that already shipped: Plays already past it get it ticked. The entries a
-- device followed so far were all removals or renumberings.
ALTER TABLE device.id_changes
    ADD COLUMN added boolean NOT NULL DEFAULT FALSE;
