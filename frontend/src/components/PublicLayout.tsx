import { useEffect } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/useAuth';

export default function PublicLayout() {
  const { status } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (status === 'authenticated') {
      navigate('/', { replace: true });
    }
  }, [navigate, status]);

  if (status === 'loading') {
    return <div>Loading</div>;
  }

  if (status === 'authenticated') {
    return null;
  }

  return <Outlet />;
}
