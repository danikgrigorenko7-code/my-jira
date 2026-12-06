import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useIssue, useUpdateIssue } from '../api/hooks';
import type {
  IssueHistoryEntry,
  IssuePriority,
  IssueStatus,
  IssueWithHistory,
} from '../api/types';

const PRIORITIES: IssuePriority[] = ['low', 'medium', 'high', 'critical'];

const ALLOWED_TRANSITIONS: Record<IssueStatus, IssueStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['review', 'todo'],
  review: ['done', 'in_progress'],
  done: ['in_progress'],
};

function formatHistory(entry: IssueHistoryEntry): string {
  if (entry.field === 'created') {
    return 'Issue created';
  }

  if (entry.old_value === null || entry.old_value === '') {
    return `${entry.field} set to ${entry.new_value ?? ''}`;
  }

  return `${entry.field}: ${entry.old_value} -> ${entry.new_value ?? ''}`;
}

type EditableFields = Partial<
  Pick<IssueWithHistory, 'title' | 'description' | 'priority' | 'assignee' | 'status'>
>;

export default function IssueDetailPage() {
  const { id = '' } = useParams();
  const { data, loading, error, refetch } = useIssue(id);
  const { update } = useUpdateIssue(id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<IssueStatus>('todo');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data === null) {
      return;
    }

    setTitle(data.title);
    setDescription(data.description ?? '');
    setPriority(data.priority);
    setAssignee(data.assignee ?? '');
    setStatus(data.status);
  }, [data]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (data === null) {
      return;
    }

    setFormError(null);

    const body: EditableFields = {};

    if (title !== data.title) {
      body.title = title;
    }

    if (description !== (data.description ?? '')) {
      body.description = description;
    }

    if (priority !== data.priority) {
      body.priority = priority;
    }

    const assigneeValue = assignee.trim() === '' ? null : assignee.trim();

    if (assigneeValue !== data.assignee) {
      body.assignee = assigneeValue;
    }

    if (status !== data.status) {
      body.status = status;
    }

    if (Object.keys(body).length === 0) {
      return;
    }

    setSaving(true);
    const result = await update(body);
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    refetch();
  }

  if (loading && data === null) {
    return <div>Loading</div>;
  }

  if (data === null) {
    if (error === 'issue not found') {
      return (
        <div>
          <p>Issue not found</p>
          <Link to="/">Back to issues</Link>
        </div>
      );
    }

    return (
      <div>
        {error !== null && <div className="error">{error}</div>}
        <Link to="/">Back to issues</Link>
      </div>
    );
  }

  const statusOptions: IssueStatus[] = [
    data.status,
    ...ALLOWED_TRANSITIONS[data.status],
  ];

  return (
    <div>
      <h1>{data.title}</h1>
      <p>
        <Link to="/">Back to issues</Link>
      </p>

      {error !== null && <div className="error">{error}</div>}

      <form className="form" onSubmit={handleSubmit}>
        {formError !== null && <div className="error">{formError}</div>}
        <div className="field">
          <label htmlFor="issue-status">Status</label>
          <select
            id="issue-status"
            value={status}
            onChange={(event) => setStatus(event.target.value as IssueStatus)}
          >
            {statusOptions.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="issue-priority">Priority</label>
          <select
            id="issue-priority"
            value={priority}
            onChange={(event) => setPriority(event.target.value as IssuePriority)}
          >
            {PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="issue-assignee">Assignee</label>
          <input
            id="issue-assignee"
            type="email"
            value={assignee}
            onChange={(event) => setAssignee(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="issue-title">Title</label>
          <input
            id="issue-title"
            type="text"
            required
            maxLength={255}
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="issue-description">Description</label>
          <textarea
            id="issue-description"
            maxLength={5000}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <button className="button" type="submit" disabled={saving}>
          Save
        </button>
      </form>

      <h2>History</h2>
      {data.history.length === 0 && <div className="muted">No history yet</div>}
      {data.history.length > 0 && (
        <ul className="list">
          {data.history.map((entry) => (
            <li key={entry.id} className="list-item">
              <div>{formatHistory(entry)}</div>
              <div className="muted">
                {new Date(entry.changed_at).toLocaleString()}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
