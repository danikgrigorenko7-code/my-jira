import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { EmptyState, secondaryButtonClass } from '../components/ui';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Страница не найдена"
      description="Запрашиваемая страница не существует или была перемещена."
      action={
        <Link className={secondaryButtonClass} to="/">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Вернуться на главную
        </Link>
      }
    />
  );
}
