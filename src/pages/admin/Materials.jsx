import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Badge, Button, Card, Input, Select } from '../../components/ui.jsx';
import { IconPlus, IconSearch } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { materialsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

const PAGE_SIZE = 7;
const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);
const isBelowThreshold = (m) => Number(m.stock) < Number(m.threshold);

export default function Materials() {
  const [materials, setMaterials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [unit, setUnit] = useState('all');
  const [onlyAlert, setOnlyAlert] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    materialsService.list({ search, unit: unit === 'all' ? undefined : unit })
      .then(({ data }) => { if (active) setMaterials(extractArray(data, ['materials'])); })
      .catch((err) => { if (active) setError(getErrorMessage(err, 'Impossible de charger les matières.')); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [search, unit]);

  const units = useMemo(() => [...new Set(materials.map((m) => m.unit))], []);
  const alertCount = materials.filter(isBelowThreshold).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return materials.filter((m) => {
      if (q && !(`${m.ref} ${m.name}`.toLowerCase().includes(q))) return false;
      if (unit !== 'all' && m.unit !== unit) return false;
      if (onlyAlert && !isBelowThreshold(m)) return false;
      return true;
    });
  }, [search, unit, onlyAlert]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, filtered.length);

  return (
    <AppShell
      role="admin"
      title="Matières premières"
      subtitle={`${materials.length} matières · ${alertCount} sous le seuil d'alerte`}
      actions={
        <Link to="/materials/new">
          <Button size="sm"><IconPlus width={16} height={16} /> Nouvelle matière</Button>
        </Link>
      }
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement des matières…</p>}
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-cloudveil/60 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-moonlit" width={16} height={16} />
            <Input
              className="pl-10"
              placeholder="Rechercher par référence ou nom…"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
          <Select value={unit} onChange={(e) => { setUnit(e.target.value); setPage(1); }} className="sm:w-44">
            <option value="all">Toutes les unités</option>
            {units.map((u) => <option key={u} value={u}>{u}</option>)}
          </Select>
          <Button
            variant={onlyAlert ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => { setOnlyAlert((v) => !v); setPage(1); }}
          >
            Sous le seuil
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                <th className="px-5 py-3">Référence</th>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Unité</th>
                <th className="px-5 py-3 text-right">Stock actuel</th>
                <th className="px-5 py-3 text-right">Seuil d'alerte</th>
                <th className="px-5 py-3">État</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cloudveil/50">
              {rows.map((m) => {
                const alert = isBelowThreshold(m);
                return (
                  <tr key={m.id} className="hover:bg-fog/60">
                    <td className="px-5 py-3.5 font-bold text-charcoal">{m.ref}</td>
                    <td className="px-5 py-3.5">
                      <Link to={`/materials/${m.id}`} className="font-semibold text-charcoal hover:underline">
                        {m.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-ironclad">{m.unit}</td>
                    <td className="px-5 py-3.5 text-right font-bold text-charcoal">{formatQty(m.stock)}</td>
                    <td className="px-5 py-3.5 text-right text-ironclad">{formatQty(m.threshold)}</td>
                    <td className="px-5 py-3.5">
                      {alert ? <Badge tone="danger">! Sous seuil</Badge> : <Badge tone="success">OK</Badge>}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link to={`/materials/${m.id}`}>
                        <Button variant="secondary" size="sm">Entrée</Button>
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-urbanfog">
                    Aucune matière ne correspond aux filtres.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-cloudveil/60 px-5 py-3.5 text-xs text-urbanfog sm:flex-row">
          <span>Affichage {from}–{to} sur {filtered.length} matières</span>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" disabled={current === 1} onClick={() => setPage(current - 1)}>Préc.</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 6).map((p) => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={cn(
                  'h-8 w-8 rounded-lg text-xs font-bold',
                  p === current ? 'bg-charcoal text-white' : 'text-ironclad hover:bg-cloudveil/50'
                )}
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
