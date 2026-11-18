import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Badge, Button, Card, Field, Input } from '../../components/ui.jsx';
import { IconAlert, IconChevronRight, IconEdit } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { materialsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

const typeBadge = {
  'Entrée': 'success',
  'Sortie': 'neutral',
};
const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);
const isBelowThreshold = (m) => m && Number(m.stock) < Number(m.threshold);

export default function MaterialDetail() {
  const { id } = useParams();
  const [material, setMaterial] = useState(null);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [comment, setComment] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    let active = true;
    if (id === 'new') {
      Promise.resolve().then(() => {
        if (active) {
          setMaterial({ id: 'new', ref: '', name: 'Nouvelle matière', unit: 'kg', stock: 0, threshold: 0 });
          setLoading(false);
        }
      });
      return () => { active = false; };
    }
    Promise.all([materialsService.get(id), materialsService.movements(id)])
      .then(([materialResponse, movementsResponse]) => {
        if (!active) return;
        setMaterial(materialResponse.data.data || materialResponse.data);
        setMovements(extractArray(movementsResponse.data, ['movements']));
      })
      .catch((err) => { if (active) setError(getErrorMessage(err, 'Impossible de charger la matière.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const alert = isBelowThreshold(material);
  const qtyNum = parseFloat(qty);
  const afterStock = Number.isFinite(qtyNum) && qtyNum > 0 ? material.stock + qtyNum : material.stock;

  const history = useMemo(
    () => movements.filter((v) => typeFilter === 'all' || v.type === typeFilter),
    [typeFilter]
  );

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!Number.isFinite(qtyNum) || qtyNum <= 0) return;
    try {
      const { data } = await materialsService.addStock(id, { quantity: qtyNum, date, comment });
      setMaterial(data.data || data);
      setSubmitted(true);
      setQty('');
      setTimeout(() => setSubmitted(false), 2500);
    } catch (err) {
      setError(getErrorMessage(err, 'Impossible d’enregistrer l’entrée de stock.'));
    }
  };

  if (loading) return <AppShell role="admin" title="Chargement…" subtitle="Matières premières"><p className="text-sm text-urbanfog">Chargement de la matière…</p></AppShell>;
  if (!material) return <AppShell role="admin" title="Matière" subtitle="Matières premières"><p className="text-sm font-semibold text-danger">{error || 'Matière introuvable.'}</p></AppShell>;

  return (
    <AppShell
      role="admin"
      title={`${material.ref} · ${material.name}`}
      subtitle="Matières premières"
      actions={
        <Button variant="secondary" size="sm">
          <IconEdit width={15} height={15} /> Modifier
        </Button>
      }
    >
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-urbanfog">
        <Link to="/materials" className="font-semibold hover:text-charcoal">Matières premières</Link>
        <IconChevronRight width={12} height={12} />
        <span className="font-bold text-charcoal">{material.ref} · {material.name}</span>
      </nav>

      {alert && (
        <div className="mb-5 flex items-start gap-3 rounded-xl border border-warning/30 bg-warning-bg px-5 py-4">
          <IconAlert width={20} height={20} className="mt-0.5 shrink-0 text-warning" />
          <div>
            <p className="text-sm font-bold text-charcoal">Stock sous le seuil d'alerte</p>
            <p className="text-sm text-ironclad">
              {formatQty(material.stock)} {material.unit} disponibles pour un seuil de{' '}
              {formatQty(material.threshold)} {material.unit}. Enregistrez une entrée pour réapprovisionner.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <div className="grid grid-cols-2 gap-4">
            <Card className="p-5">
              <p className="text-[13px] font-bold text-urbanfog">Stock actuel</p>
              <p className="mt-1 text-3xl font-black text-charcoal">
                {formatQty(material.stock)} <span className="text-base font-bold text-urbanfog">{material.unit}</span>
              </p>
            </Card>
            <Card className="p-5">
              <p className="text-[13px] font-bold text-urbanfog">Seuil d'alerte</p>
              <p className="mt-1 text-3xl font-black text-charcoal">
                {formatQty(material.threshold)} <span className="text-base font-bold text-urbanfog">{material.unit}</span>
              </p>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cloudveil/60 px-5 py-4">
              <h3 className="text-[15px] font-black text-charcoal">Historique des mouvements</h3>
              <div className="flex gap-1.5">
                {['all', 'Entrée', 'Sortie'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setTypeFilter(t)}
                    className={cn(
                      'rounded-full px-3 py-1 text-xs font-bold',
                      typeFilter === t ? 'bg-charcoal text-white' : 'bg-fog text-ironclad hover:bg-cloudveil/60'
                    )}
                  >
                    {t === 'all' ? 'Tous' : `${t}s`}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Type</th>
                    <th className="px-5 py-3 text-right">Quantité</th>
                    <th className="px-5 py-3">Ordre lié</th>
                    <th className="px-5 py-3">Par</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cloudveil/50">
                  {history.map((v) => (
                    <tr key={v.id} className="hover:bg-fog/60">
                      <td className="px-5 py-3 text-ironclad">{v.date}</td>
                      <td className="px-5 py-3"><Badge tone={typeBadge[v.type]}>{v.type}</Badge></td>
                      <td className={cn('px-5 py-3 text-right font-bold', v.quantity < 0 ? 'text-danger' : 'text-success')}>
                        {v.quantity > 0 ? '+' : ''}{formatQty(v.quantity)} {v.unit}
                      </td>
                      <td className="px-5 py-3 font-semibold text-charcoal">{v.orderRef ?? '—'}</td>
                      <td className="px-5 py-3 text-ironclad">{v.by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <Card className="h-fit p-5">
          <h3 className="text-[15px] font-black text-charcoal">Enregistrer une entrée de stock</h3>
          <form onSubmit={submit} className="mt-4 space-y-4">
            <Field label={`Quantité reçue`} required hint="Quantité strictement positive">
              <div className="flex gap-2">
                <Input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="120"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="flex-1"
                />
                <span className="flex h-11 w-16 items-center justify-center rounded-[10px] border border-cloudveil bg-fog text-sm font-bold text-urbanfog">
                  {material.unit}
                </span>
              </div>
            </Field>
            <Field label="Date de réception" required>
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Commentaire">
              <Input placeholder="Bon de livraison n°…" value={comment} onChange={(e) => setComment(e.target.value)} />
            </Field>
            <div className="flex items-center justify-between rounded-[10px] bg-fog px-4 py-3">
              <span className="text-[13px] font-bold text-ironclad">Stock après entrée</span>
              <span className="text-sm font-black text-charcoal">
                {formatQty(afterStock)} {material.unit}
              </span>
            </div>
            {submitted && (
              <p className="rounded-[10px] bg-success-bg px-4 py-2.5 text-sm font-semibold text-success">
                Entrée enregistrée.
              </p>
            )}
            <Button type="submit" className="w-full" disabled={!Number.isFinite(qtyNum) || qtyNum <= 0}>
              Valider l'entrée
            </Button>
          </form>
        </Card>
      </div>
    </AppShell>
  );
}
