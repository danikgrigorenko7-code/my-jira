import { useEffect, useState } from 'react';
import { apiFetch } from './client';
import type {
  Issue,
  IssueWithHistory,
  Paginated,
  Project,
  SearchItem,
  User,
} from './types';
import { translateApiError } from '../utils/translations';

type ApiResult<T> = { ok: true; data: T } | { ok: false; error: string };

type QueryValue = string | number | undefined;

function buildQuery(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  return query === '' ? '' : `?${query}`;
}

async function readError(response: Response, fallback: string): Promise<string> {
  try {
    const data = (await response.json()) as { error?: unknown };

    if (typeof data.error === 'string') {
      return translateApiError(data.error);
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function redirectToLogin() {
  const redirect = `${window.location.pathname}${window.location.search}`;
  window.location.assign(`/login?redirect=${encodeURIComponent(redirect)}`);
}

async function request<T>(
  path: string,
  fallback: string,
  options: RequestInit = {}
): Promise<ApiResult<T>> {
  try {
    const response = await apiFetch(path, options);

    if (response.status === 401) {
      redirectToLogin();
      return { ok: false, error: 'Требуется авторизация' };
    }

    if (!response.ok) {
      return { ok: false, error: await readError(response, fallback) };
    }

    const data = (await response.json()) as T;
    return { ok: true, data };
  } catch {
    return { ok: false, error: 'Ошибка сети' };
  }
}

export function useProjects() {
  const [data, setData] = useState<Project[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    void request<Project[]>('/projects', 'Не удалось загрузить проекты').then((result) => {
      if (cancelled) {
        return;
      }

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [version]);

  function refetch() {
    setVersion((value) => value + 1);
  }

  return { data, loading, error, refetch };
}

export function useIssues(filters: {
  project_id?: string;
  status?: string;
  limit?: number;
  offset?: number;
}) {
  const { project_id, status, limit, offset } = filters;
  const [data, setData] = useState<Paginated<Issue> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    const path = `/issues${buildQuery({ project_id, status, limit, offset })}`;

    void request<Paginated<Issue>>(path, 'Не удалось загрузить задачи').then((result) => {
      if (cancelled) {
        return;
      }

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [project_id, status, limit, offset, version]);

  function refetch() {
    setVersion((value) => value + 1);
  }

  return { data, loading, error, refetch };
}

export function useIssue(id: string) {
  const [data, setData] = useState<IssueWithHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (id === '') {
      setData(null);
      setError(null);
      setLoading(false);

      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    setError(null);

    void request<IssueWithHistory>(
      `/issues/${encodeURIComponent(id)}`,
      'Не удалось загрузить задачу'
    ).then((result) => {
      if (cancelled) {
        return;
      }

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id, version]);

  function refetch() {
    setVersion((value) => value + 1);
  }

  return { data, loading, error, refetch };
}

export function useSearch(
  q: string,
  status?: string,
  limit?: number,
  offset?: number
) {
  const query = q.trim();
  const [data, setData] = useState<Paginated<SearchItem> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    if (query === '') {
      setData(null);
      setError(null);
      setLoading(false);

      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    setError(null);

    const path = `/search${buildQuery({ q: query, status, limit, offset })}`;

    void request<Paginated<SearchItem>>(path, 'Не удалось выполнить поиск').then((result) => {
      if (cancelled) {
        return;
      }

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [query, status, limit, offset, version]);

  function refetch() {
    setVersion((value) => value + 1);
  }

  return { data, loading, error, refetch };
}

export function useUsers() {
  const [data, setData] = useState<User[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError(null);

    void request<User[]>('/users', 'Не удалось загрузить пользователей').then((result) => {
      if (cancelled) {
        return;
      }

      if (result.ok) {
        setData(result.data);
      } else {
        setError(result.error);
      }

      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [version]);

  function refetch() {
    setVersion((value) => value + 1);
  }

  return { data, loading, error, refetch };
}

export function useCreateProject() {
  async function create(body: {
    key: string;
    name: string;
    description?: string;
  }): Promise<ApiResult<Project>> {
    return request<Project>('/projects', 'Не удалось создать проект', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  return { create };
}

export function useCreateIssue() {
  async function create(body: {
    project_id: string;
    title: string;
    description?: string;
    priority?: string;
    assignee?: string;
  }): Promise<ApiResult<Issue>> {
    return request<Issue>('/issues', 'Не удалось создать задачу', {
      method: 'POST',
      body: JSON.stringify(body),
    });
  }

  return { create };
}

export function useUpdateIssue(id: string) {
  async function update(
    body: Partial<
      Pick<
        Issue,
        'title' | 'description' | 'priority' | 'assignee' | 'status' | 'result_url' | 'result_comment'
      >
    >
  ): Promise<ApiResult<Issue>> {
    return request<Issue>(`/issues/${encodeURIComponent(id)}`, 'Не удалось сохранить задачу', {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  }

  return { update };
}

export function useDeleteIssue(id: string) {
  async function deleteIssue(): Promise<{ ok: true } | { ok: false; error: string }> {
    try {
      const response = await apiFetch(`/issues/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });

      if (response.status === 401) {
        redirectToLogin();
        return { ok: false, error: 'Требуется авторизация' };
      }

      if (!response.ok) {
        return { ok: false, error: await readError(response, 'Не удалось удалить задачу') };
      }

      return { ok: true };
    } catch {
      return { ok: false, error: 'Ошибка сети' };
    }
  }

  return { deleteIssue };
}
