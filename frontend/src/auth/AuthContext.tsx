import { createContext, useEffect, useState, type ReactNode } from 'react';
import { apiFetch } from '../api/client';
import { translateApiError } from '../utils/translations';

export type User = {
  id: string;
  email: string;
};

export type AuthState = {
  user: User | null;
  status: 'loading' | 'authenticated' | 'anonymous';
};

type AuthResult = { ok: true } | { ok: false; error: string };

export type AuthContextValue = AuthState & {
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (email: string, password: string) => Promise<AuthResult>;
  logout: () => Promise<AuthResult>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

async function readError(response: Response, fallback: string) {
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

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthState['status']>('loading');

  useEffect(() => {
    let cancelled = false;

    async function checkAuth() {
      try {
        const response = await apiFetch('/auth/me');

        if (cancelled) {
          return;
        }

        if (response.ok) {
          const data = (await response.json()) as User;
          setUser({ id: data.id, email: data.email });
          setStatus('authenticated');
          return;
        }

        setUser(null);
        setStatus('anonymous');
      } catch {
        if (cancelled) {
          return;
        }

        console.warn('Не удалось проверить авторизацию');
        setUser(null);
        setStatus('anonymous');
      }
    }

    void checkAuth();

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = (await response.json()) as User;
        setUser({ id: data.id, email: data.email });
        setStatus('authenticated');
        return { ok: true };
      }

      return { ok: false, error: await readError(response, 'Не удалось войти') };
    } catch {
      return { ok: false, error: 'Ошибка сети' };
    }
  }

  async function register(email: string, password: string): Promise<AuthResult> {
    try {
      const response = await apiFetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = (await response.json()) as User;
        setUser({ id: data.id, email: data.email });
        setStatus('authenticated');
        return { ok: true };
      }

      return { ok: false, error: await readError(response, 'Не удалось зарегистрироваться') };
    } catch {
      return { ok: false, error: 'Ошибка сети' };
    }
  }

  async function logout(): Promise<AuthResult> {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      console.warn('Не удалось выполнить выход');
    }

    setUser(null);
    setStatus('anonymous');
    return { ok: true };
  }

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
