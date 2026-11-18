import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Badge, Button, Card, StatusBadge } from '../../components/ui.jsx';
import { IconAlert, IconArrowRight, IconPlus } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { dashboardService } from '../../api/services';
import { extractArray } from '../../lib/apiData';

const statusOrder = ['Planifié', 'En cours', 'Terminé', 'Annulé'];
const statusBarColor = {
  'Planifié': 'bg-moonlit',
  'En cours': 'bg-charcoal',
  'Terminé': 'bg-ironclad',
  'Annulé': 'bg-cloudveil',
};

function StatCard({ label, value, hint, alert }) {
  return (
    <Card className="p-5">
      <p className="text-[13px] font-bold text-urbanfog">{label}</p>
      <p className="mt-1 text-3xl font-black tracking-tight text-charcoal">{value}</p>
      {hint && (
        <p className={cn('mt-1 text-xs font-semibold', alert ? 'text-danger' : 'text-urbanfog')}>{hint}</p>
      )}
    </Card>
  );
}

function StatusDistribution({ orders }) {
  const total = orders.length || 1;
  const counts = statusOrder.map((s) => ({
    status: s,
    count: orders.filter((o) => o.status === s).length,
  }));
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-black text-charcoal">Répartition des ordres par statut</h3>
        <Link to="/orders" className="flex items-center gap-1 text-xs font-bold text-ironclad hover:text-charcoal">
          Tous les ordres <IconArrowRight width={14} height={14} />
        </Link>
      </div>
      <div className="mt-4 space-y-3">
        {counts.map(({ status, count }) => {
          const pct = Math.round((count / total) * 100);
          return (
            <div key={status} className="flex items-center gap-3">
              <span className="w-20 text-[13px] font-semibold text-ironclad">{status}</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-fog">
                <div className={cn('h-full rounded-full', statusBarColor[status])} style={{ width: `${pct}%` }} />
              </div>
              <span className="w-14 text-right text-[13px] font-bold text-charcoal">{count}</span>
              <span className="w-10 text-right text-xs text-urbanfog">{pct} %</span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-urbanfog">{orders.length} ordres</p>
    </Card>
  );
}

function StockAlerts({ materials }) {
  const alerts = materials.filter((m) => Number(m.stock) < Number(m.threshold));
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[15px] font-black text-charcoal">
          <IconAlert width={18} height={18} className="text-warning" />
          Alertes stock
        </h3>
        <Badge tone="danger">{alerts.length} sous seuil</Badge>
      </div>
      <ul className="mt-4 divide-y divide-cloudveil/60">
        {alerts.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-2.5">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-charcoal">{m.name}</p>
              <p className="text-xs text-urbanfog">{m.ref}</p>
            </div>
            <span className="text-xs font-bold text-danger">
              {m.stock} / seuil {m.threshold} {m.unit}
            </span>
          </li>
        ))}
        {alerts.length === 0 && <li className="py-4 text-sm text-urbanfog">Aucune alerte.</li>}
      </ul>
    </Card>
  );
}

function RecentOrders({ orders }) {
  const recent = [...orders].sort((a, b) => b.ref.localeCompare(a.ref)).slice(0, 5);
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between border-b border-cloudveil/60 px-5 py-4">
        <h3 className="text-[15px] font-black text-charcoal">Ordres récents</h3>
        <Link to="/orders" className="flex items-center gap-1 text-xs font-bold text-ironclad hover:text-charcoal">
          Tout voir <IconArrowRight width={14} height={14} />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
              <th className="px-5 py-3">N° d'ordre</th>
              <th className="px-5 py-3">Produits</th>
              <th className="px-5 py-3">Opérateur</th>
              <th className="px-5 py-3">Date prévue</th>
              <th className="px-5 py-3">Statut</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cloudveil/50">
            {recent.map((o) => (
              <tr key={o.id} className="hover:bg-fog/60">
                <td className="px-5 py-3.5 font-bold text-charcoal">
                  <Link to={`/orders/${o.id}`} className="hover:underline">{o.ref}</Link>
                </td>
                <td className="px-5 py-3.5 text-ironclad">
                  {o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                </td>
                <td className="px-5 py-3.5 text-ironclad">{o.operator?.name || o.operatorName || '—'}</td>
                <td className="px-5 py-3.5 text-ironclad">{o.plannedDate ? new Date(o.plannedDate).toLocaleDateString('fr-FR') : '—'}</td>
                <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

export default function Dashboard() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      dashboardService.get().catch(() => null),
    ]).then(([dashboardResponse]) => {
      if (!active) return;
      const data = dashboardResponse?.data?.data || dashboardResponse?.data || {};
      setOrders(extractArray(data.orders || data, ['orders']));
      setProducts(extractArray(data.products, ['products']));
      setMaterials(extractArray(data.materials || data.lowStockMaterials, ['materials', 'lowStockMaterials']));
      setLoading(false);
      if (!dashboardResponse) setError('Impossible de charger les données du tableau de bord.');
    });
    return () => { active = false; };
  }, []);

  const alerts = useMemo(
    () => materials.filter((m) => Number(m.stock) < Number(m.threshold)),
    [materials],
  );
  const alertCount = alerts.length;
  const inProgress = orders.filter((o) => o.status === 'En cours').length;
  const today = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <AppShell
      role="admin"
      title="Tableau de bord"
      subtitle={`${today.charAt(0).toUpperCase() + today.slice(1)} · vue d'ensemble de la production`}
      actions={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" className="hidden sm:inline-flex">
            Entrée de stock
          </Button>
          <Link to="/orders/new">
            <Button size="sm"><IconPlus width={16} height={16} /> Nouvel ordre</Button>
          </Link>
        </div>
      }
    >
      {loading && <Card className="mb-5 p-5 text-sm text-urbanfog">Chargement du tableau de bord…</Card>}
      {error && <Card className="mb-5 border-danger/30 bg-danger-bg p-5 text-sm font-semibold text-danger">{error}</Card>}
      {alertCount > 0 && (
        <div className="mb-5 flex flex-col gap-3 rounded-xl border border-warning/30 bg-warning-bg px-5 py-4 sm:flex-row sm:items-center">
          <IconAlert width={22} height={22} className="shrink-0 text-warning" />
          <p className="flex-1 text-sm text-ironclad">
            <span className="font-bold text-charcoal">{alertCount} matières premières sous leur seuil d'alerte.</span>{' '}
            {alerts.map((m) => m.name).join(', ')} doivent être réapprovisionnées.
          </p>
          <Link to="/materials">
            <Button variant="secondary" size="sm">Voir les matières</Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Ordres de fabrication" value={orders.length} hint={`${inProgress} en cours`} />
        <StatCard label="Produits" value={products.length} hint="au catalogue" />
        <StatCard label="Matières premières" value={materials.length} hint={`${alertCount} alertes`} alert={alertCount > 0} />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <StatusDistribution orders={orders} />
        </div>
        <StockAlerts materials={materials} />
      </div>

      <div className="mt-5">
        <RecentOrders orders={orders} />
      </div>
    </AppShell>
  );
}
