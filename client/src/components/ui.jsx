import { useState } from 'react';
import Icon from './Icon';

export const Spinner = ({ className = '' }) => (
  <span className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} role="status" aria-label="Loading" />
);

export const Loader = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center gap-3 py-16 text-slate-500">
    <Spinner className="h-8 w-8 text-brand-600" />
    <p className="text-sm">{label}</p>
  </div>
);

export const EmptyState = ({ icon = 'inbox', title = 'Nothing here yet', text, action }) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
    <Icon name={icon} size={40} className="text-slate-300" />
    <h3 className="mt-2 text-lg font-semibold text-slate-800">{title}</h3>
    {text && <p className="max-w-sm text-sm text-slate-500">{text}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-6 py-12 text-center">
    <Icon name="alert" size={36} className="text-red-500" />
    <h3 className="mt-1 font-semibold text-red-800">Something went wrong</h3>
    <p className="text-sm text-red-700">{message}</p>
    {onRetry && <button className="btn-outline mt-3" onClick={onRetry}><Icon name="refresh" size={16} /> Try again</button>}
  </div>
);

export const Alert = ({ type = 'error', children }) => (
  <div className={`rounded-lg border px-4 py-3 text-sm ${type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : type === 'info' ? 'border-brand-200 bg-brand-50 text-brand-800' : 'border-green-200 bg-green-50 text-green-700'}`} role="alert">
    {children}
  </div>
);

export function Pagination({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return (
    <nav className="mt-6 flex items-center justify-center gap-3" aria-label="Pagination">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}><Icon name="chevronLeft" size={14} /> Prev</button>
      <span className="text-sm text-slate-600">Page {page} of {pages}</span>
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <Icon name="chevronRight" size={14} /></button>
    </nav>
  );
}

const STATUS_STYLES = {
  placed: 'bg-amber-100 text-amber-800', pending: 'bg-amber-100 text-amber-800', draft: 'bg-slate-200 text-slate-700',
  confirmed: 'bg-sky-100 text-sky-800', shipped: 'bg-indigo-100 text-indigo-800',
  delivered: 'bg-green-100 text-green-800', paid: 'bg-green-100 text-green-800', active: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800', failed: 'bg-red-100 text-red-800', deactivated: 'bg-red-100 text-red-800',
  refunded: 'bg-purple-100 text-purple-800', admin: 'bg-indigo-100 text-indigo-800', customer: 'bg-sky-100 text-sky-800',
};
export const StatusBadge = ({ status }) => (
  <span className={`badge ${STATUS_STYLES[String(status).toLowerCase()] || 'bg-slate-100 text-slate-700'}`}>{status}</span>
);

export const StockBadge = ({ stock }) => {
  if (stock === 0) return <span className="badge bg-red-100 text-red-700">Out of stock</span>;
  if (stock <= 5) return <span className="badge bg-amber-100 text-amber-800">Only {stock} left</span>;
  return <span className="badge bg-green-100 text-green-700">In stock</span>;
};

export const Stars = ({ value = 0, size = 14 }) => (
  <span className="inline-flex items-center text-amber-400" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => <Icon key={n} name="star" size={size} filled={n <= Math.round(value)} className={n <= Math.round(value) ? '' : 'text-slate-300'} />)}
  </span>
);

const hue = (s = '') => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
const initials = (s = '') => s.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';

// Shows the product image, or a deterministic gradient + initials tile if the URL is missing or broken.
export function ProductImage({ src, alt = '', className = '' }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    const h = hue(alt);
    return (
      <div className={`flex items-center justify-center text-white ${className}`} style={{ background: `linear-gradient(135deg, hsl(${h} 60% 45%), hsl(${(h + 50) % 360} 60% 25%))` }} role="img" aria-label={alt}>
        <span className="text-2xl font-bold tracking-wider opacity-90">{initials(alt)}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} className={`object-cover ${className}`} />;
}

export function Field({ label, name, error, as = 'input', children, className = '', ...props }) {
  const Tag = as;
  const id = props.id || `f-${name}`;
  return (
    <div className={className}>
      {label && <label htmlFor={id} className="label">{label}</label>}
      {children || <Tag id={id} name={name} className={`input ${error ? 'input-error' : ''}`} aria-invalid={!!error} {...props} />}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);
