-- Run once against Turso BEFORE deploying the code that uses these columns
-- (e.g. `turso db shell <db-name> < this-file.sql`).

-- Featured tab: shared display order for "What's The Word" across events + traxxx.
-- NULL = not ordered yet (sorts after ordered items).
ALTER TABLE events ADD COLUMN featured_position INTEGER;
ALTER TABLE traxxx_items ADD COLUMN featured_position INTEGER;

-- Shop tab: drag-and-drop order. Seed from id so the current order is kept.
ALTER TABLE shop_items ADD COLUMN position INTEGER NOT NULL DEFAULT 0;
UPDATE shop_items SET position = id;
