import { useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export default function ProtectedLayout() {
  const { user, status, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const redirect = `${location.pathname}${location.search}`;

  useEffect(() => {
    if (status === 'anonymous') {
      navigate(`/login?redirect=${encodeURIComponent(redirect)}`, { replace: true });
    }
  }, [navigate, redirect, status]);

  if (status === 'loading') {
    return <div>Loading</div>;
  }

  if (status === 'anonymous' || user === null) {
    return null;
  }

  return (
    <div>
      <header className="header">
        <Link to="/">Issues</Link>
        <Link to="/search">Search</Link>
        <span>{user.email}</span>
        <button
          className="button"
          type="button"
          onClick={() => {
            void logout();
          }}
        >
          Logout
        </button>
      </header>
      <main className="container">
        <Outlet />
      </main>
    </div>
  );
}
