import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCreateProject, useIssues, useProjects } from '../api/hooks';

const LIMIT = 20;

const STATUSES = ['todo', 'in_progress', 'review', 'done'];

export default function IssuesPage() {
  const { data: projects, error: projectsError, refetch: refetchProjects } = useProjects();
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [offset, setOffset] = useState(0);
  const { data, loading, error } = useIssues({
    project_id: projectId === '' ? undefined : projectId,
    status: status === '' ? undefined : status,
    limit: LIMIT,
    offset,
  });

  const { create } = useCreateProject();
  const [showForm, setShowForm] = useState(false);
  const [projectKey, setProjectKey] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectDescription, setProjectDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);

    const body: { key: string; name: string; description?: string } = {
      key: projectKey.trim(),
      name: projectName.trim(),
    };

    if (projectDescription.trim() !== '') {
      body.description = projectDescription.trim();
    }

    const result = await create(body);
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    setShowForm(false);
    setProjectKey('');
    setProjectName('');
    setProjectDescription('');
    refetchProjects();
  }

  function cancelCreateProject() {
    setShowForm(false);
    setProjectKey('');
    setProjectName('');
    setProjectDescription('');
    setFormError(null);
  }

  return (
    <div>
      <h1>Issues</h1>

      <div className="row">
        <Link className="button" to="/issues/new">
          Create issue
        </Link>
        <button
          className="button"
          type="button"
          onClick={() => {
            setShowForm((value) => !value);
            setFormError(null);
          }}
        >
          Create project
        </button>
      </div>

      {showForm && (
        <form className="form" onSubmit={handleCreateProject}>
          <h2>Create project</h2>
          {formError !== null && <div className="error">{formError}</div>}
          <div className="field">
            <label htmlFor="project-key">Key</label>
            <input
              id="project-key"
              type="text"
              required
              pattern="[A-Z0-9]{2,10}"
              maxLength={10}
              value={projectKey}
              onChange={(event) => setProjectKey(event.target.value.toUpperCase())}
            />
          </div>
          <div className="field">
            <label htmlFor="project-name">Name</label>
            <input
              id="project-name"
              type="text"
              required
              maxLength={255}
              value={projectName}
              onChange={(event) => setProjectName(event.target.value)}
            />
          </div>
          <div className="field">
            <label htmlFor="project-description">Description</label>
            <textarea
              id="project-description"
              maxLength={2000}
              value={projectDescription}
              onChange={(event) => setProjectDescription(event.target.value)}
            />
          </div>
          <div className="row">
            <button className="button" type="submit" disabled={saving}>
              Save
            </button>
            <button className="button" type="button" onClick={cancelCreateProject}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {projectsError !== null && <div className="error">{projectsError}</div>}

      <div className="row">
        <label htmlFor="project-filter">Project</label>
        <select
          id="project-filter"
          value={projectId}
          onChange={(event) => {
            setProjectId(event.target.value);
            setOffset(0);
          }}
        >
          <option value="">All projects</option>
          {projects !== null &&
            projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.key} {project.name}
              </option>
            ))}
        </select>

        <label htmlFor="status-filter">Status</label>
        <select
          id="status-filter"
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setOffset(0);
          }}
        >
          <option value="">All statuses</option>
          {STATUSES.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      {loading && <div>Loading</div>}
      {error !== null && <div className="error">{error}</div>}

      {!loading && error === null && data !== null && data.items.length === 0 && (
        <div className="muted">No issues yet</div>
      )}

      {data !== null && data.items.length > 0 && (
        <ul className="list">
          {data.items.map((issue) => (
            <li key={issue.id} className="list-item">
              <Link to={`/issues/${issue.id}`}>
                <div className="row">
                  <strong>{issue.title}</strong>
                  <span>{issue.status}</span>
                  <span>{issue.priority}</span>
                  <span>{issue.assignee === null ? 'Unassigned' : issue.assignee}</span>
                  <span className="muted">
                    {new Date(issue.updated_at).toLocaleString()}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="row">
        <button
          className="button"
          type="button"
          disabled={offset === 0}
          onClick={() => setOffset((value) => Math.max(0, value - LIMIT))}
        >
          Prev
        </button>
        <button
          className="button"
          type="button"
          disabled={data === null || offset + LIMIT >= data.total}
          onClick={() => setOffset((value) => value + LIMIT)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
