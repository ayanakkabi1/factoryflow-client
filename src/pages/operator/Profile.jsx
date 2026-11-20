import AppShell from '../../components/layout/AppShell.jsx';
import { Avatar, Badge, Button, Card, Field, Input } from '../../components/ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Profile() {
  const { user } = useAuth();
  const profile = user || {};
  return (
    <AppShell role="operator" title="Mon profil" subtitle="Vos informations de compte">
      <div className="mx-auto max-w-lg">
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <Avatar name={profile.name || profile.email || '?'} className="h-14 w-14 text-lg" />
            <div>
              <p className="text-lg font-black text-charcoal">{profile.name || profile.email || 'Opérateur'}</p>
              <Badge tone="neutral">Opérateur</Badge>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <Field label="Nom complet">
              <Input defaultValue={profile.name || ''} />
            </Field>
            <Field label="Adresse e-mail">
              <Input defaultValue={profile.email || ''} />
            </Field>
            <Button variant="secondary">Enregistrer</Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
