import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import Icon from './Icon';
import logo from '../assets/logo.svg';

const navCls = ({ isActive }) => `rounded-lg px-3 py-2 text-sm font-medium ${isActive ? 'text-brand-700 bg-brand-50' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`;

function CountIcon({ to, icon, count, label, onClick }) {
  return (
    <NavLink to={to} onClick={onClick} className={navCls} aria-label={label}>
      <span className="relative inline-flex">
        <Icon name={icon} size={20} />
        {count > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-600 px-1 text-[10px] font-bold text-white">{count}</span>}
      </span>
      <span className="ml-2 md:hidden">{label}</span>
    </NavLink>
  );
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cart, wishIds } = useShop();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const close = () => setOpen(false);

  const onSearch = (e) => {
    e.preventDefault();
    navigate(`/products${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`);
    close();
  };
  const onLogout = async () => { await logout(); close(); navigate('/'); };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-2" onClick={close}>
          <img src={logo} alt="" className="h-8 w-8" />
          <span className="text-lg font-bold text-slate-900">Tuna<span className="text-brand-600">Core</span> Labs</span>
        </Link>

        <form onSubmit={onSearch} role="search" className="relative hidden flex-1 md:block md:max-w-md">
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search GPUs, CPUs, keyboards..." aria-label="Search products" className="input pl-9" />
        </form>

        <button className="btn-ghost ml-auto md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          <Icon name={open ? 'close' : 'menu'} size={22} />
        </button>

        <nav className={`${open ? 'flex' : 'hidden'} absolute left-0 right-0 top-16 flex-col gap-1 border-b border-slate-200 bg-white p-4 shadow-md md:static md:ml-auto md:flex md:flex-row md:items-center md:border-0 md:p-0 md:shadow-none`}>
          <form onSubmit={onSearch} role="search" className="relative mb-2 md:hidden">
            <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products..." aria-label="Search products" className="input pl-9" />
          </form>
          <NavLink to="/products" className={navCls} onClick={close}>Shop</NavLink>
          {isAdmin && <NavLink to="/admin" className={navCls} onClick={close}>Admin dashboard</NavLink>}
          {user && !isAdmin && (
            <>
              <CountIcon to="/wishlist" icon="heart" count={wishIds.length} label="Wishlist" onClick={close} />
              <CountIcon to="/cart" icon="cart" count={cart.count} label="Cart" onClick={close} />
              <NavLink to="/account" className={navCls} onClick={close}>
                <span className="inline-flex items-center gap-2"><Icon name="user" size={18} />{user.name.split(' ')[0]}</span>
              </NavLink>
            </>
          )}
          {user ? (
            <button onClick={onLogout} className="btn-outline btn-sm md:ml-2"><Icon name="logout" size={14} /> Logout</button>
          ) : (
            <>
              <NavLink to="/login" className={navCls} onClick={close}>Log in</NavLink>
              <Link to="/register" className="btn-primary btn-sm md:ml-1" onClick={close}>Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
