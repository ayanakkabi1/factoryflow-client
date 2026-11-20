import { NavLink, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/cn.js';
import {
  IconDashboard, IconOrders, IconProducts, IconMaterials, IconUsers,
  IconSearch, IconLogout, IconFactory, IconHistory, IconUser,
} from '../icons.jsx';
import { Avatar } from '../ui.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

const adminNav = [
  { to: '/dashboard', label: 'Tableau de bord', icon: IconDashboard, end: true },
  { to: '/materials', label: 'Matières premières', icon: IconMaterials },
  { to: '/products', label: 'Produits', icon: IconProducts },
  { to: '/orders', label: 'Ordres de fabrication', icon: IconOrders },
];

const operatorNav = [
  { to: '/operator/orders', label: 'Mes ordres', icon: IconOrders, end: true, badge: 4 },
  { to: '/operator/history', label: 'Historique', icon: IconHistory },
  { to: '/operator/profile', label: 'Mon profil', icon: IconUser },
];

function Brand() {
  return (
    <div className="flex items-center gap-3 px-6 pt-7 pb-8">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white">
        <IconFactory width={22} height={22} />
      </span>
      <span>
        <span className="block text-[15px] font-black tracking-tight text-white">FactoryFlow</span>
        <span className="block text-[10px] font-bold tracking-[0.18em] text-white/50">PRODUCTION SUITE</span>
      </span>
    </div>
  );
}

function Sidebar({ role }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const nav = role === 'admin' ? adminNav : operatorNav;
  const section = role === 'admin' ? 'Administration' : 'Espace opérateur';
  const displayUser = user || { name: role === 'admin' ? 'Administrateur' : 'Opérateur', email: '' };

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-charcoal lg:flex">
      <Brand />
      <p className="px-6 pb-2 text-[11px] font-bold tracking-[0.14em] text-white/40 uppercase">{section}</p>
      <nav className="flex-1 space-y-1 px-3">
        {nav.map(({ to, label, icon: Icon, badge, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
              )
            }
          >
            <Icon width={18} height={18} />
            <span className="flex-1">{label}</span>
            {badge != null && badge > 0 && (
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-bold text-white">{badge}</span>
            )}
          </NavLink>
        ))}
        {role === 'admin' && (
          <NavLink
            to="/team"
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-sm font-semibold transition-colors',
                isActive ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'
              )
            }
          >
            <IconUsers width={18} height={18} />
            <span className="flex-1">Équipe</span>
            <span className="text-[11px] text-white/40">Opérateurs</span>
          </NavLink>
        )}
      </nav>
      <div className="mx-3 mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
        <Avatar name={displayUser.name || displayUser.email || '?'} className="h-9 w-9 bg-white/15" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-white">{displayUser.name || displayUser.email}</p>
          <p className="text-xs text-white/50">{role === 'admin' ? 'Admin' : 'Opérateur'}</p>
        </div>
        <button
          onClick={() => { logout(); navigate('/login', { replace: true }); }}
          className="text-white/50 transition-colors hover:text-white"
          aria-label="Se déconnecter"
        >
          <IconLogout width={18} height={18} />
        </button>
      </div>
    </aside>
  );
}

function Topbar({ title, subtitle, actions, role }) {
  const { user } = useAuth();
  const displayUser = user || { name: role === 'admin' ? 'Administrateur' : 'Opérateur' };
  return (
    <header className="sticky top-0 z-20 border-b border-cloudveil/60 bg-fog/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-360 items-center gap-4 px-4 sm:px-8">
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-lg font-black tracking-tight text-charcoal">{title}</h1>
          {subtitle && <p className="truncate text-xs text-urbanfog">{subtitle}</p>}
        </div>
        <div className="relative hidden w-64 md:block">
          <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-moonlit" width={16} height={16} />
          <input
            placeholder="Rechercher un ordre, un produit…"
            className="h-10 w-full rounded-[10px] border border-cloudveil bg-white pr-3 pl-10 text-sm text-charcoal placeholder:text-moonlit focus:border-urbanfog focus:outline-none"
          />
        </div>
        {actions}
        <span className="hidden h-9 w-9 items-center justify-center rounded-full bg-charcoal text-xs font-black text-white sm:flex">
          {(displayUser.name || displayUser.email || '?').split(' ').map((w) => w[0]).slice(0, 2).join('')}
        </span>
      </div>
    </header>
  );
}

function MobileNav({ role }) {
  const items =
    role === 'admin'
      ? [
          { to: '/dashboard', label: 'Accueil', icon: IconDashboard, end: true },
          { to: '/materials', label: 'Matières', icon: IconMaterials },
          { to: '/products', label: 'Produits', icon: IconProducts },
          { to: '/orders', label: 'Ordres', icon: IconOrders },
        ]
      : [
          { to: '/operator/orders', label: 'Mes ordres', icon: IconOrders, end: true },
          { to: '/operator/history', label: 'Historique', icon: IconHistory },
          { to: '/operator/profile', label: 'Profil', icon: IconUser },
        ];
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 flex h-21 items-stretch border-t border-cloudveil bg-white pb-3 lg:hidden">
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-bold',
              isActive ? 'text-charcoal' : 'text-moonlit'
            )
          }
        >
          <Icon width={20} height={20} />
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AppShell({ role = 'admin', title, subtitle, actions, children }) {
  return (
    <div className="min-h-screen bg-fog">
      <Sidebar role={role} />
      <div className="lg:pl-64">
        <Topbar title={title} subtitle={subtitle} actions={actions} role={role} />
        <main className="mx-auto max-w-360 px-4 pt-6 pb-28 sm:px-8 lg:pb-10">{children}</main>
      </div>
      <MobileNav role={role} />
    </div>
  );
}
