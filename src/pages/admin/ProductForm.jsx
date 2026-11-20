import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Button, Card, Field, Input, Select, Textarea } from '../../components/ui.jsx';
import { IconPlus, IconX } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { materialsService, productsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

let rowKey = 0;
const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [ref, setRef] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [rows, setRows] = useState([]);
  const [newMaterial, setNewMaterial] = useState('');
  const [newQty, setNewQty] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      materialsService.list(),
      productsService.list(),
      isEdit ? productsService.get(id) : Promise.resolve(null),
    ]).then(([materialsResponse, productsResponse, productResponse]) => {
      if (!active) return;
      setMaterials(extractArray(materialsResponse.data, ['materials']));
      setProducts(extractArray(productsResponse.data, ['products']));
      if (productResponse?.data) {
        const existing = productResponse.data.data || productResponse.data;
        setRef(existing.ref || '');
        setName(existing.name || '');
        setDescription(existing.description || '');
        setRows((existing.composition || existing.components || []).map((c) => ({
          key: ++rowKey,
          materialId: c.materialId || c.material?.id,
          quantity: String(c.quantity),
        })));
      }
    }).catch((err) => {
      if (active) setApiError(getErrorMessage(err, 'Impossible de charger le formulaire.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [id, isEdit]);

  const usedIds = useMemo(() => new Set(rows.map((r) => r.materialId)), [rows]);
  const available = materials.filter((m) => !usedIds.has(m.id));

  const addRow = () => {
    if (!newMaterial) return;
    setRows((r) => [...r, { key: ++rowKey, materialId: newMaterial, quantity: newQty }]);
    setNewMaterial('');
    setNewQty('');
  };

  const updateRow = (key, patch) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const removeRow = (key) => setRows((rs) => rs.filter((r) => r.key !== key));

  const rowError = (r) => {
    const q = parseFloat(r.quantity);
    if (!Number.isFinite(q) || q <= 0) return 'Doit être > 0';
    return null;
  };

  const validate = () => {
    const errs = {};
    if (!ref.trim()) errs.ref = 'La référence est requise.';
    else if (products.some((p) => p.ref === ref.trim() && p.id !== id)) errs.ref = 'Cette référence existe déjà.';
    if (!name.trim()) errs.name = 'Le nom est requis.';
    if (rows.length === 0) errs.composition = 'Ajoutez au moins une matière première.';
    setErrors(errs);
    return Object.keys(errs).length === 0 && rows.every((r) => !rowError(r));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    const payload = {
      ref: ref.trim(),
      name: name.trim(),
      description: description.trim(),
      composition: rows.map((r) => ({
        materialId: r.materialId,
        quantity: parseFloat(r.quantity),
      })),
    };
    try {
      if (isEdit) await productsService.update(id, payload);
      else await productsService.create(payload);
      setSubmitted(true);
      setTimeout(() => navigate('/products'), 800);
    } catch (err) {
      setApiError(getErrorMessage(err, 'Impossible d’enregistrer le produit.'));
    }
  };

  const summaryRows = rows.map((r) => {
    const m = materials.find((x) => x.id === r.materialId);
    return m ? { ...m, quantity: parseFloat(r.quantity) || 0 } : null;
  }).filter(Boolean);

  const invalidCount =
    (ref.trim() && products.some((p) => p.ref === ref.trim() && p.id !== id) ? 1 : 0) +
    (!ref.trim() ? 1 : 0) +
    (!name.trim() ? 1 : 0) +
    rows.filter((r) => rowError(r)).length +
    (rows.length === 0 ? 1 : 0);

  return (
    <AppShell
      role="admin"
      title={isEdit ? 'Modifier le produit' : 'Nouveau produit'}
      subtitle="Un produit est composé d'au moins une matière première, sans doublon."
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement du produit…</p>}
      {apiError && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{apiError}</p>}
      <form onSubmit={onSubmit} className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="space-y-5 xl:col-span-2">
          <Card className="p-5">
            <h3 className="text-[15px] font-black text-charcoal">Informations</h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Field label="Référence" required hint="Référence unique" error={errors.ref}>
                <Input value={ref} onChange={(e) => setRef(e.target.value)} placeholder="PR-106" invalid={!!errors.ref} />
              </Field>
              <Field label="Nom" required error={errors.name}>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Armoire électrique" invalid={!!errors.name} />
              </Field>
            </div>
            <Field label="Description" className="mt-4">
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Décrivez le produit…" />
            </Field>
          </Card>

          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-black text-charcoal">Composition</h3>
              <span className="text-xs text-urbanfog">Quantité par unité fabriquée</span>
            </div>
            {errors.composition && (
              <p className="mt-2 rounded-[10px] bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">{errors.composition}</p>
            )}

            <div className="mt-4 space-y-2.5">
              {rows.map((r) => {
                const m = materials.find((x) => x.id === r.materialId);
                const err = rowError(r);
                return (
                  <div key={r.key} className="flex items-start gap-3 rounded-[10px] border border-cloudveil/70 bg-fog/50 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-charcoal">{m?.name}</p>
                      <p className="text-xs text-urbanfog">{m?.ref} · {m?.unit}</p>
                      {err && <p className="mt-1 text-xs font-semibold text-danger">{err}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min="1"
                        step="any"
                        value={r.quantity}
                        onChange={(e) => updateRow(r.key, { quantity: e.target.value })}
                        className={cn('h-9 w-24 text-right', err && 'border-danger')}
                      />
                      <span className="w-10 text-xs font-bold text-urbanfog">{m?.unit}</span>
                      <button type="button" onClick={() => removeRow(r.key)} className="p-1.5 text-moonlit hover:text-danger" aria-label="Retirer">
                        <IconX width={16} height={16} />
                      </button>
                    </div>
                  </div>
                );
              })}
              {rows.length === 0 && (
                <p className="rounded-[10px] border border-dashed border-cloudveil px-4 py-6 text-center text-sm text-urbanfog">
                  Aucune matière dans la composition.
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Select value={newMaterial} onChange={(e) => setNewMaterial(e.target.value)} className="flex-1">
                <option value="">Matière première…</option>
                {available.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} ({m.ref})</option>
                ))}
              </Select>
              <Input
                type="number"
                min="1"
                step="any"
                placeholder="Quantité"
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                className="sm:w-32"
              />
              <Button type="button" variant="secondary" onClick={addRow} disabled={!newMaterial}>
                <IconPlus width={16} height={16} /> Ajouter une matière
              </Button>
            </div>
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="text-[15px] font-black text-charcoal">Récapitulatif</h3>
            <ul className="mt-3 space-y-2">
              {summaryRows.map((m) => (
                <li key={m.id} className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-charcoal">{m.name}</span>
                  <span className="font-bold text-ironclad">{formatQty(m.quantity)} {m.unit}</span>
                </li>
              ))}
              {summaryRows.length === 0 && <li className="text-sm text-urbanfog">—</li>}
            </ul>
            {invalidCount > 0 && (
              <p className="mt-4 rounded-[10px] bg-danger-bg px-3 py-2 text-xs font-semibold text-danger">
                Corrigez {invalidCount} erreur{invalidCount > 1 ? 's' : ''} avant d'enregistrer.
              </p>
            )}
            {submitted && (
              <p className="mt-4 rounded-[10px] bg-success-bg px-3 py-2 text-xs font-semibold text-success">
                Produit enregistré.
              </p>
            )}
            <div className="mt-5 space-y-2">
              <Button type="submit" className="w-full">Enregistrer le produit</Button>
              <Button type="button" variant="secondary" className="w-full" onClick={() => navigate('/products')}>
                Annuler
              </Button>
            </div>
          </Card>
        </div>
      </form>
    </AppShell>
  );
}
