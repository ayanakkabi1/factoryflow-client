import { useEffect, useState } from 'react';
import AppShell from '../../components/layout/AppShell.jsx';
import { Avatar, Badge, Card } from '../../components/ui.jsx';
import { operatorsService } from '../../api/services';
import { extractArray, getErrorMessage } from '../../lib/apiData';

export default function Team() {
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    operatorsService.list().then(({ data }) => {
      if (active) setOperators(extractArray(data, ['operators', 'users']));
    }).catch((err) => {
      if (active) setError(getErrorMessage(err, 'Impossible de charger les opérateurs.'));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  return (
    <AppShell role="admin" title="Équipe" subtitle="Opérateurs">
      <Card className="overflow-hidden">
        {loading && <p className="p-5 text-sm text-urbanfog">Chargement de l’équipe…</p>}
        {error && <p className="p-5 text-sm font-semibold text-danger">{error}</p>}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-cloudveil/60 text-left text-[11px] font-bold tracking-wide text-urbanfog uppercase">
              <th className="px-5 py-3">Nom</th>
              <th className="px-5 py-3">Rôle</th>
              <th className="px-5 py-3 text-right">Ordres affectés</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cloudveil/50">
            {operators.map((o) => (
              <tr key={o.id} className="hover:bg-fog/60">
                <td className="px-5 py-3.5">
                  <span className="flex items-center gap-3">
                    <Avatar name={o.name} />
                    <span className="font-bold text-charcoal">{o.name}</span>
                  </span>
                </td>
                <td className="px-5 py-3.5"><Badge tone="neutral">Opérateur</Badge></td>
                <td className="px-5 py-3.5 text-right font-bold text-charcoal">
                  {o.assignedOrdersCount ?? o.orderCount ?? 0}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </AppShell>
  );
}
