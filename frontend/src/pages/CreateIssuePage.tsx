import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCreateIssue, useProjects } from '../api/hooks';

const PRIORITIES = ['low', 'medium', 'high', 'critical'];

export default function CreateIssuePage() {
  const { data: projects, loading, error } = useProjects();
  const { create } = useCreateIssue();
  const navigate = useNavigate();

  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [assignee, setAssignee] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (projectId === '' && projects !== null && projects.length > 0) {
      setProjectId(projects[0].id);
    }
  }, [projectId, projects]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaving(true);

    const body: {
      project_id: string;
      title: string;
      description?: string;
      priority?: string;
      assignee?: string;
    } = {
      project_id: projectId,
      title: title.trim(),
      priority,
    };

    if (description.trim() !== '') {
      body.description = description.trim();
    }

    if (assignee.trim() !== '') {
      body.assignee = assignee.trim();
    }

    const result = await create(body);
    setSaving(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    navigate(`/issues/${result.data.id}`);
  }

  const hasProjects = projects !== null && projects.length > 0;

  return (
    <div>
      <h1>Create issue</h1>
      <p>
        <Link to="/">Back to issues</Link>
      </p>

      {loading && <div>Loading</div>}
      {!loading && error !== null && <div className="error">{error}</div>}

      {!loading && error === null && projects !== null && !hasProjects && (
        <div>
          <p className="muted">No projects yet</p>
          <Link to="/">Back to issues</Link>
        </div>
      )}

      {!loading && error === null && hasProjects && (
        <form className="form" onSubmit={handleSubmit}>
          {formError !== null && <div className="error">{formError}</div>}
          <div className="field">
            <label htmlFor="issue-project">Project</label>
            <select
              id="issue-project"
              required
              value={projectId}
              onChange={(event) => setProjectId(event.target.value)}
            >
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.key} {project.name}
                </option>
              ))}
            </select>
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
          <div className="field">
            <label htmlFor="issue-priority">Priority</label>
            <select
              id="issue-priority"
              value={priority}
              onChange={(event) => setPriority(event.target.value)}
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
          <button className="button" type="submit" disabled={saving}>
            Create
          </button>
        </form>
      )}
    </div>
  );
}
