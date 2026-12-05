import { Link, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { orderService } from '../services/orderService';
import { inr } from '../services/format';
import Icon from '../components/Icon';
import { ErrorState, Loader, StatusBadge } from '../components/ui';

// Payment result + order confirmation page.
export default function OrderConfirmation() {
  useDocumentTitle('Order confirmed');
  const { id } = useParams();
  const { data: o, error, loading, reload } = useFetch(() => orderService.get(id).then((d) => d.order), [id]);
  if (loading) return <Loader />;
  if (error) return <div className="container-page py-10"><ErrorState message={error} onRetry={reload} /></div>;
  const paid = o.paymentStatus === 'Paid';

  return (
    <div className="container-page max-w-2xl py-12 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-green-600"><Icon name="check" size={32} /></span>
      <h1 className="mt-5 text-3xl font-bold text-slate-900">{paid ? 'Payment successful!' : 'Order confirmed!'}</h1>
      <p className="mt-2 text-slate-600">{paid ? 'Your test payment was approved and your order has been placed.' : 'Your order has been placed. Pay in cash when it is delivered.'}</p>

      <div className="card mt-8 divide-y divide-slate-100 text-left text-sm">
        {[
          ['Order number', <b key="n">{o.orderNumber}</b>],
          ['Amount', inr(o.totalPrice)],
          ['Payment', <span key="p" className="flex items-center gap-2"><StatusBadge status={o.paymentStatus} /> {o.paymentMethod}</span>],
          ['Payment reference', o.paymentRef || '-'],
          ['Order status', <StatusBadge key="s" status={o.orderStatus} />],
          ['Deliver to', `${o.address.fullName}, ${o.address.city}, ${o.address.state} - ${o.address.pincode}`],
        ].map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-3"><span className="text-slate-500">{k}</span><span className="text-right">{v}</span></div>)}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={`/orders/${o._id}`} className="btn-primary">Track order</Link>
        <Link to="/products" className="btn-outline">Continue shopping</Link>
      </div>
    </div>
  );
}
