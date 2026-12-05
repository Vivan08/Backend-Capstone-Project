import { formatDate, inr } from '../services/format';
import OrderTracker from './OrderTracker';
import PriceSummary from './PriceSummary';
import { ProductImage, StatusBadge } from './ui';

// Read-only order detail used by both the customer and admin order pages.
export default function OrderView({ order: o, actions, customer }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="page-title">Order {o.orderNumber}</h1>
          <p className="mt-1 text-sm text-slate-500">Placed on {formatDate(o.createdAt, true)}</p>
        </div>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>

      <section className="card p-5">
        <h2 className="mb-5 font-semibold text-slate-900">Order status</h2>
        <OrderTracker order={o} />
      </section>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Items</h2>
          <ul className="divide-y divide-slate-100">
            {o.items.map((i, k) => (
              <li key={k} className="flex gap-4 py-3">
                <ProductImage src={i.image} alt={i.name} className="h-16 w-16 shrink-0 rounded-lg" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium text-slate-900">{i.name}</p>
                  {i.variant && <p className="text-xs text-slate-500">{i.variant}</p>}
                  <p className="text-slate-500">{inr(i.price)} × {i.quantity}</p>
                </div>
                <p className="font-semibold">{inr(i.price * i.quantity)}</p>
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-6">
          <section className="card p-5"><h2 className="mb-3 font-semibold text-slate-900">Summary</h2><PriceSummary totals={o} /></section>
          <section className="card space-y-2 p-5 text-sm">
            <h2 className="font-semibold text-slate-900">Payment</h2>
            <div className="flex justify-between"><span className="text-slate-500">Method</span><span>{o.paymentMethod}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">Status</span><StatusBadge status={o.paymentStatus} /></div>
            {o.paymentRef && <div className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-mono text-xs">{o.paymentRef}</span></div>}
          </section>
          <section className="card p-5 text-sm">
            <h2 className="mb-2 font-semibold text-slate-900">Delivery address</h2>
            <p className="text-slate-700">{o.address.fullName} · {o.address.phone}</p>
            <p className="text-slate-500">{o.address.line1}{o.address.line2 && `, ${o.address.line2}`}<br />{o.address.city}, {o.address.state} - {o.address.pincode}</p>
            {customer && o.user && <><h2 className="mb-1 mt-4 font-semibold text-slate-900">Customer</h2><p className="text-slate-700">{o.user.name}</p><p className="text-slate-500">{o.user.email}</p></>}
          </section>
        </div>
      </div>
    </div>
  );
}
