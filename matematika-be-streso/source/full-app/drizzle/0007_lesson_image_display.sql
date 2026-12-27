-- Existing images use their original display size until the teacher adjusts them.
CREATE TABLE IF NOT EXISTS lesson_image_display (
  id TEXT PRIMARY KEY NOT NULL REFERENCES lesson_images(id) ON DELETE CASCADE,
  width INTEGER NOT NULL CHECK (width BETWEEN 20 AND 100)
);
