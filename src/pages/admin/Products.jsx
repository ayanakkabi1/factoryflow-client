import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppShell from '../../components/layout/AppShell.jsx';
import { Button, Card, Input } from '../../components/ui.jsx';
import { IconPlus, IconSearch } from '../../components/icons.jsx';
import { cn } from '../../lib/cn.js';
import { productsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

const PAGE_SIZE = 5;
const formatQty = (value) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(Number(value) || 0);

export default function Products() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    productsService.list({ search }).then(({ data }) => {
      if (active) setProducts(extractArray(data, ['products']));
    }).catch((err) => {
      if (active) setError(getErrorMessage(err, 'Impossible de charger les produits.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [search]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => `${p.ref} ${p.name}`.toLowerCase().includes(q));
  }, [search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const rows = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const from = filtered.length === 0 ? 0 : (current - 1) * PAGE_SIZE + 1;
  const to = Math.min(current * PAGE_SIZE, filtered.length);

  return (
    <AppShell
      role="admin"
      title="Produits"
      subtitle={`${products.length} produits au catalogue`}
      actions={
        <Link to="/products/new">
          <Button size="sm"><IconPlus width={16} height={16} /> Nouveau produit</Button>
        </Link>
      }
    >
      {loading && <p className="mb-4 text-sm text-urbanfog">Chargement des produits…</p>}
      {error && <p className="mb-4 rounded-[10px] bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">{error}</p>}
      <Card className="overflow-hidden">
        <div className="border-b border-cloudveil/60 p-4">
          <div className="relative max-w-md">
            <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-moonlit" width={16} height={16} />
            <Input className="pl-10" placeholder="Rechercher un produit…" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
                <th className="px-5 py-3">Référence</th>
                <th className="px-5 py-3">Nom</th>
                <th className="px-5 py-3">Composition (par unité)</th>
                <th className="px-5 py-3 text-right">Ordres</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cloudveil/50">
              {rows.map((p) => (
                <tr key={p.id} className="hover:bg-fog/60">
                  <td className="px-5 py-3.5 font-bold text-charcoal">{p.ref}</td>
                  <td className="px-5 py-3.5">
                    <Link to={`/products/${p.id}/edit`} className="font-semibold text-charcoal hover:underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex max-w-md flex-wrap gap-1.5">
                      {(p.composition || p.components || []).map((c) => (
                        <span key={c.materialId || c.material?.id} className="rounded-full bg-fog px-2.5 py-1 text-xs font-semibold text-ironclad">
                          {c.materialName || c.material?.name} · {formatQty(c.quantity)} {c.unit || c.material?.unit || ''}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-right font-bold text-charcoal">{p.orderCount ?? p.ordersCount ?? 0}</td>
                  <td className="px-5 py-3.5 text-right">
                    <Link to={`/products/${p.id}/edit`}>
                      <Button variant="secondary" size="sm">Modifier</Button>
                    </Link>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-urbanfog">
                    Aucun produit ne correspond à la recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-cloudveil/60 px-5 py-3.5 text-xs text-urbanfog sm:flex-row">
          <span>Affichage {from}–{to} sur {filtered.length}</span>
          <div className="flex items-center gap-1">
            <Button variant="secondary" size="sm" disabled={current === 1} onClick={() => setPage(current - 1)}>Préc.</Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).slice(0, 6).map((p) => (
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
