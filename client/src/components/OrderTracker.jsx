import { ORDER_STEPS, formatDate } from '../services/format';
import Icon from './Icon';

// Visual status tracker: Placed -> Confirmed -> Shipped -> Delivered (or Cancelled).
export default function OrderTracker({ order }) {
  const cancelled = order.orderStatus === 'Cancelled';
  const current = ORDER_STEPS.indexOf(order.orderStatus);
  const when = (s) => order.statusHistory?.find((h) => h.status === s)?.at;

  if (cancelled) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <Icon name="close" size={20} />
        <span>This order was cancelled{when('Cancelled') && ` on ${formatDate(when('Cancelled'), true)}`}.{order.paymentStatus === 'Refunded' && ' Your payment has been marked for refund.'}</span>
      </div>
    );
  }
  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {ORDER_STEPS.map((s, i) => {
        const done = i <= current;
        return (
          <li key={s} className="flex flex-col items-center text-center">
            <div className="flex w-full items-center">
              <div className={`h-1 flex-1 ${i === 0 ? 'invisible' : done ? 'bg-brand-600' : 'bg-slate-200'}`} />
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 ${done ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-slate-400'}`}>
                {done ? <Icon name="check" size={16} /> : i + 1}
              </span>
              <div className={`h-1 flex-1 ${i === ORDER_STEPS.length - 1 ? 'invisible' : i < current ? 'bg-brand-600' : 'bg-slate-200'}`} />
            </div>
            <span className={`mt-2 text-xs font-semibold sm:text-sm ${done ? 'text-slate-900' : 'text-slate-400'}`}>{s}</span>
            {when(s) && <span className="hidden text-[11px] text-slate-500 sm:block">{formatDate(when(s), true)}</span>}
          </li>
        );
      })}
    </ol>
  );
}
