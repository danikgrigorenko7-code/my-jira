ALTER TABLE issues
  ADD COLUMN result_url text,
  ADD COLUMN result_comment text,
  ADD COLUMN deleted_at timestamptz DEFAULT NULL;

CREATE INDEX issues_deleted_at_idx ON issues(deleted_at);
