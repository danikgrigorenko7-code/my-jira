import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Inbox,
  Plus,
  X,
} from 'lucide-react';
import { useCreateProject, useIssues, useProjects } from '../api/hooks';
import type { IssueStatus } from '../api/types';
import {
  EmptyState,
  ErrorAlert,
  PriorityBadge,
  STATUS_LABELS,
  StatusBadge,
  TableSkeleton,
  cardClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/ui';

const LIMIT = 20;

const STATUSES: IssueStatus[] = ['todo', 'in_progress', 'review', 'done'];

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
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Issues</h1>
          <p className="mt-1 text-sm text-slate-500">
            Track work across all of your projects.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            className={secondaryButtonClass}
            type="button"
            onClick={() => {
              setShowForm(true);
              setFormError(null);
            }}
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            Create project
          </button>
          <Link className={primaryButtonClass} to="/issues/new">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create issue
          </Link>
        </div>
      </div>

      {projectsError !== null && <ErrorAlert message={projectsError} />}

      <div className={`${cardClass} p-4`}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <label
              htmlFor="project-filter"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Project
            </label>
            <div className="relative">
              <select
                id="project-filter"
                className={`${inputClass} appearance-none pr-10`}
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
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="status-filter"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Status
            </label>
            <div className="relative">
              <select
                id="status-filter"
                className={`${inputClass} appearance-none pr-10`}
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setOffset(0);
                }}
              >
                <option value="">All statuses</option>
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {STATUS_LABELS[value]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      </div>

      {loading && <TableSkeleton rows={6} />}

      {!loading && error !== null && <ErrorAlert message={error} />}

      {!loading && error === null && data !== null && data.items.length === 0 && (
        <EmptyState
          icon={Inbox}
          title="No issues found"
          description="Create your first issue or adjust the filters to see more results."
          action={
            <Link className={primaryButtonClass} to="/issues/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Create first issue
            </Link>
          }
        />
      )}

      {!loading && error === null && data !== null && data.items.length > 0 && (
        <div className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Title
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Status
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Priority
                  </th>
                  <th
                    scope="col"
                    className="hidden px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 md:table-cell"
                  >
                    Assignee
                  </th>
                  <th
                    scope="col"
                    className="hidden px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 lg:table-cell"
                  >
                    Updated
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((issue) => (
                  <tr key={issue.id} className="transition-colors hover:bg-slate-50">
                    <td className="max-w-xs px-6 py-4">
                      <Link
                        to={`/issues/${issue.id}`}
                        className="font-medium text-slate-900 transition-colors hover:text-indigo-700"
                      >
                        {issue.title}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500 lg:hidden">
                        {new Date(issue.updated_at).toLocaleString()}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <PriorityBadge priority={issue.priority} />
                    </td>
                    <td className="hidden whitespace-nowrap px-6 py-4 text-slate-600 md:table-cell">
                      {issue.assignee === null ? (
                        <span className="text-slate-400">Unassigned</span>
                      ) : (
                        issue.assignee
                      )}
                    </td>
                    <td className="hidden whitespace-nowrap px-6 py-4 text-slate-500 lg:table-cell">
                      {new Date(issue.updated_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {data !== null && data.total > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            {`Showing ${offset + 1}-${offset + data.items.length} of ${data.total}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              className={secondaryButtonClass}
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset((value) => Math.max(0, value - LIMIT))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Prev
            </button>
            <button
              className={secondaryButtonClass}
              type="button"
              disabled={offset + LIMIT >= data.total}
              onClick={() => setOffset((value) => value + LIMIT)}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-project-title"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="create-project-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Create project
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Group related issues under a short key.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close create project dialog"
                onClick={cancelCreateProject}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <form className="mt-6 space-y-4" onSubmit={handleCreateProject}>
              {formError !== null && <ErrorAlert message={formError} />}

              <div className="space-y-1.5">
                <label
                  htmlFor="project-key"
                  className="block text-sm font-medium text-slate-700"
                >
                  Key
                </label>
                <input
                  id="project-key"
                  type="text"
                  required
                  pattern="[A-Z0-9]{2,10}"
                  maxLength={10}
                  placeholder="PROJ"
                  className={inputClass}
                  value={projectKey}
                  onChange={(event) => setProjectKey(event.target.value.toUpperCase())}
                />
                <p className="text-xs text-slate-500">
                  2 to 10 uppercase letters or digits.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="project-name"
                  className="block text-sm font-medium text-slate-700"
                >
                  Name
                </label>
                <input
                  id="project-name"
                  type="text"
                  required
                  maxLength={255}
                  placeholder="First project"
                  className={inputClass}
                  value={projectName}
                  onChange={(event) => setProjectName(event.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="project-description"
                  className="block text-sm font-medium text-slate-700"
                >
                  Description
                </label>
                <textarea
                  id="project-description"
                  maxLength={2000}
                  rows={3}
                  placeholder="What is this project about?"
                  className={`${inputClass} resize-y`}
                  value={projectDescription}
                  onChange={(event) => setProjectDescription(event.target.value)}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  className={secondaryButtonClass}
                  type="button"
                  onClick={cancelCreateProject}
                >
                  Cancel
                </button>
                <button className={primaryButtonClass} type="submit" disabled={saving}>
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
