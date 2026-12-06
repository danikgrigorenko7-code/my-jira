import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { EmptyState, secondaryButtonClass } from '../components/ui';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Page not found"
      description="The page you are looking for does not exist or has moved."
      action={
        <Link className={secondaryButtonClass} to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to issues
        </Link>
      }
    />
  );
}
