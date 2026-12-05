import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { adminService } from '../../services/orderService';
import { formatDate, inr, NEXT_STATUS, ORDER_STATUSES } from '../../services/format';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loader, PageHeader, Pagination, StatusBadge } from '../../components/ui';

export function StatusActions({ order, onUpdated }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);
  const next = NEXT_STATUS[order.orderStatus];
  if (next.length === 0) return <span className="text-xs text-slate-400">No further actions</span>;

  const update = async (status) => {
    const isCancel = status === 'Cancelled';
    const ok = await confirm({
      title: isCancel ? `Cancel order ${order.orderNumber}?` : `Mark ${order.orderNumber} as ${status}?`,
      message: isCancel ? 'Stock will be restored and paid orders marked for refund.' : 'The customer will see this update on their tracking page.',
      confirmText: isCancel ? 'Cancel order' : `Mark ${status}`, danger: isCancel,
    });
    if (!ok) return;
    setBusy(true);
    try { const d = await adminService.updateOrderStatus(order._id, status); toast.success(`${order.orderNumber} marked ${status}`); onUpdated(d.order); } catch (e) { toast.error(e.message); } finally { setBusy(false); }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {next.map((s) => <button key={s} disabled={busy} onClick={() => update(s)} className={s === 'Cancelled' ? 'btn-outline btn-sm text-red-600' : 'btn-primary btn-sm'}>{s}</button>)}
    </div>
  );
}

export default function AdminOrders() {
  useDocumentTitle('Manage orders');
  const [sp, setSp] = useSearchParams();
  const status = sp.get('status') || '';
  const page = Number(sp.get('page')) || 1;
  const [q, setQ] = useState(sp.get('q') || '');
  const { data, setData, error, loading, reload } = useFetch(() => adminService.orders({ status, page, q: sp.get('q') }), [status, page, sp.get('q')]);

  const set = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); if (k !== 'page') n.delete('page'); setSp(n); };
  const onUpdated = (o) => setData({ ...data, orders: data.orders.map((x) => (x._id === o._id ? { ...x, ...o, user: x.user } : x)) });

  return (
    <>
      <PageHeader title="Orders" subtitle={data ? `${data.total} order${data.total === 1 ? '' : 's'}` : ''} />
      <div className="mb-4 flex flex-wrap gap-3">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); set('q', q.trim()); }}>
          <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by order number (e.g. TC-...)" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
        </form>
        <select className="input w-auto" value={status} onChange={(e) => set('status', e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading && !data ? <Loader />
        : data.orders.length === 0 ? <EmptyState icon="truck" title="No orders found" />
        : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Update status</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.orders.map((o) => (
                  <tr key={o._id}>
                    <td><Link to={`/admin/orders/${o._id}`} className="font-medium text-brand-700 hover:underline">{o.orderNumber}</Link><p className="text-xs text-slate-500">{formatDate(o.createdAt)}</p></td>
                    <td><p className="text-slate-900">{o.user?.name}</p><p className="text-xs text-slate-500">{o.user?.email}</p></td>
                    <td className="font-semibold">{inr(o.totalPrice)}</td>
                    <td><StatusBadge status={o.paymentStatus} /><p className="mt-1 text-xs text-slate-500">{o.paymentMethod}</p></td>
                    <td><StatusBadge status={o.orderStatus} /></td>
                    <td><StatusActions order={o} onUpdated={onUpdated} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={(p) => set('page', String(p))} />}
    </>
  );
}
