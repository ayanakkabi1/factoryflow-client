import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Button, Card, StatusBadge } from '../../components/ui.jsx';
import { IconPlay, IconStop } from '../../components/icons.jsx';
import { ordersService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';
import { cn } from '../../lib/cn.js';

const filters = [
  { key: 'todo', label: 'À traiter', match: (s) => s === 'Planifié' },
  { key: 'progress', label: 'En cours', match: (s) => s === 'En cours' },
  { key: 'done', label: 'Terminés', match: (s) => s === 'Terminé' },
];
const formatDate = (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '—';

export default function MyOrders() {
  const [filter, setFilter] = useState('todo');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    ordersService.mine().then(({ data }) => {
      if (active) setOrders(extractArray(data, ['orders']));
    }).catch((err) => {
      if (active) setError(getErrorMessage(err, 'Impossible de charger vos ordres.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  const mine = useMemo(() => orders, [orders]);
  const active = filters.find((f) => f.key === filter);
  const visible = mine.filter((o) => active.match(o.status));

  const counts = {
    todo: mine.filter((o) => o.status === 'Planifié').length,
    progress: mine.filter((o) => o.status === 'En cours').length,
    done: mine.filter((o) => o.status === 'Terminé').length,
  };

  return (
    <AppShell
      role="operator"
      title="Mes ordres"
      subtitle={`${mine.length} ordres vous sont affectés`}
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement des ordres…</p>}
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <div className="mb-5 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={cn(
              'rounded-full px-4 py-2 text-sm font-bold transition-colors',
              filter === f.key ? 'bg-charcoal text-white' : 'bg-white text-ironclad border border-cloudveil hover:border-moonlit'
            )}
          >
            {f.label} <span className={cn('text-xs', filter === f.key ? 'text-white/60' : 'text-moonlit')}>{counts[f.key]}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <Card className="flex flex-col items-center gap-2 px-6 py-16 text-center">
          <p className="text-base font-bold text-charcoal">C'est tout pour aujourd'hui</p>
          <p className="max-w-sm text-sm text-urbanfog">
            Les nouveaux ordres affectés par l'administrateur apparaîtront ici.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((o) => (
            <Card key={o.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-bold tracking-wide text-urbanfog uppercase">Ordre affecté</p>
                  <Link to={`/operator/orders/${o.id}`} className="text-lg font-black text-charcoal hover:underline">
                    {o.ref}
                  </Link>
                </div>
                <StatusBadge status={o.status} />
              </div>

              <ul className="mt-4 flex-1 space-y-1.5">
                {(o.items || o.products || []).map((i) => (
                  <li key={i.productId || i.product?.id} className="flex items-center justify-between text-sm">
                    <span className="font-semibold text-charcoal">{i.name || i.product?.name}</span>
                    <span className="font-bold text-ironclad">×{i.quantity}</span>
                  </li>
                ))}
              </ul>

              <p className="mt-3 text-xs text-urbanfog">
                Prévu le {formatDate(o.plannedDate)} · {o.items.length} produit{o.items.length > 1 ? 's' : ''}
              </p>

              <div className="mt-4 flex gap-2">
                <Link to={`/operator/orders/${o.id}`} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full">Détail</Button>
                </Link>
                {o.status === 'Planifié' && (
                  <Link to={`/operator/orders/${o.id}?action=start`} className="flex-1">
                    <Button size="sm" className="w-full"><IconPlay width={14} height={14} /> Démarrer</Button>
                  </Link>
                )}
                {o.status === 'En cours' && (
                  <Link to={`/operator/orders/${o.id}?action=finish`} className="flex-1">
                    <Button size="sm" className="w-full"><IconStop width={14} height={14} /> Terminer</Button>
                  </Link>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </AppShell>
  );
}
