import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  SearchX,
} from 'lucide-react';
import { useSearch } from '../api/hooks';
import type { IssueStatus } from '../api/types';
import {
  EmptyState,
  ErrorAlert,
  StatusBadge,
  TableSkeleton,
  cardClass,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
} from '../components/ui';
import { statusTranslations } from '../utils/translations';

const LIMIT = 20;

const STATUSES: IssueStatus[] = ['todo', 'in_progress', 'review', 'done'];

export default function SearchPage() {
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [offset, setOffset] = useState(0);
  const { data, loading, error } = useSearch(
    query,
    status === '' ? undefined : status,
    LIMIT,
    offset
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOffset(0);
    setQuery(queryInput.trim());
  }

  const showLoading =
    loading || (query !== '' && data === null && error === null);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Поиск</h1>
        <p className="mt-1 text-sm text-slate-500">
          Находите задачи по названию, описанию или исполнителю.
        </p>
      </div>

      <form className={`${cardClass} p-4`} onSubmit={handleSubmit}>
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <label htmlFor="search-query" className="sr-only">
              Поисковый запрос
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="search-query"
              type="text"
              maxLength={200}
              placeholder="Искать задачи"
              className={`${inputClass} pl-10`}
              value={queryInput}
              onChange={(event) => setQueryInput(event.target.value)}
            />
          </div>

          <div className="relative lg:w-52">
            <label htmlFor="search-status" className="sr-only">
              Статус
            </label>
            <select
              id="search-status"
              className={`${inputClass} appearance-none pr-10`}
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setOffset(0);
              }}
            >
              <option value="">Все статусы</option>
              {STATUSES.map((value) => (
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

          <button className={`${primaryButtonClass} px-5`} type="submit">
            <Search className="h-4 w-4" aria-hidden="true" />
            Искать
          </button>
        </div>
      </form>

      {query === '' && (
        <EmptyState
          icon={Search}
          title="Введите запрос для поиска"
          description="Результаты появятся здесь после отправки запроса."
        />
      )}

      {showLoading && <TableSkeleton rows={5} />}

      {!showLoading && error !== null && <ErrorAlert message={error} />}

      {!showLoading && error === null && query !== '' && data !== null && data.items.length === 0 && (
        <EmptyState
          icon={SearchX}
          title="Ничего не найдено"
          description={`По запросу "${query}" ничего не найдено. Измените запрос или статус.`}
        />
      )}

      {!showLoading && error === null && data !== null && data.items.length > 0 && (
        <div className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50">
                <tr>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Название
                  </th>
                  <th
                    scope="col"
                    className="px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500"
                  >
                    Статус
                  </th>
                  <th
                    scope="col"
                    className="hidden px-6 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 sm:table-cell"
                  >
                    Исполнитель
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item) => (
                  <tr key={item.id} className="transition-colors hover:bg-slate-50">
                    <td className="max-w-xs px-6 py-4">
                      <Link
                        to={`/issues/${item.id}`}
                        className="font-medium text-slate-900 transition-colors hover:text-indigo-700"
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="hidden whitespace-nowrap px-6 py-4 text-slate-600 sm:table-cell">
                      {item.assignee === null ? (
                        <span className="text-slate-400">Не назначен</span>
                      ) : (
                        item.assignee
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {query !== '' && data !== null && data.total > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            {`Показано ${offset + 1}-${offset + data.items.length} из ${data.total}`}
          </p>
          <div className="flex items-center gap-2">
            <button
              className={secondaryButtonClass}
              type="button"
              disabled={offset === 0}
              onClick={() => setOffset((value) => Math.max(0, value - LIMIT))}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Назад
            </button>
            <button
              className={secondaryButtonClass}
              type="button"
              disabled={offset + LIMIT >= data.total}
              onClick={() => setOffset((value) => value + LIMIT)}
            >
              Вперёд
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
