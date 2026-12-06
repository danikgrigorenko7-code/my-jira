CREATE TABLE projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  name text NOT NULL,
  description text,
  owner_id uuid NOT NULL REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE issues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id),
  title text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'todo',
  priority text NOT NULL DEFAULT 'medium',
  assignee text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE workflow_transitions (
  id serial PRIMARY KEY,
  from_status text NOT NULL,
  to_status text NOT NULL,
  UNIQUE (from_status, to_status)
);

CREATE TABLE issue_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  issue_id uuid NOT NULL REFERENCES issues(id),
  field text NOT NULL,
  old_value text,
  new_value text,
  changed_by uuid NOT NULL REFERENCES users(id),
  changed_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX issues_project_id_idx ON issues(project_id);
CREATE INDEX issues_status_idx ON issues(status);
CREATE INDEX issues_updated_at_idx ON issues(updated_at DESC);
CREATE INDEX issue_history_issue_id_changed_at_idx ON issue_history(issue_id, changed_at DESC);

INSERT INTO workflow_transitions (from_status, to_status) VALUES
  ('todo', 'in_progress'),
  ('in_progress', 'review'),
  ('review', 'done'),
  ('review', 'in_progress'),
  ('in_progress', 'todo'),
  ('done', 'in_progress');
