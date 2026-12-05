import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { orderService } from '../../services/orderService';
import { formatDate, inr } from '../../services/format';
import { EmptyState, ErrorState, Loader, PageHeader, Pagination, ProductImage, StatusBadge } from '../../components/ui';

export default function MyOrders() {
  useDocumentTitle('My orders');
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useFetch(() => orderService.mine(page), [page]);

  return (
    <>
      <PageHeader title="My orders" subtitle={data ? `${data.total} order${data.total === 1 ? '' : 's'}` : ''} />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading && !data ? <Loader />
        : data.orders.length === 0 ? <EmptyState icon="truck" title="No orders yet" text="When you place an order it will show up here." action={<Link to="/products" className="btn-primary">Browse products</Link>} />
        : (
          <div className="space-y-4">
            {data.orders.map((o) => (
              <Link key={o._id} to={`/orders/${o._id}`} className="card block p-5 transition hover:border-brand-300 hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><p className="font-semibold text-slate-900">{o.orderNumber}</p><p className="text-xs text-slate-500">Placed {formatDate(o.createdAt, true)}</p></div>
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={o.orderStatus} /><span className="text-xs text-slate-500">Payment:</span><StatusBadge status={o.paymentStatus} /></div>
                </div>
                <div className="mt-4 flex items-center justify-between gap-4">
                  <div className="flex -space-x-2">
                    {o.items.slice(0, 4).map((i, k) => <ProductImage key={k} src={i.image} alt={i.name} className="h-12 w-12 rounded-lg border-2 border-white" />)}
                    {o.items.length > 4 && <span className="flex h-12 w-12 items-center justify-center rounded-lg border-2 border-white bg-slate-100 text-xs font-semibold">+{o.items.length - 4}</span>}
                  </div>
                  <p className="text-lg font-bold text-slate-900">{inr(o.totalPrice)}</p>
                </div>
              </Link>
            ))}
            <Pagination page={data.page} pages={data.pages} onChange={setPage} />
          </div>
        )}
    </>
  );
}
