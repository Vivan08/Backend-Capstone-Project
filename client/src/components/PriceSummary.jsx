import { inr, FREE_SHIPPING_ABOVE } from '../services/format';

export default function PriceSummary({ totals, children }) {
  const row = (label, value, strong) => (
    <div className={`flex justify-between ${strong ? 'border-t border-slate-200 pt-3 text-base font-bold text-slate-900' : 'text-sm text-slate-600'}`}>
      <span>{label}</span><span>{value}</span>
    </div>
  );
  return (
    <div className="space-y-2">
      {row('Subtotal', inr(totals.itemsPrice))}
      {row('Shipping', totals.shippingPrice === 0 ? 'Free' : inr(totals.shippingPrice))}
      {row('GST (18%)', inr(totals.taxPrice))}
      {row('Total', inr(totals.totalPrice), true)}
      {totals.itemsPrice > 0 && totals.itemsPrice < FREE_SHIPPING_ABOVE && (
        <p className="text-xs text-slate-500">Add {inr(FREE_SHIPPING_ABOVE - totals.itemsPrice)} more for free shipping.</p>
      )}
      {children}
    </div>
  );
}
