import { Link } from 'react-router-dom';
import { Button } from '../../components/ui.jsx';
import { IconFactory } from '../../components/icons.jsx';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-fog px-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-charcoal text-white">
        <IconFactory width={26} height={26} />
      </span>
      <p className="mt-8 text-6xl font-black tracking-tight text-charcoal">404</p>
      <h1 className="mt-2 text-xl font-black text-charcoal">Page introuvable</h1>
      <p className="mt-2 max-w-sm text-sm text-urbanfog">
        L'adresse demandée n'existe pas ou a été déplacée.
      </p>
      <Link to="/dashboard" className="mt-6">
        <Button>Retour à l'accueil</Button>
      </Link>
    </main>
  );
}
