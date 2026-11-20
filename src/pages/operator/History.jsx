import { useEffect, useMemo, useState } from 'react';
import AppShell from '../../components/layout/AppShell.jsx';
import { Badge, Card, Input, StatusBadge } from '../../components/ui.jsx';
import { IconSearch } from '../../components/icons.jsx';
import { ordersService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

export default function History() {
  const [search, setSearch] = useState('');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    ordersService.mine({ status: 'Terminé' }).then(({ data }) => {
      if (active) setOrders(extractArray(data, ['orders']));
    }).catch((err) => {
      if (active) setError(getErrorMessage(err, 'Impossible de charger l’historique.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  const done = useMemo(() => orders.filter((o) => o.status === 'Terminé'), [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return done;
    return done.filter((o) =>
      o.ref.toLowerCase().includes(q) ||
      o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  }, [search, done]);

  const month = new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });

  return (
    <AppShell role="operator" title="Historique" subtitle="Vos ordres terminés">
      <Card className="overflow-hidden">
        {loading && <p className="p-5 text-sm text-urbanfog">Chargement de l’historique…</p>}
        {error && <p className="p-5 text-sm font-semibold text-danger">{error}</p>}
        <div className="flex flex-col gap-3 border-b border-cloudveil/60 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-moonlit" width={16} height={16} />
            <Input className="pl-10" placeholder="Rechercher…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Badge tone="neutral" className="self-start sm:self-auto">{month.charAt(0).toUpperCase() + month.slice(1)}</Badge>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                <th className="px-5 py-3">N° ordre</th>
                <th className="px-5 py-3">Produits</th>
                <th className="px-5 py-3">Démarré</th>
                <th className="px-5 py-3">Terminé</th>
                <th className="px-5 py-3">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cloudveil/50">
              {filtered.map((o) => (
                <tr key={o.id} className="hover:bg-fog/60">
                  <td className="px-5 py-3.5 font-bold text-charcoal">{o.ref}</td>
                  <td className="px-5 py-3.5 text-ironclad">
                    {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                  </td>
                  <td className="px-5 py-3.5 text-ironclad">{o.startedAt ?? '—'}</td>
                  <td className="px-5 py-3.5 text-ironclad">{o.finishedAt ?? '—'}</td>
                  <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-urbanfog">
                    Aucun ordre terminé pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </AppShell>
  );
}
