export type User = {
  id: string;
  email: string;
};

export type Project = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  owner_id: string;
  created_at: string;
};

export type Issue = {
  id: string;
  project_id: string;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'critical';
  assignee: string | null;
  author_email: string;
  result_url: string | null;
  result_comment: string | null;
  created_at: string;
  updated_at: string;
};

export type IssueHistoryEntry = {
  id: string;
  issue_id: string;
  field: string;
  old_value: string | null;
  new_value: string | null;
  changed_by: string;
  changed_at: string;
};

export type IssueWithHistory = Issue & { history: IssueHistoryEntry[] };

export type SearchItem = {
  id: string;
  project_id: string;
  title: string;
  status: Issue['status'];
  assignee: string | null;
  result_url: string | null;
  result_comment: string | null;
  score: number;
};

export type Paginated<T> = { items: T[]; total: number };

export type IssueStatus = Issue['status'];
export type IssuePriority = Issue['priority'];
