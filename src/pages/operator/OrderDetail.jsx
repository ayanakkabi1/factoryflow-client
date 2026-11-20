import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Button, Card } from '../../components/ui.jsx';
import { IconChevronRight, IconPlay, IconStop, IconAlert, IconCheck } from '../../components/icons.jsx';
import { OrderTimeline, OrderInfoCard, OrderProductsCard, OrderNeedsCard } from '../../components/orders/OrderBlocks.jsx';
import { ordersService } from '../../api/services';
import { getErrorMessage } from '../../lib/apiData';

const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);

export default function OperatorOrderDetail() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionError, setActionError] = useState('');
  const [modal, setModal] = useState(searchParams.get('action') === 'start' ? 'start' : null);
  const [state, setState] = useState('');
  const [refusal, setRefusal] = useState(null);

  useEffect(() => {
    let active = true;
    ordersService.get(id).then(({ data }) => {
      if (!active) return;
      const next = data.data || data;
      setOrder(next);
      setState(next.status);
    }).catch((err) => setActionError(getErrorMessage(err, 'Impossible de charger l’ordre.')))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  const needs = useMemo(() => {
    const map = new Map();
    for (const item of (order?.items || order?.products || [])) {
      for (const c of (item.composition || item.product?.composition || [])) {
        const material = c.material || c;
        const key = c.materialId || material.id;
        const entry = map.get(key) || { material: { id: key, name: material.name || c.materialName, unit: material.unit || c.unit, stock: material.stock ?? c.stock ?? 0 }, required: 0 };
        entry.required += Number(c.quantity || 0) * Number(item.quantity || 0);
        map.set(key, entry);
      }
    }
    return [...map.values()];
  }, [order]);

  const confirmStart = async () => {
    setActionError('');
    try {
      const { data } = await ordersService.start(id);
      setState(data.status || data.data?.status || 'En cours');
      setModal(null);
    } catch (err) {
      setRefusal({ material: { name: err?.response?.data?.materialName || 'Matière insuffisante', unit: '', stock: 0 }, required: 0 });
      setActionError(getErrorMessage(err, 'Le démarrage a été refusé.'));
      setModal(null);
    }
  };

  const confirmFinish = async () => {
    setActionError('');
    try {
      const { data } = await ordersService.finish(id);
      setState(data.status || data.data?.status || 'Terminé');
      setModal(null);
    } catch (err) {
      setActionError(getErrorMessage(err, 'Impossible de terminer l’ordre.'));
    }
  };

  if (loading) return <AppShell role="operator" title="Chargement…" subtitle="Ordre affecté"><Card className="p-5 text-sm text-urbanfog">Chargement de l’ordre…</Card></AppShell>;
  if (!order) return <AppShell role="operator" title="Ordre" subtitle="Ordre affecté"><Card className="p-5 text-sm font-semibold text-danger">{actionError || 'Ordre introuvable.'}</Card></AppShell>;
  const displayOrder = { ...order, status: state };

  return (
    <AppShell role="operator" title={order.ref} subtitle="Ordre affecté">
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-urbanfog">
        <Link to="/operator/orders" className="font-semibold hover:text-charcoal">Mes ordres</Link>
        <IconChevronRight width={12} height={12} />
        <span className="font-bold text-charcoal">{order.ref}</span>
      </nav>

      {actionError && (
        <p className="mb-5 rounded-[10px] border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{actionError}</p>
      )}

      {refusal && (
        <div className="mb-5 rounded-xl border border-danger/30 bg-danger-bg px-5 py-4">
          <p className="flex items-center gap-2 text-sm font-bold text-danger">
            <IconAlert width={18} height={18} />
            Démarrage refusé : stock insuffisant
          </p>
          <p className="mt-1 text-sm text-ironclad">
            {refusal.material.name} : {formatQty(refusal.required)} {refusal.material.unit} requis,{' '}
            {formatQty(refusal.material.stock)} {refusal.material.unit} disponibles.
          </p>
          <p className="mt-1 text-sm text-ironclad">
            Aucun stock n'a été déduit. L'ordre reste Planifié, contactez l'administrateur.
          </p>
          <Button variant="secondary" size="sm" className="mt-3" onClick={() => setRefusal(null)}>
            Réessayer
          </Button>
        </div>
      )}

      {state === 'En cours' && !refusal && (
        <div className="mb-5 rounded-xl border border-cloudveil bg-white px-5 py-4">
          <p className="text-sm font-bold text-charcoal">Ordre démarré</p>
          <p className="text-sm text-urbanfog">Les matières ont été déduites du stock (mouvements de sortie enregistrés).</p>
        </div>
      )}

      <div className="space-y-5">
        <OrderInfoCard order={displayOrder} variant="operator" />
        <OrderTimeline order={displayOrder} />
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <OrderProductsCard order={order} />
          <OrderNeedsCard order={order} highlightInsufficient />
        </div>

        {state === 'Planifié' && !refusal && (
          <div className="flex justify-end">
            <Button size="lg" onClick={() => setModal('start')}>
              <IconPlay width={18} height={18} /> Démarrer l'ordre
            </Button>
          </div>
        )}
        {state === 'En cours' && (
          <div className="flex justify-end">
            <Button size="lg" onClick={() => setModal('finish')}>
              <IconStop width={18} height={18} /> Terminer l'ordre
            </Button>
          </div>
        )}
        {state === 'Terminé' && (
          <Card className="flex items-center gap-3 p-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-success-bg text-success">
              <IconCheck width={18} height={18} />
            </span>
            <div>
              <p className="font-bold text-charcoal">Ordre terminé</p>
              <p className="text-sm text-urbanfog">Le stock produit a été incrémenté.</p>
            </div>
          </Card>
        )}
      </div>

      {modal === 'start' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4" role="dialog" aria-modal="true">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-black text-charcoal">Démarrer l'ordre {order.ref} ?</h3>
            <p className="mt-2 text-sm text-urbanfog">
              Les matières suivantes seront déduites du stock. Cette action est irréversible.
            </p>
            <ul className="mt-4 space-y-1.5">
              {needs.map((n) => (
                <li key={n.material.id} className="flex items-center justify-between rounded-[10px] bg-fog px-3 py-2 text-sm">
                  <span className="font-semibold text-charcoal">{n.material.name}</span>
                  <span className="font-bold text-danger">− {formatQty(n.required)} {n.material.unit}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setModal(null)}>Annuler</Button>
              <Button className="flex-1" onClick={confirmStart}>Confirmer le démarrage</Button>
            </div>
          </Card>
        </div>
      )}

      {modal === 'finish' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/40 p-4" role="dialog" aria-modal="true">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-black text-charcoal">Terminer l'ordre {order.ref} ?</h3>
            <p className="mt-2 text-sm text-urbanfog">
              Les produits fabriqués seront ajoutés au stock. Cette action est irréversible.
            </p>
            <div className="mt-6 flex gap-2">
              <Button variant="secondary" className="flex-1" onClick={() => setModal(null)}>Annuler</Button>
              <Button className="flex-1" onClick={confirmFinish}>Confirmer</Button>
            </div>
          </Card>
        </div>
      )}
    </AppShell>
  );
}
