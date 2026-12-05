import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { orderService } from '../services/orderService';
import { inr } from '../services/format';
import { useToast } from '../context/ToastContext';
import Icon from '../components/Icon';
import { Alert, ErrorState, Loader } from '../components/ui';

// MOCK payment gateway. Nothing typed here is sent anywhere except the chosen method + a demo failure flag.
export default function Payment() {
  useDocumentTitle('Test payment');
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: order, setData, error, loading, reload } = useFetch(() => orderService.get(id).then((d) => d.order), [id]);
  const [method, setMethod] = useState(null);
  const [fail, setFail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  if (loading && !order) return <Loader />;
  if (error) return <div className="container-page py-10"><ErrorState message={error} onRetry={reload} /></div>;
  if (order.paymentStatus === 'Paid' || order.orderStatus === 'Cancelled') return <Navigate to={`/orders/${id}`} replace />;

  const m = method || order.paymentMethod;
  const pay = async () => {
    setBusy(true); setResult(null);
    try {
      const d = await orderService.pay(id, { method: m, simulateFailure: fail && m !== 'COD' });
      setData(d.order);
      if (d.order.paymentStatus === 'Failed') {
        setResult({ ok: false, message: d.message });
      } else {
        toast.success(m === 'COD' ? 'Order confirmed. Pay on delivery.' : 'Test payment successful');
        navigate(`/orders/${id}/confirmation`, { replace: true });
      }
    } catch (e) { setResult({ ok: false, message: e.message }); } finally { setBusy(false); }
  };

  return (
    <div className="container-page max-w-xl py-10">
      <div className="card overflow-hidden">
        <div className="flex items-center gap-2 bg-amber-100 px-5 py-2 text-xs font-semibold uppercase tracking-wide text-amber-800">
          <Icon name="alert" size={14} /> Test payment gateway: no real money is charged
        </div>
        <div className="p-6">
          <p className="text-sm text-slate-500">Order {order.orderNumber}</p>
          <p className="mt-1 text-3xl font-extrabold text-slate-900">{inr(order.totalPrice)}</p>

          {result && !result.ok && (
            <div className="mt-5"><Alert>
              <p className="font-semibold">Payment failed</p>
              <p>{result.message} Your order is saved and stock is reserved; choose a method and try again.</p>
            </Alert></div>
          )}

          <fieldset className="mt-6">
            <legend className="label">Payment method</legend>
            <div className="grid grid-cols-3 gap-2">
              {[['CARD', 'Card'], ['UPI', 'UPI'], ['COD', 'Cash on delivery']].map(([v, l]) => (
                <button key={v} type="button" onClick={() => setMethod(v)} aria-pressed={m === v} className={`rounded-lg border px-3 py-2 text-sm font-medium ${m === v ? 'border-brand-600 bg-brand-50 text-brand-700' : 'border-slate-300 text-slate-700 hover:border-slate-400'}`}>{l}</button>
              ))}
            </div>
          </fieldset>

          {m === 'CARD' && (
            <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">
              <Icon name="card" size={16} className="mr-1 inline" /> Demo mode: card details are <b>not</b> collected. Pressing pay simulates an approved transaction.
            </div>
          )}
          {m === 'UPI' && <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">Demo mode: simulates approval from a test UPI ID (demo@testupi).</div>}
          {m === 'COD' && <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-600">Pay in cash when the order is delivered. It will be marked paid on delivery.</div>}

          {m !== 'COD' && (
            <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Simulate a failed payment (demo)
            </label>
          )}

          <button className="btn-primary mt-6 w-full py-3" onClick={pay} disabled={busy}>
            <Icon name="lock" size={16} /> {busy ? 'Processing...' : m === 'COD' ? 'Confirm order' : result ? `Retry payment of ${inr(order.totalPrice)}` : `Pay ${inr(order.totalPrice)}`}
          </button>
          <Link to={`/orders/${id}`} className="mt-3 block text-center text-sm text-slate-500 hover:underline">Pay later and view order</Link>
        </div>
      </div>
    </div>
  );
}
