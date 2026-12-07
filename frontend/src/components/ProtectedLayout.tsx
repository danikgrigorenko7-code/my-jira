import { useEffect } from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { ChevronRight, List, Loader2, LogOut, Plus, Search } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import Logo from './Logo';
import { primaryButtonClass } from './ui';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `inline-flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-indigo-50 text-indigo-700'
      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 active:bg-slate-200'
  }`;

function getPageLabel(pathname: string): string {
  if (pathname === '/search') {
    return 'Поиск';
  }

  if (pathname === '/issues/new') {
    return 'Создать задачу';
  }

  if (pathname.startsWith('/issues/')) {
    return 'Детали задачи';
  }

  if (pathname === '/') {
    return 'Задачи';
  }

  return 'Страница не найдена';
}

export default function ProtectedLayout() {
  const { user, status, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirect = `${location.pathname}${location.search}`;
  const pageLabel = getPageLabel(location.pathname);
  const showCreateIssue =
    location.pathname !== '/' && location.pathname !== '/issues/new';

  useEffect(() => {
    if (status === 'anonymous') {
      navigate(`/login?redirect=${encodeURIComponent(redirect)}`, { replace: true });
    }
  }, [navigate, redirect, status]);

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" aria-hidden="true" />
          <span className="text-sm text-slate-500">Загрузка рабочего пространства</span>
        </div>
      </div>
    );
  }

  if (status === 'anonymous' || user === null) {
    return null;
  }

  const initial = user.email.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <aside className="flex w-full flex-col border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-52 md:shrink-0 md:border-b-0 md:border-r xl:w-64">
        <div className="flex h-16 items-center px-5">
          <Link
            to="/"
            className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Logo size={30} />
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:py-2">
          <NavLink to="/" end className={navLinkClass}>
            <List className="h-5 w-5" aria-hidden="true" />
            <span>Задачи</span>
          </NavLink>
          <NavLink to="/search" className={navLinkClass}>
            <Search className="h-5 w-5" aria-hidden="true" />
            <span>Поиск</span>
          </NavLink>
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 md:flex-col md:items-stretch md:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700">
              {initial}
            </span>
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Вы вошли как</p>
              <p className="truncate text-sm font-medium text-slate-900" title={user.email}>
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              void logout();
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 md:w-full"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Выйти</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/80 px-4 backdrop-blur lg:px-8">
          <nav aria-label="Навигационная цепочка" className="min-w-0">
            <ol className="flex items-center gap-1.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="rounded text-slate-500 transition-colors hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  Рабочее пространство
                </Link>
              </li>
              <li aria-hidden="true">
                <ChevronRight className="h-4 w-4 text-slate-400" />
              </li>
              <li className="truncate font-semibold text-slate-900">{pageLabel}</li>
            </ol>
          </nav>

          {showCreateIssue && (
            <Link to="/issues/new" className={primaryButtonClass}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Создать задачу</span>
            </Link>
          )}
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
