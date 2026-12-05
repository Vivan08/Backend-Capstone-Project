import { Link, useParams } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import { orderService } from '../../services/orderService';
import OrderView from '../../components/OrderView';
import { ErrorState, Loader } from '../../components/ui';

export default function OrderDetail() {
  const { id } = useParams();
  const toast = useToast();
  const confirm = useConfirm();
  const { data: order, setData, error, loading, reload } = useFetch(() => orderService.get(id).then((d) => d.order), [id]);
  useDocumentTitle(order ? `Order ${order.orderNumber}` : 'Order');

  if (loading && !order) return <Loader />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const canCancel = ['Placed', 'Confirmed'].includes(order.orderStatus);
  const needsPayment = order.orderStatus !== 'Cancelled' && ['Pending', 'Failed'].includes(order.paymentStatus) && order.paymentMethod !== 'COD';

  const cancel = async () => {
    if (!(await confirm({ title: 'Cancel this order?', message: 'Reserved stock will be released. Paid orders are marked for refund.', confirmText: 'Cancel order' }))) return;
    try { setData((await orderService.cancel(id)).order); toast.success('Order cancelled'); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <Link to="/orders" className="mb-4 inline-block text-sm text-brand-700 hover:underline">← Back to my orders</Link>
      <OrderView order={order} actions={
        <>
          {needsPayment && <Link to={`/orders/${id}/pay`} className="btn-primary">{order.paymentStatus === 'Failed' ? 'Retry payment' : 'Complete payment'}</Link>}
          {canCancel && <button className="btn-outline text-red-600" onClick={cancel}>Cancel order</button>}
        </>
      } />
    </>
  );
}
