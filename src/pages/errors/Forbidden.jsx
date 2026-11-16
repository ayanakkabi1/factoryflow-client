import { Link } from 'react-router-dom';
import { Button } from '../../components/ui.jsx';
import { IconAlert } from '../../components/icons.jsx';

export default function Forbidden() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-fog px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-danger-bg text-danger">
        <IconAlert width={28} height={28} />
      </span>
      <h1 className="mt-6 text-3xl font-black text-charcoal">Accès refusé</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-urbanfog">
        Votre rôle ne permet pas d'accéder à cette page. Seul un administrateur peut gérer les
        produits et les matières.
      </p>
      <Link to="/operator/orders" className="mt-6">
        <Button>Retour à mes ordres</Button>
      </Link>
    </main>
  );
}
