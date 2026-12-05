import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { adminService } from '../../services/orderService';
import { inr, ORDER_STATUSES } from '../../services/format';
import Icon from '../../components/Icon';
import { ErrorState, Loader, PageHeader, StatusBadge } from '../../components/ui';

export default function AdminDashboard() {
  useDocumentTitle('Admin dashboard');
  const { data: s, error, loading, reload } = useFetch(() => adminService.stats().then((d) => d.stats));
  if (loading) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const max = Math.max(...s.last7.map((d) => d.sales), 1);
  const totalOrders = Object.values(s.byStatus).reduce((a, b) => a + b, 0) || 1;
  const cards = [['rupee', 'Revenue (paid)', inr(s.revenue)], ['truck', 'Orders', s.orders], ['users', 'Customers', s.customers], ['box', 'Products', s.products]];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Store performance at a glance." action={<Link to="/admin/products/new" className="btn-primary"><Icon name="plus" size={16} /> Add product</Link>} />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {cards.map(([icon, label, value]) => (
          <div key={label} className="card flex items-center gap-3 p-4">
            <span className="rounded-lg bg-brand-50 p-2.5 text-brand-600"><Icon name={icon} size={20} /></span>
            <div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-bold text-slate-900">{value}</p></div>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <section className="card p-5">
          <h2 className="font-semibold text-slate-900">Sales, last 7 days</h2>
          <div className="mt-6 flex h-48 items-end gap-3">
            {s.last7.map((d) => (
              <div key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.orders} orders · ${inr(d.sales)}`}>
                <span className="text-[10px] text-slate-500">{d.sales ? inr(d.sales) : ''}</span>
                <div className="w-full rounded-t-md bg-brand-500" style={{ height: `${Math.max((d.sales / max) * 100, 2)}%` }} />
                <span className="text-xs text-slate-500">{new Date(d.date).toLocaleDateString('en-IN', { weekday: 'short' })}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-5">
          <h2 className="font-semibold text-slate-900">Orders by status</h2>
          <div className="mt-4 space-y-3">
            {ORDER_STATUSES.map((k) => (
              <Link key={k} to={`/admin/orders?status=${k}`} className="block">
                <div className="flex justify-between text-sm"><StatusBadge status={k} /><b>{s.byStatus[k] || 0}</b></div>
                <div className="mt-1 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-500" style={{ width: `${((s.byStatus[k] || 0) / totalOrders) * 100}%` }} /></div>
              </Link>
            ))}
          </div>
        </section>
        <section className="card p-5">
          <div className="mb-3 flex justify-between"><h2 className="font-semibold text-slate-900">Recent orders</h2><Link to="/admin/orders" className="text-sm text-brand-700 hover:underline">All orders</Link></div>
          {s.recentOrders.length === 0 ? <p className="text-sm text-slate-500">No orders yet.</p> : (
            <ul className="divide-y divide-slate-100 text-sm">
              {s.recentOrders.map((o) => (
                <li key={o._id}><Link to={`/admin/orders/${o._id}`} className="flex items-center justify-between py-2.5 hover:text-brand-700">
                  <span><b>{o.orderNumber}</b> <span className="text-slate-500">· {o.user?.name}</span></span>
                  <span className="flex items-center gap-2"><StatusBadge status={o.orderStatus} /><b>{inr(o.totalPrice)}</b></span>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-5">
          <h2 className="mb-3 font-semibold text-slate-900">Low stock (5 or fewer)</h2>
          {s.lowStock.length === 0 ? <p className="text-sm text-slate-500">All products are well stocked.</p> : (
            <ul className="divide-y divide-slate-100 text-sm">
              {s.lowStock.map((p) => (
                <li key={p._id}><Link to={`/admin/products/${p._id}/edit`} className="flex justify-between py-2.5 hover:text-brand-700">
                  <span className="truncate pr-3">{p.name}</span><b className={p.stock === 0 ? 'text-red-600' : 'text-amber-600'}>{p.stock} left</b>
                </Link></li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
