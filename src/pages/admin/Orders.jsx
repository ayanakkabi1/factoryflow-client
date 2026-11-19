import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Avatar, Button, Card, Input, Select, StatusBadge } from '../../components/ui.jsx';
import { IconPlus } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { ordersService, productsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

const PAGE_SIZE = 8;
const tabs = ['Tous', 'Planifiés', 'En cours', 'Terminés', 'Annulés'];
const tabToStatus = { Tous: null, Planifiés: 'Planifié', 'En cours': 'En cours', Terminés: 'Terminé', Annulés: 'Annulé' };
const formatDate = (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '—';
const getOperator = (id, orders) => orders.find((o) => o.operatorId === id)?.operator || null;

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('Tous');
  const [search, setSearch] = useState('');
  const [product, setProduct] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    Promise.all([ordersService.list({ status: tabToStatus[tab] }), productsService.list()])
      .then(([ordersResponse, productsResponse]) => {
        if (!active) return;
        setOrders(extractArray(ordersResponse.data, ['orders']));
        setProducts(extractArray(productsResponse.data, ['products']));
      })
      .catch((err) => { if (active) setError(getErrorMessage(err, 'Impossible de charger les ordres.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [tab]);

  const counts = useMemo(() => {
    const c = { Tous: orders.length };
    for (const s of ['Planifié', 'En cours', 'Terminé', 'Annulé']) {
      const key = { 'Planifié': 'Planifiés', 'En cours': 'En cours', 'Terminé': 'Terminés', 'Annulé': 'Annulés' }[s];
      c[key] = orders.filter((o) => o.status === s).length;
    }
    return c;
  }, []);

  const inProgress = orders.filter((o) => o.status === 'En cours').length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (tabToStatus[tab] && o.status !== tabToStatus[tab]) return false;
      if (q) {
        const op = o.operator?.name || getOperator(o.operatorId, orders)?.name || '';
        if (!(`${o.ref} ${op}`.toLowerCase().includes(q))) return false;
      }
      if (product !== 'all' && !o.items.some((i) => i.productId === product)) return false;
      if (dateFrom && o.plannedDate < dateFrom) return false;
      if (dateTo && o.plannedDate > dateTo) return false;
      return true;
    });
  }, [tab, search, product, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, filtered.length);

  const reset = () => { setTab('Tous'); setSearch(''); setProduct('all'); setDateFrom(''); setDateTo(''); setPage(1); };

  return (
    <AppShell
      role="admin"
      title="Ordres de fabrication"
      subtitle={`${orders.length} ordres · ${inProgress} en cours`}
      actions={
        <Link to="/orders/new">
          <Button size="sm"><IconPlus width={16} height={16} /> Nouvel ordre</Button>
        </Link>
      }
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement des ordres…</p>}
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <Card className="overflow-hidden">
        <div className="flex flex-wrap gap-2 border-b border-cloudveil/60 px-5 pt-4">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setPage(1); }}
              className={cn(
                'relative pb-3 text-sm font-bold',
                tab === t ? 'text-charcoal' : 'text-urbanfog hover:text-ironclad'
              )}
            >
              {t} <span className="text-xs font-semibold text-moonlit">{counts[t]}</span>
              {tab === t && <span className="absolute inset-x-0 -bottom-px h-0.5 bg-charcoal" />}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-b border-cloudveil/60 p-4 lg:flex-row lg:items-end">
          <Input
            placeholder="N° d'ordre, opérateur…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="lg:max-w-xs"
          />
          <Select value={product} onChange={(e) => { setProduct(e.target.value); setPage(1); }} className="lg:w-52">
            <option value="all">Produit : tous</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </Select>
          <Select value={tab} onChange={(e) => { setTab(e.target.value); setPage(1); }} className="lg:w-40">
            {tabs.map((t) => <option key={t} value={t}>{t}</option>)}
          </Select>
          <div className="flex items-center gap-2">
            <Input type="date" value={dateFrom} onChange={(e) => { setDateFrom(e.target.value); setPage(1); }} className="w-36" />
            <span className="text-urbanfog">→</span>
            <Input type="date" value={dateTo} onChange={(e) => { setDateTo(e.target.value); setPage(1); }} className="w-36" />
          </div>
          <Button variant="tertiary" size="sm" onClick={reset}>Réinitialiser</Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                <th className="px-5 py-3">N° ordre</th>
                <th className="px-5 py-3">Produits & quantités</th>
                <th className="px-5 py-3">Opérateur</th>
                <th className="px-5 py-3">Date prévue</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cloudveil/50">
              {rows.map((o) => {
                const op = o.operator || getOperator(o.operatorId, orders);
                return (
                  <tr key={o.id} className="hover:bg-fog/60">
                    <td className="px-5 py-3.5 font-bold text-charcoal">
                      <Link to={`/orders/${o.id}`} className="hover:underline">{o.ref}</Link>
                    </td>
                    <td className="px-5 py-3.5 text-ironclad">
                      {(o.items || o.products || []).map((i) => `${i.name || i.product?.name} ×${i.quantity}`).join(', ')}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="flex items-center gap-2">
                        <Avatar name={op?.name ?? '?'} className="h-7 w-7 text-[10px]" />
                        <span className="text-ironclad">{op?.name ?? '—'}</span>
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-ironclad">{formatDate(o.plannedDate)}</td>
                    <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/orders/${o.id}`}>
                        <Button variant="secondary" size="sm">Détail</Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-urbanfog">
                    Aucun ordre trouvé. Modifiez les filtres ou créez un nouvel ordre.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-cloudveil/60 px-5 py-3.5 text-xs text-urbanfog sm:flex-row">
          <span>Affichage {from}–{to} sur {filtered.length} ordres</span>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" disabled={current === 1} onClick={() => setPage(current - 1)}>Préc.</Button>
            {Array.from({ length: Math.min(totalPages, 6) }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn('h-8 w-8 rounded-lg text-xs font-bold', p === current ? 'bg-charcoal text-white' : 'text-ironclad hover:bg-cloudveil/50')}
              >
                {p}
              </button>
            ))}
            <Button variant="secondary" size="sm" disabled={current === totalPages} onClick={() => setPage(current + 1)}>Suiv.</Button>
          </div>
        </div>
      </Card>
    </AppShell>
  );
}
