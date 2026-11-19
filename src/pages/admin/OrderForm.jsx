import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Badge, Button, Card, Field, Input, Select } from '../../components/ui.jsx';
import { IconPlus, IconX } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { materialsService, operatorsService, ordersService, productsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

let rowKey = 0;
const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);

export default function OrderForm() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [operators, setOperators] = useState([]);
  const [operatorId, setOperatorId] = useState('');
  const [plannedDate, setPlannedDate] = useState('');
  const [rows, setRows] = useState([]);
  const [newProduct, setNewProduct] = useState('');
  const [newQty, setNewQty] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([
      productsService.list(),
      materialsService.list(),
      operatorsService.list(),
      isEdit ? ordersService.get(id) : Promise.resolve(null),
    ])
      .then(([productsResponse, materialsResponse, operatorsResponse, orderResponse]) => {
        if (!active) return;
        setProducts(extractArray(productsResponse.data, ['products']));
        setMaterials(extractArray(materialsResponse.data, ['materials']));
        setOperators(extractArray(operatorsResponse.data, ['operators', 'users']));
        if (orderResponse?.data) {
          const order = orderResponse.data.data || orderResponse.data;
          setOperatorId(order.operatorId || order.operator?.id || '');
          setPlannedDate(order.plannedDate || '');
          setRows((order.items || order.products || []).map((item) => ({
            key: ++rowKey,
            productId: item.productId || item.product?.id,
            quantity: String(item.quantity),
          })));
        }
      })
      .catch((err) => { if (active) setApiError(getErrorMessage(err, 'Impossible de charger le formulaire.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, isEdit]);

  const usedIds = useMemo(() => new Set(rows.map((r) => r.productId)), [rows]);
  const available = products.filter((p) => !usedIds.has(p.id));

  const addRow = () => {
    const qty = parseFloat(newQty);
    if (!newProduct || !Number.isFinite(qty) || qty <= 0) return;
    setRows((r) => [...r, { key: ++rowKey, productId: newProduct, quantity: newQty }]);
    setNewProduct('');
    setNewQty('');
  };

  const updateRow = (key, patch) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const removeRow = (key) => setRows((rs) => rs.filter((r) => r.key !== key));

  // Aggregated material needs across all selected products
  const needs = useMemo(() => {
    const map = new Map();
    for (const r of rows) {
      const qty = parseFloat(r.quantity);
      if (!Number.isFinite(qty) || qty <= 0) continue;
      const product = products.find((p) => p.id === r.productId);
      if (!product) continue;
      for (const c of (product.composition || product.components || [])) {
        const materialId = c.materialId || c.material?.id;
        const e = map.get(materialId) ?? { material: materials.find((m) => m.id === materialId), required: 0, exprs: [] };
        e.required += c.quantity * qty;
        e.exprs.push(`${formatQty(c.quantity)} ${c.unit} × ${formatQty(qty)}`);
        map.set(materialId, e);
      }
    }
    return [...map.values()].filter((e) => e.material);
  }, [rows]);

  const rowError = (r) => {
    const q = parseFloat(r.quantity);
    return !Number.isFinite(q) || q <= 0 ? 'Doit être > 0' : null;
  };

  const validate = () => {
    const errs = {};
    if (!operatorId) errs.operator = 'Choisissez un opérateur.';
    if (!plannedDate) errs.date = 'La date prévue est requise.';
    if (rows.length === 0) errs.products = 'Ajoutez au moins un produit.';
    setErrors(errs);
    return Object.keys(errs).length === 0 && rows.every((r) => !rowError(r));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    try {
      const payload = {
        operatorId,
        plannedDate,
        products: rows.map((r) => ({ productId: r.productId, quantity: parseFloat(r.quantity) })),
        items: rows.map((r) => ({ productId: r.productId, quantity: parseFloat(r.quantity) })),
      };
      if (isEdit) await ordersService.update(id, payload);
      else await ordersService.create(payload);
      setSubmitted(true);
      setTimeout(() => navigate('/orders'), 900);
    } catch (err) {
      setApiError(getErrorMessage(err, 'Impossible de créer l’ordre.'));
    }
  };

  return (
    <AppShell
      role="admin"
      title={isEdit ? 'Modifier l’ordre de fabrication' : 'Nouvel ordre de fabrication'}
      subtitle={isEdit ? 'Modifiez uniquement un ordre planifié.' : 'Ajoutez un ou plusieurs produits, chacun avec sa propre quantité.'}
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement du formulaire…</p>}
      {apiError && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{apiError}</p>}
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="p-5">
            <h3 className="text-[15px] font-black text-charcoal">Planification</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Opérateur affecté" required error={errors.operator}>
                <Select value={operatorId} onChange={(e) => setOperatorId(e.target.value)} invalid={!!errors.operator}>
                  <option value="">Sélectionner…</option>
                  {operators.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
              </Field>
              <Field label="Date prévue" required error={errors.date}>
                <Input type="date" value={plannedDate} onChange={(e) => setPlannedDate(e.target.value)} invalid={!!errors.date} />
              </Field>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-black text-charcoal">Produits à fabriquer</h3>
              <Badge tone="neutral">{rows.length} produit{rows.length > 1 ? 's' : ''}</Badge>
            </div>
            {errors.products && (
              <p className="mt-2 rounded-[10px] bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">{errors.products}</p>
            )}

            <div className="mt-4 space-y-2.5">
              {rows.map((r) => {
                const p = products.find((x) => x.id === r.productId);
                const err = rowError(r);
                return (
                  <div key={r.key} className="flex items-start gap-3 rounded-[10px] border border-cloudveil/70 bg-fog/50 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-charcoal">{p?.name}</p>
                      <p className="text-xs text-urbanfog">{p?.ref}</p>
                      {err && <p className="mt-1 text-xs font-semibold text-danger">{err}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        value={r.quantity}
                        onChange={(e) => updateRow(r.key, { quantity: e.target.value })}
                        className={cn('h-9 w-24 text-right', err && 'border-danger')}
                      />
                      <span className="text-xs font-bold text-urbanfog">unités</span>
                      <button type="button" onClick={() => removeRow(r.key)} className="p-1.5 text-moonlit hover:text-danger" aria-label="Retirer">
                        <IconX width={16} height={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
              {rows.length === 0 && (
                <p className="rounded-[10px] border border-dashed border-cloudveil px-4 py-6 text-center text-sm text-urbanfog">
                  Aucun produit dans l'ordre.
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Select value={newProduct} onChange={(e) => setNewProduct(e.target.value)} className="flex-1">
                <option value="">Produit…</option>
                {available.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.ref})</option>)}
              </Select>
              <Input
                type="number"
                min="1"
                step="1"
                placeholder="Quantité"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="sm:w-32"
              />
              <Button type="button" variant="secondary" onClick={addRow} disabled={!newProduct || !Number.isFinite(parseFloat(newQty)) || parseFloat(newQty) <= 0}>
                <IconPlus width={16} height={16} /> Ajouter un produit
              </Button>
            </div>
            <p className="mt-2 text-xs text-urbanfog">Ce produit figure déjà dans l'ordre.</p>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-[15px] font-black text-charcoal">Besoins agrégés</h3>
            <p className="mt-0.5 text-xs text-urbanfog">Calcul en direct</p>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                    <th className="py-2 pr-3">Matière</th>
                    <th className="py-2 pr-3 text-right">Requis</th>
                    <th className="py-2 text-right">Dispo.</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cloudveil/50">
                  {needs.map((n) => {
                    const insufficient = n.material && n.required > n.material.stock;
                    return (
                      <tr key={n.material.id}>
                        <td className="py-2.5 pr-3">
                          <p className="font-semibold text-charcoal">{n.material.name}</p>
                          <p className="text-xs text-urbanfog">{n.exprs.join(' + ')}</p>
                        </td>
                        <td className={cn('py-2.5 pr-3 text-right font-bold', insufficient ? 'text-danger' : 'text-charcoal')}>
                          {formatQty(n.required)} {n.material.unit}
                        </td>
                        <td className="py-2.5 text-right text-ironclad">
                          {formatQty(n.material.stock)} {n.material.unit}
                        </td>
                      </tr>
                    );
                  })}
                  {needs.length === 0 && (
                    <tr><td colSpan={3} className="py-6 text-center text-urbanfog">Ajoutez des produits pour voir les besoins.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-urbanfog">
              La composition des produits est copiée dans l'ordre à sa création. Le stock est vérifié
              et déduit au démarrage par l'opérateur.
            </p>
            {submitted && (
              <p className="mt-3 rounded-[10px] bg-success-bg px-3 py-2 text-xs font-semibold text-success">
                Ordre créé.
              </p>
            )}
            <div className="mt-5 space-y-2">
              <Button type="submit" className="w-full">Créer l'ordre</Button>
              <Button type="button" variant="secondary" className="w-full" onClick={() => navigate('/orders')}>
                Annuler
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </AppShell>
  );
}
