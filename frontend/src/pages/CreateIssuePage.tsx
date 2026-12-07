import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, FolderKanban, Plus } from 'lucide-react';
import { useCreateIssue, useProjects, useUsers } from '../api/hooks';
import type { IssuePriority } from '../api/types';
import {
  EmptyState,
  ErrorAlert,
  FormSkeleton,
  cardClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import { priorityTranslations } from '../utils/translations';

const PRIORITIES: IssuePriority[] = ['low', 'medium', 'high', 'critical'];

export default function CreateIssuePage() {
  const { data: projects, loading, error } = useProjects();
  const { data: users, error: usersError } = useUsers();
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
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Назад к задачам
        </Link>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Создать задачу
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Добавьте новую задачу в один из ваших проектов.
          </p>
        </div>
      </div>

      {loading && <FormSkeleton />}

      {!loading && error !== null && <ErrorAlert message={error} />}

      {!loading && error === null && projects !== null && !hasProjects && (
        <EmptyState
          icon={FolderKanban}
          title="Проектов пока нет"
          description="Сначала создайте проект, затем добавьте в него задачи."
          action={
            <Link className={primaryButtonClass} to="/">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Создать проект
            </Link>
          }
        />
      )}

      {!loading && error === null && hasProjects && (
        <form className={`${cardClass} space-y-5 p-6`} onSubmit={handleSubmit}>
          {formError !== null && <ErrorAlert message={formError} />}
          {usersError !== null && <ErrorAlert message={usersError} />}

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="issue-project"
                className="block text-sm font-medium text-slate-700"
              >
                Проект
              </label>
              <div className="relative">
                <select
                  id="issue-project"
                  required
                  className={`${inputClass} appearance-none pr-10`}
                  value={projectId}
                  onChange={(event) => setProjectId(event.target.value)}
                >
                  {projects.map((project) => (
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
                htmlFor="issue-priority"
                className="block text-sm font-medium text-slate-700"
              >
                Приоритет
              </label>
              <div className="relative">
                <select
                  id="issue-priority"
                  className={`${inputClass} appearance-none pr-10`}
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                >
                  {PRIORITIES.map((value) => (
                    <option key={value} value={value}>
                      {priorityTranslations[value]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="issue-title"
                className="block text-sm font-medium text-slate-700"
              >
                Название
              </label>
              <input
                id="issue-title"
                type="text"
                required
                maxLength={255}
                placeholder="Краткое описание задачи"
                className={inputClass}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="issue-description"
                className="block text-sm font-medium text-slate-700"
              >
                Описание
              </label>
              <textarea
                id="issue-description"
                maxLength={5000}
                rows={6}
                placeholder="Добавьте контекст, шаги воспроизведения или ожидаемое поведение"
                className={`${inputClass} resize-y`}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label
                htmlFor="issue-assignee"
                className="block text-sm font-medium text-slate-700"
              >
                Исполнитель
              </label>
              <div className="relative">
                <select
                  id="issue-assignee"
                  className={`${inputClass} appearance-none pr-10`}
                  value={assignee}
                  onChange={(event) => setAssignee(event.target.value)}
                >
                  <option value="">Не назначен</option>
                  {users !== null &&
                    users.map((user) => (
                      <option key={user.id} value={user.email}>
                        {user.email}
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

          <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <Link className={secondaryButtonClass} to="/">
              Отмена
            </Link>
            <button
              className={`${primaryButtonClass} px-6 py-2.5`}
              type="submit"
              disabled={saving}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Создать
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
