import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button, Field, Input, Spinner } from '../components/ui.jsx';
import { IconFactory, IconCheck } from '../components/icons.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const highlights = [
  'Stocks, produits et ordres de fabrication multi-produits, au même endroit.',
  'Suivi des matières premières et alertes de seuil en temps réel.',
  'Espace opérateur dédié pour exécuter les ordres sur le terrain.',
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const user = await login(form.email, form.password);
      const role = (user.role || '').toUpperCase();
      const destination = role === 'ADMIN'
        ? '/dashboard'
        : role === 'OPERATOR' || role === 'OPERATEUR'
          ? '/operator/orders'
          : '/403';
      navigate(location.state?.from?.pathname || destination, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || 'E-mail ou mot de passe incorrect.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-fog lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-14 text-white lg:flex">
        <div className="pointer-events-none absolute -top-32 -right-24 h-112 w-[28rem] rounded-full bg-white/5" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-white/5" aria-hidden="true" />

        <div className="relative flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/10">
            <IconFactory width={24} height={24} />
          </span>
          <span>
            <span className="block text-lg font-black tracking-tight">FactoryFlow</span>
            <span className="block text-[10px] font-bold tracking-[0.2em] text-white/50">PRODUCTION SUITE</span>
          </span>
        </div>

        <div className="relative">
          <h1 className="max-w-lg text-5xl leading-[1.1] font-black">
            Pilotez votre production, de la matière au produit fini.
          </h1>
          <ul className="mt-8 space-y-3 text-[15px] text-white/60">
            {highlights.map((h) => (
              <li key={h} className="flex items-start gap-3">
                <IconCheck width={18} height={18} className="mt-0.5 shrink-0 text-white/80" />
                {h}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-white/40">© 2026 FactoryFlow · Production Suite</p>
      </div>

      {/* Form panel */}
      <section className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-white">
              <IconFactory width={22} height={22} />
            </span>
            <span className="text-lg font-black text-charcoal">FactoryFlow</span>
          </div>

          <div className="rounded-2xl border border-cloudveil/70 bg-white p-7 shadow-[0_4px_16px_rgba(43,43,43,0.06)] sm:p-9">
            <h2 className="text-2xl font-black tracking-tight text-charcoal">Connexion</h2>
            <p className="mt-2 text-sm text-urbanfog">
              Bon retour parmi nous. Connectez-vous avec votre compte Administrateur ou Opérateur.
            </p>

            <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
              {error && (
                <div className="rounded-[10px] border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
                  {error}
                </div>
              )}
              <Field label="Adresse e-mail" required>
                <Input
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="y.elamrani@factoryflow.ma"
                  value={form.email}
                  onChange={set('email')}
                />
              </Field>
              <Field label="Mot de passe" required>
                <Input
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                />
              </Field>
              <Button type="submit" size="lg" className="w-full" disabled={loading}>
                {loading ? <Spinner className="border-white/40 border-t-white" /> : null}
                Se connecter
              </Button>
              <p className="text-center text-xs text-urbanfog">
                Mot de passe oublié ? Contactez votre administrateur.
              </p>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
