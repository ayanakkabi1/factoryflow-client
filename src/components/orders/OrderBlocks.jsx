import { Avatar, Badge, Card, StatusBadge } from '../ui.jsx';
import { cn } from '../../lib/cn.js';

const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);
const formatDate = (value) => value ? new Date(value).toLocaleDateString('fr-FR') : '—';
const getOperator = (id, order) => order?.operator?.id === id ? order.operator : order?.operator || null;
const aggregateNeeds = (items = []) => {
  const map = new Map();
  for (const item of items) {
    for (const c of (item.composition || item.product?.composition || [])) {
      const material = c.material || c;
      const key = c.materialId || material.id;
      const entry = map.get(key) || { material: { id: key, name: material.name || c.materialName, unit: material.unit || c.unit, stock: material.stock ?? c.stock ?? 0 }, required: 0 };
      entry.required += Number(c.quantity || 0) * Number(item.quantity || 0);
      map.set(key, entry);
    }
  }
  return [...map.values()];
};

const steps = ['Planifié', 'En cours', 'Terminé'];

export function OrderTimeline({ order }) {
  const { status, plannedDate, startedAt, finishedAt } = order;
  const effective = status === 'Annulé' ? 'Planifié' : status;
  const idx = steps.indexOf(effective);
  const dates = [
    plannedDate && `Prév. ${formatDate(plannedDate)}`,
    startedAt,
    finishedAt,
  ];
  return (
    <Card className="p-5">
      <ol className="flex items-start">
        {steps.map((s, i) => {
          const done = status !== 'Annulé' && i <= idx;
          const current = status !== 'Annulé' && i === idx;
          return (
            <li key={s} className="flex flex-1 flex-col items-center text-center">
              <div className="flex w-full items-center">
                <span className={cn('h-0.5 flex-1', i === 0 ? 'bg-transparent' : done ? 'bg-charcoal' : 'bg-cloudveil')} />
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-black',
                    done ? 'border-charcoal bg-charcoal text-white' : 'border-cloudveil bg-white text-moonlit',
                    current && status !== 'Planifié' && 'ring-4 ring-charcoal/10'
                  )}
                >
                  {i + 1}
                </span>
                <span className={cn('h-0.5 flex-1', i === steps.length - 1 ? 'bg-transparent' : i < idx ? 'bg-charcoal' : 'bg-cloudveil')} />
              </div>
              <p className={cn('mt-2 text-xs font-bold', done ? 'text-charcoal' : 'text-moonlit')}>{s}</p>
              <p className="text-[11px] text-urbanfog">{dates[i] ?? '—'}</p>
            </li>
          );
        })}
      </ol>
      {status === 'Annulé' && <p className="mt-3 text-center text-xs font-bold text-danger">Ordre annulé</p>}
    </Card>
  );
}

export function OrderInfoCard({ order, variant = 'admin' }) {
  const op = getOperator(order.operatorId, order);
  const operatorNode = (
    <span className="flex items-center gap-2 text-sm font-bold text-charcoal">
      <Avatar name={op?.name ?? '?'} className="h-6 w-6 text-[9px]" />
      {op?.name ?? '—'}
    </span>
  );

  const fields =
    variant === 'operator'
      ? [
          ['Statut', <StatusBadge key="s" status={order.status} />],
          ['Opérateur', operatorNode],
          [
            order.status === 'En cours' ? 'Démarré le' : 'Date prévue',
            <span key="d" className="text-sm font-bold text-charcoal">
              {order.status === 'En cours' && order.startedAt ? order.startedAt : formatDate(order.plannedDate)}
            </span>,
          ],
          ['Créé par', <span key="c" className="text-sm font-bold text-charcoal">{order.createdBy}</span>],
        ]
      : [
          ['Statut', <StatusBadge key="s" status={order.status} />],
          ['Opérateur', operatorNode],
          ['Date prévue', <span key="d" className="text-sm font-bold text-charcoal">{formatDate(order.plannedDate)}</span>],
          ['Créé par', <span key="c" className="text-sm font-bold text-charcoal">{order.createdBy}</span>],
        ];

  return (
    <Card className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4">
      {fields.map(([label, value]) => (
        <div key={label}>
          <p className="text-[11px] font-bold tracking-wide text-urbanfog uppercase">{label}</p>
          <div className="mt-1.5">{value}</div>
        </div>
      ))}
    </Card>
  );
}

export function OrderProductsCard({ order }) {
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-cloudveil/60 px-5 py-4">
        <h3 className="text-[15px] font-black text-charcoal">Produits de l'ordre</h3>
        <p className="text-xs text-urbanfog">Composition figée à la création</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
            <th className="px-5 py-3">Produit</th>
            <th className="px-5 py-3">Composition unitaire</th>
            <th className="px-5 py-3 text-right">Quantité</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cloudveil/50">
          {(order.items || order.products || []).map((item) => {
            const composition = item.composition || item.product?.composition || [];
            return (
              <tr key={item.productId} className="align-top">
                <td className="px-5 py-3.5">
                  <p className="font-bold text-charcoal">{item.name || item.product?.name}</p>
                  <p className="text-xs text-urbanfog">{item.ref || item.product?.ref}</p>
                </td>
                <td className="px-5 py-3.5 text-ironclad">
                  {composition.map((c) => `${c.materialName || c.material?.name || 'Matière'} · ${formatQty(c.quantity)} ${c.unit || c.material?.unit || ''}`).join('   ') || '—'}
                  <span className="text-urbanfog"> / unité</span>
                </td>
                <td className="px-5 py-3.5 text-right"><Badge tone="neutral">×{item.quantity}</Badge></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

export function OrderNeedsCard({ order, highlightInsufficient = false }) {
  const needs = aggregateNeeds(order.items || order.products || []);
  return (
    <Card className="overflow-hidden">
      <div className="border-b border-cloudveil/60 px-5 py-4">
        <h3 className="text-[15px] font-black text-charcoal">Besoins en matières</h3>
        <p className="text-xs text-urbanfog">Total de l'ordre</p>
      </div>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
            <th className="px-5 py-3">Matière</th>
            <th className="px-5 py-3 text-right">Requis</th>
            <th className="px-5 py-3 text-right">Dispo.</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cloudveil/50">
          {needs.map((n) => {
            const insufficient = n.required > n.material.stock;
            return (
              <tr key={n.material.id}>
                <td className="px-5 py-3 font-semibold text-charcoal">{n.material.name}</td>
                <td className={cn('px-5 py-3 text-right font-bold', highlightInsufficient && insufficient ? 'text-danger' : 'text-charcoal')}>
                  {formatQty(n.required)} {n.material.unit}
                </td>
                <td className={cn('px-5 py-3 text-right', highlightInsufficient && insufficient ? 'font-bold text-danger' : 'text-ironclad')}>
                  {formatQty(n.material.stock)} {n.material.unit}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

