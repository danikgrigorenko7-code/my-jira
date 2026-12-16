import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  Clock,
  FileQuestion,
  Save,
  Trash2,
} from 'lucide-react';
import { useDeleteIssue, useIssue, useUpdateIssue, useUsers } from '../api/hooks';
import { useAuth } from '../auth/useAuth';
import type {
  IssueHistoryEntry,
  IssuePriority,
  IssueStatus,
  IssueWithHistory,
} from '../api/types';
import {
  EmptyState,
  ErrorAlert,
  PriorityBadge,
  StatusBadge,
  cardClass,
  dangerButtonClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import {
  fieldTranslations,
  formatDate,
  priorityTranslations,
  statusTranslations,
} from '../utils/translations';

const PRIORITIES: IssuePriority[] = ['low', 'medium', 'high', 'critical'];

const ALLOWED_TRANSITIONS: Record<IssueStatus, IssueStatus[]> = {
  todo: ['in_progress'],
  in_progress: ['review', 'todo'],
  review: ['done', 'in_progress'],
  done: ['in_progress'],
};

function formatFieldValue(field: string, value: string | null): string {
  if (field === 'status') {
    return value === null ? '' : statusTranslations[value as IssueStatus] ?? value;
  }

  if (field === 'priority') {
    return value === null ? '' : priorityTranslations[value as IssuePriority] ?? value;
  }

  if (field === 'assignee') {
    return value === null || value === '' ? 'Не назначен' : value;
  }

  return value ?? '';
}

function formatHistory(entry: IssueHistoryEntry): string {
  if (entry.field === 'created') {
    return 'Задача создана';
  }

  const label = fieldTranslations[entry.field] ?? entry.field;
  const newValue = formatFieldValue(entry.field, entry.new_value);

  if (entry.old_value === null || entry.old_value === '') {
    return `${label}: ${newValue}`;
  }

  return `${label}: ${formatFieldValue(entry.field, entry.old_value)} -> ${newValue}`;
}

function historyDotClass(field: string): string {
  if (field === 'created') {
    return 'bg-indigo-500';
  }

  if (field === 'status') {
    return 'bg-blue-500';
  }

  if (field === 'priority') {
    return 'bg-amber-500';
  }

  if (field === 'assignee') {
    return 'bg-emerald-500';
  }

  if (field === 'title') {
    return 'bg-violet-500';
  }

  if (field === 'description') {
    return 'bg-cyan-500';
  }

  return 'bg-slate-400';
}

type EditableFields = Partial<
  Pick<
    IssueWithHistory,
    'title' | 'description' | 'priority' | 'assignee' | 'status' | 'result_url' | 'result_comment'
  >
>;

export default function IssueDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const { data, loading, error, refetch } = useIssue(id);
  const { data: users, error: usersError } = useUsers();
  const { update } = useUpdateIssue(id);
  const { deleteIssue } = useDeleteIssue(id);
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<IssuePriority>('medium');
  const [assignee, setAssignee] = useState('');
  const [status, setStatus] = useState<IssueStatus>('todo');
  const [resultUrl, setResultUrl] = useState('');
  const [resultComment, setResultComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (data === null) {
      return;
    }

    setTitle(data.title);
    setDescription(data.description ?? '');
    setPriority(data.priority);
    setAssignee(data.assignee ?? '');
    setStatus(data.status);
    setResultUrl(data.result_url ?? '');
    setResultComment(data.result_comment ?? '');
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

    if (resultUrl !== (data.result_url ?? '')) {
      body.result_url = resultUrl.trim();
    }

    if (resultComment !== (data.result_comment ?? '')) {
      body.result_comment = resultComment.trim();
    }

    if (status === 'review' || status === 'done') {
      const effectiveResultUrl = body.result_url ?? data.result_url ?? '';
      const effectiveResultComment = body.result_comment ?? data.result_comment ?? '';

      if (effectiveResultUrl.trim() === '' || effectiveResultComment.trim() === '') {
        setFormError('Для завершения задачи необходимо прикрепить ссылку и комментарий');
        return;
      }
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

  async function handleDelete() {
    if (!window.confirm('Вы уверены, что хотите удалить задачу?')) {
      return;
    }

    setFormError(null);
    setDeleting(true);
    const result = await deleteIssue();
    setDeleting(false);

    if (!result.ok) {
      setFormError(result.error);
      return;
    }

    navigate('/');
  }

  if (loading && data === null) {
    return (
      <div className="space-y-6">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <div className={`${cardClass} space-y-5 p-6`}>
              <div className="h-8 w-2/3 animate-pulse rounded bg-slate-200" />
              <div className="h-32 w-full animate-pulse rounded-lg bg-slate-100" />
            </div>
            <div className={`${cardClass} space-y-4 p-6`}>
              <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                  <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-24 animate-pulse rounded-xl border border-slate-200 bg-white" />
            <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (data === null) {
    if (error === 'Задача не найдена') {
      return (
        <EmptyState
          icon={FileQuestion}
          title="Задача не найдена"
          description="Возможно, задача была удалена или ссылка неверна."
          action={
            <Link className={secondaryButtonClass} to="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Вернуться к задачам
            </Link>
          }
        />
      );
    }

    return (
      <div className="space-y-4">
        {error !== null && <ErrorAlert message={error} />}
        <Link className={secondaryButtonClass} to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Вернуться к задачам
        </Link>
      </div>
    );
  }

  const isAuthor = user !== null && user.email === data.author_email;
  const isAssignee =
    user !== null && data.assignee !== null && user.email === data.assignee;
  const canChangeStatus = isAuthor || isAssignee;
  const canEditResult = isAuthor || isAssignee;

  const statusOptions: IssueStatus[] = [
    data.status,
    ...ALLOWED_TRANSITIONS[data.status].filter((value) => value !== 'done' || isAuthor),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Назад к задачам
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          {isAuthor && (
            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-200">
              Вы автор
            </span>
          )}
          {isAssignee && (
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
              Вы исполнитель
            </span>
          )}
          <StatusBadge status={data.status} />
          <PriorityBadge priority={data.priority} />
          {isAuthor && (
            <button
              type="button"
              className={dangerButtonClass}
              onClick={handleDelete}
              disabled={deleting}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Удалить задачу
            </button>
          )}
        </div>
      </div>

      {error !== null && <ErrorAlert message={error} />}

      <form className="space-y-6" onSubmit={handleSubmit}>
        <section className={`${cardClass} p-6`}>
          {formError !== null && (
            <div className="mb-5">
              <ErrorAlert message={formError} />
            </div>
          )}
          {usersError !== null && (
            <div className="mb-5">
              <ErrorAlert message={usersError} />
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="issue-title"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
            >
              Название
            </label>
            <input
              id="issue-title"
              type="text"
              required
              maxLength={255}
              disabled={!isAuthor}
              className="w-full rounded-lg border-0 bg-transparent px-0 py-1 text-2xl font-bold tracking-tight text-slate-900 transition-colors placeholder:text-slate-400 focus:outline-none focus:ring-0 disabled:cursor-not-allowed disabled:text-slate-500"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <p className="text-sm text-slate-500">Автор: {data.author_email}</p>
          </div>
        </section>

        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_260px] xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="space-y-6">
            <section className={`${cardClass} p-6`}>
              <div className="space-y-1.5">
                <label
                  htmlFor="issue-description"
                  className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  Описание
                </label>
                <textarea
                  id="issue-description"
                  maxLength={5000}
                  rows={8}
                  placeholder="Добавьте контекст, критерии приёмки или заметки"
                  disabled={!isAuthor}
                  className={`${inputClass} resize-y`}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>
            </section>

            <section className={`${cardClass} p-6`}>
              <h2 className="text-lg font-semibold text-slate-900">Решение</h2>
              <p className="mt-1 text-sm text-slate-500">
                Заполняется исполнителем или автором задачи.
              </p>

              <div className="mt-4 space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="issue-result-url"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {fieldTranslations.result_url}
                  </label>
                  <input
                    id="issue-result-url"
                    type="url"
                    maxLength={2048}
                    placeholder="https://example.com/solution"
                    disabled={!canEditResult}
                    className={inputClass}
                    value={resultUrl}
                    onChange={(event) => setResultUrl(event.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="issue-result-comment"
                    className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    {fieldTranslations.result_comment}
                  </label>
                  <textarea
                    id="issue-result-comment"
                    rows={4}
                    maxLength={5000}
                    placeholder="Что было сделано"
                    disabled={!canEditResult}
                    className={`${inputClass} resize-y`}
                    value={resultComment}
                    onChange={(event) => setResultComment(event.target.value)}
                  />
                </div>
              </div>
            </section>

            <section className={`${cardClass} p-6`}>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-slate-400" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-slate-900">История изменений</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  {data.history.length}
                </span>
              </div>

              {data.history.length === 0 && (
                <p className="mt-4 text-sm text-slate-500">История пока пуста</p>
              )}

              {data.history.length > 0 && (
                <ol className="mt-5">
                  {data.history.map((entry, index) => (
                    <li key={entry.id} className="relative pb-5 pl-7 last:pb-0">
                      {index < data.history.length - 1 && (
                        <span
                          className="absolute left-[5px] top-3 h-full w-px bg-slate-200"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={`absolute left-0 top-1.5 h-3 w-3 rounded-full ring-4 ring-white ${historyDotClass(entry.field)}`}
                        aria-hidden="true"
                      />
                      <p className="text-sm font-medium text-slate-800">
                        {formatHistory(entry)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {formatDate(entry.changed_at)}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>

          <aside className="space-y-4">
            <section className={`${cardClass} p-4`}>
              <label
                htmlFor="issue-status"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Статус
              </label>
              <div className="relative mt-2">
                <select
                  id="issue-status"
                  className={`${inputClass} appearance-none pr-10`}
                  value={status}
                  disabled={!canChangeStatus}
                  onChange={(event) => setStatus(event.target.value as IssueStatus)}
                >
                  {statusOptions.map((value) => (
                    <option key={value} value={value}>
                      {statusTranslations[value]}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
              {isAssignee && !isAuthor && data.status === 'review' && (
                <p className="mt-2 text-xs text-slate-500">
                  Перевод в статус «Готово» выполняет автор задачи.
                </p>
              )}
            </section>

            <section className={`${cardClass} p-4`}>
              <label
                htmlFor="issue-priority"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Приоритет
              </label>
              <div className="relative mt-2">
                <select
                  id="issue-priority"
                  className={`${inputClass} appearance-none pr-10`}
                  value={priority}
                  disabled={!isAuthor}
                  onChange={(event) => setPriority(event.target.value as IssuePriority)}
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
            </section>

            <section className={`${cardClass} p-4`}>
              <label
                htmlFor="issue-assignee"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Исполнитель
              </label>
              <div className="relative mt-2">
                <select
                  id="issue-assignee"
                  className={`${inputClass} appearance-none pr-10`}
                  value={assignee}
                  onChange={(event) => setAssignee(event.target.value)}
                >
                  <option value="">Не назначен</option>
                  {users !== null &&
                    users.map((userOption) => (
                      <option key={userOption.id} value={userOption.email}>
                        {userOption.email}
                      </option>
                    ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
              </div>
            </section>

            <button
              className={`${primaryButtonClass} w-full py-2.5`}
              type="submit"
              disabled={saving}
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              Сохранить изменения
            </button>
            <p className="px-1 text-xs text-slate-500">
              Каждое изменение фиксируется в истории задачи.
            </p>
          </aside>
        </div>
      </form>
    </div>
  );
}
