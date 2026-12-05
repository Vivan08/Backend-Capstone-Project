import { NavLink, Outlet } from 'react-router-dom';
import Icon from './Icon';

// Shared sidebar layout used by the customer and admin dashboards.
export default function DashboardLayout({ title, links }) {
  return (
    <div className="container-page py-8">
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <aside className="card h-max p-3 lg:sticky lg:top-24">
          <p className="px-3 pb-2 pt-1 text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
          <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label={`${title} navigation`}>
            {links.map(({ to, label, icon, end }) => (
              <NavLink key={to} to={to} end={end} className={({ isActive }) => `side-link shrink-0 ${isActive ? 'side-link-active' : ''}`}>
                <Icon name={icon} size={17} /> {label}
              </NavLink>
            ))}
          </nav>
        </aside>
        <div className="min-w-0"><Outlet /></div>
      </div>
    </div>
  );
}
