ALTER TABLE issues ADD COLUMN author_id uuid REFERENCES users(id);

UPDATE issues
SET author_id = (
  SELECT id FROM users ORDER BY created_at ASC, email ASC LIMIT 1
)
WHERE author_id IS NULL;

ALTER TABLE issues ALTER COLUMN author_id SET NOT NULL;
