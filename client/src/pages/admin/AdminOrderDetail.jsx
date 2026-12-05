import { Link, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { orderService } from '../../services/orderService';
import OrderView from '../../components/OrderView';
import { ErrorState, Loader } from '../../components/ui';
import { StatusActions } from './AdminOrders';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const { data: order, setData, error, loading, reload } = useFetch(() => orderService.get(id).then((d) => d.order), [id]);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order');
  if (loading && !order) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return (
    <>
      <Link to="/admin/orders" className="mb-4 inline-block text-sm text-brand-700 hover:underline">← Back to orders</Link>
      <OrderView order={order} customer actions={<StatusActions order={order} onUpdated={(o) => setData({ ...o, user: order.user })} />} />
    </>
  );
}
