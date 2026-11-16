import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { runInstallation } from '../api/installationService';
import { Button, Field, Input, Spinner } from '../components/ui.jsx';
import { IconFactory, IconCheck } from '../components/icons.jsx';

function BrandPanel() {
  return (
    <div className="relative hidden flex-col justify-between overflow-hidden bg-charcoal p-12 text-white lg:flex lg:w-[46%]">
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-white/5"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" aria-hidden="true" />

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
        <p className="mb-3 text-[11px] font-bold tracking-[0.18em] text-white/50 uppercase">
          Étape unique · Installation
        </p>
        <h1 className="max-w-md text-4xl leading-tight font-black">
          Bienvenue sur FactoryFlow
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-white/60">
          Configurez votre espace de gestion de production en créant le premier compte
          administrateur.
        </p>
      </div>

      <ul className="relative space-y-2.5 text-sm text-white/60">
        {['Stocks, produits et nomenclatures', 'Ordres de fabrication multi-produits', 'Pilotage en temps réel de l’atelier'].map((f) => (
          <li key={f} className="flex items-center gap-2.5">
            <IconCheck width={16} height={16} className="text-white/80" />
            {f}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Setup() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Le nom est requis.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Adresse e-mail invalide.';
    if (form.password.length < 8) errs.password = '8 caractères minimum.';
    if (form.confirm !== form.password) errs.confirm = 'Les mots de passe ne correspondent pas.';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      await runInstallation({ name: form.name, email: form.email, password: form.password });
      setDone(true);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setApiError(
        err?.response?.data?.message ??
          "L'installation a échoué. Vérifiez que le serveur est accessible."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen bg-fog">
      <BrandPanel />

      <section className="flex flex-1 items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center gap-3 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-white">
              <IconFactory width={22} height={22} />
            </span>
            <span className="text-lg font-black text-charcoal">FactoryFlow</span>
          </div>

          <div className="rounded-2xl border border-cloudveil/70 bg-white p-7 shadow-[0_4px_16px_rgba(43,43,43,0.06)] sm:p-9">
            <p className="text-[11px] font-bold tracking-[0.16em] text-urbanfog uppercase">
              Étape unique · Installation
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-charcoal">
              Créer le compte administrateur
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-urbanfog">
              Aucune installation détectée. Ce formulaire ne sera plus accessible une fois le
              compte créé.
            </p>

            {done ? (
              <div className="mt-8 flex flex-col items-center gap-3 rounded-xl bg-success-bg px-4 py-8 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-success text-white">
                  <IconCheck width={24} height={24} />
                </span>
                <p className="font-bold text-success">Compte administrateur créé.</p>
                <p className="text-sm text-ironclad">Redirection vers la connexion…</p>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="mt-7 space-y-5" noValidate>
                {apiError && (
                  <div className="rounded-[10px] border border-danger/30 bg-danger-bg px-4 py-3 text-sm font-semibold text-danger">
                    {apiError}
                  </div>
                )}
                <Field label="Nom complet" required error={errors.name}>
                  <Input
                    name="name"
                    autoComplete="name"
                    placeholder="Aya Nakkabi"
                    value={form.name}
                    onChange={set('name')}
                    invalid={!!errors.name}
                  />
                </Field>
                <Field label="Adresse e-mail" required error={errors.email}>
                  <Input
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@factoryflow.ma"
                    value={form.email}
                    onChange={set('email')}
                    invalid={!!errors.email}
                  />
                </Field>
                <Field label="Mot de passe" required hint="8 caractères minimum" error={errors.password}>
                  <Input
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••••••"
                    value={form.password}
                    onChange={set('password')}
                    invalid={!!errors.password}
                  />
                </Field>
                <Field label="Confirmer le mot de passe" required error={errors.confirm}>
                  <Input
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••••••"
                    value={form.confirm}
                    onChange={set('confirm')}
                    invalid={!!errors.confirm}
                  />
                </Field>
                <Button type="submit" size="lg" className="w-full" disabled={loading}>
                  {loading ? <Spinner className="border-white/40 border-t-white" /> : null}
                  Installer FactoryFlow
                </Button>
              </form>
            )}
          </div>

          <p className="mt-6 text-center text-xs text-urbanfog">
            © 2026 FactoryFlow · Production Suite
          </p>
        </div>
      </section>
    </main>
  );
}
