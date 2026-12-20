-- Add optional 1-10 self-rating columns to five_percent_reflections table
ALTER TABLE five_percent_reflections ADD COLUMN rating_work INTEGER;
ALTER TABLE five_percent_reflections ADD COLUMN rating_family INTEGER;
ALTER TABLE five_percent_reflections ADD COLUMN rating_personal INTEGER;
ALTER TABLE five_percent_reflections ADD COLUMN rating_present INTEGER;
