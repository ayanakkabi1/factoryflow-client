import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Button } from '../../components/ui.jsx';
import { IconChevronRight, IconEdit } from '../../components/icons.jsx';
import { OrderTimeline, OrderInfoCard, OrderProductsCard, OrderNeedsCard } from '../../components/orders/OrderBlocks.jsx';
import { ordersService } from '../../api/services';
import { getErrorMessage } from '../../lib/apiData';

export default function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    ordersService.get(id).then(({ data }) => {
      if (active) setOrder(data.data || data);
    }).catch((err) => {
      if (active) setError(getErrorMessage(err, 'Impossible de charger l’ordre.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id]);

  const cancelOrder = async () => {
    setError('');
    try {
      const { data } = await ordersService.cancel(id);
      setOrder(data.data || data);
    } catch (err) {
      setError(getErrorMessage(err, 'Impossible d’annuler l’ordre.'));
    }
  };

  if (loading) return <AppShell role="admin" title="Chargement…" subtitle="Ordre de fabrication"><p className="text-sm text-urbanfog">Chargement de l’ordre…</p></AppShell>;
  if (!order) return <AppShell role="admin" title="Ordre" subtitle="Ordre de fabrication"><p className="text-sm font-semibold text-danger">{error || 'Ordre introuvable.'}</p></AppShell>;

  return (
    <AppShell
      role="admin"
      title={order.ref}
      subtitle="Ordre de fabrication"
      actions={
        <div className="flex items-center gap-2">
          {order.status === 'Planifié' && (
            <Button variant="danger" size="sm" onClick={cancelOrder}>Annuler l'ordre</Button>
          )}
          {order.status === 'Planifié' && (
            <Button variant="secondary" size="sm" onClick={() => navigate(`/orders/${id}/edit`)}><IconEdit width={15} height={15} /> Modifier</Button>
          )}
        </div>
      }
    >
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <nav className="mb-4 flex items-center gap-1.5 text-xs text-urbanfog">
        <Link to="/orders" className="font-semibold hover:text-charcoal">Ordres de fabrication</Link>
        <IconChevronRight width={12} height={12} />
        <span className="font-bold text-charcoal">{order.ref}</span>
      </nav>

      <div className="mb-5"><OrderInfoCard order={order} /></div>
      <div className="mb-5"><OrderTimeline order={order} /></div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <OrderProductsCard order={order} />
        <OrderNeedsCard order={order} />
      </div>
    </AppShell>
  );
}
