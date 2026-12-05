import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useShop } from '../../context/ShopContext';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { orderService } from '../../services/orderService';
import { formatDate, inr } from '../../services/format';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loader, PageHeader, StatusBadge } from '../../components/ui';

export default function AccountDashboard() {
  useDocumentTitle('My account');
  const { user } = useAuth();
  const { cart, wishIds } = useShop();
  const orders = useFetch(() => orderService.mine(1));
  const active = orders.data?.orders.filter((o) => !['Delivered', 'Cancelled'].includes(o.orderStatus)).length ?? '-';
  const def = user.addresses?.find((a) => a.isDefault);

  const stats = [
    ['truck', 'Total orders', orders.data?.total ?? '-', '/orders'],
    ['box', 'In progress', active, '/orders'],
    ['cart', 'Items in cart', cart.count, '/cart'],
    ['heart', 'Wishlist', wishIds.length, '/wishlist'],
  ];

  return (
    <>
      <PageHeader title={`Hi, ${user.name.split(' ')[0]}`} subtitle="Here's what's happening with your account." />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(([icon, label, value, to]) => (
          <Link key={label} to={to} className="card flex items-center gap-3 p-4 hover:border-brand-300">
            <span className="rounded-lg bg-brand-50 p-2.5 text-brand-600"><Icon name={icon} size={20} /></span>
            <div><p className="text-xs text-slate-500">{label}</p><p className="text-xl font-bold text-slate-900">{value}</p></div>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_300px]">
        <section className="card p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold text-slate-900">Recent orders</h2><Link to="/orders" className="text-sm text-brand-700 hover:underline">View all</Link></div>
          {orders.error ? <ErrorState message={orders.error} onRetry={orders.reload} />
            : orders.loading ? <Loader />
            : orders.data.orders.length === 0 ? <EmptyState icon="truck" title="No orders yet" action={<Link to="/products" className="btn-primary">Start shopping</Link>} />
            : (
              <ul className="divide-y divide-slate-100">
                {orders.data.orders.slice(0, 5).map((o) => (
                  <li key={o._id}><Link to={`/orders/${o._id}`} className="flex items-center justify-between gap-3 py-3 text-sm hover:text-brand-700">
                    <span><b>{o.orderNumber}</b><br /><span className="text-xs text-slate-500">{formatDate(o.createdAt)} · {o.items.length} item(s)</span></span>
                    <span className="text-right"><StatusBadge status={o.orderStatus} /><br /><span className="font-semibold">{inr(o.totalPrice)}</span></span>
                  </Link></li>
                ))}
              </ul>
            )}
        </section>
        <section className="card h-max p-5 text-sm">
          <h2 className="font-semibold text-slate-900">Account details</h2>
          <p className="mt-3 text-slate-700">{user.name}</p>
          <p className="text-slate-500">{user.email}</p>
          {user.phone && <p className="text-slate-500">{user.phone}</p>}
          <h3 className="mt-4 font-semibold text-slate-900">Default address</h3>
          {def ? <p className="mt-1 text-slate-600">{def.line1}, {def.city}, {def.state} - {def.pincode}</p> : <p className="mt-1 text-slate-500">None saved yet.</p>}
          <div className="mt-4 flex flex-wrap gap-2"><Link to="/account/profile" className="btn-outline btn-sm">Edit profile</Link><Link to="/account/addresses" className="btn-outline btn-sm">Manage addresses</Link></div>
        </section>
      </div>
    </>
  );
}
