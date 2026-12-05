import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { authService } from '../services/authService';
import { orderService } from '../services/orderService';
import { calcTotals, inr } from '../services/format';
import { EMPTY_ADDRESS, validateAddress } from '../services/validators';
import AddressForm from '../components/AddressForm';
import PriceSummary from '../components/PriceSummary';
import { Alert, Loader, PageHeader, ProductImage } from '../components/ui';

const METHODS = [['CARD', 'Card (test)', 'Simulated card payment'], ['UPI', 'UPI (test)', 'Simulated UPI payment'], ['COD', 'Cash on delivery', 'Pay when it arrives']];

export default function Checkout() {
  useDocumentTitle('Checkout');
  const { user, setUser } = useAuth();
  const { cart, cartLoaded, refresh } = useShop();
  const toast = useToast();
  const navigate = useNavigate();
  const saved = user.addresses || [];
  const [selected, setSelected] = useState(saved.find((a) => a.isDefault)?._id || saved[0]?._id || 'new');
  const [addr, setAddr] = useState({ ...EMPTY_ADDRESS, fullName: user.name, phone: user.phone || '' });
  const [saveAddr, setSaveAddr] = useState(true);
  const [errors, setErrors] = useState({});
  const [method, setMethod] = useState('CARD');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { refresh(); }, [refresh]);

  if (!cartLoaded) return <Loader />;
  if (cart.items.length === 0 && !busy) return <Navigate to="/cart" replace />;

  const placeOrder = async () => {
    setErr('');
    let addressId = selected !== 'new' ? selected : undefined;
    if (!addressId) {
      const e = validateAddress(addr);
      setErrors(e);
      if (Object.keys(e).length) return setErr('Please fix the highlighted address fields.');
    }
    setBusy(true);
    try {
      if (!addressId && saveAddr) {
        const d = await authService.addAddress(addr);
        setUser({ ...user, addresses: d.addresses });
        addressId = d.addresses[d.addresses.length - 1]._id;
      }
      const { order } = await orderService.create({ addressId, address: addressId ? undefined : addr, paymentMethod: method });
      await refresh();
      toast.success(`Order ${order.orderNumber} placed`);
      navigate(`/orders/${order._id}/pay`, { replace: true });
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };

  return (
    <div className="container-page py-8">
      <PageHeader title="Checkout" subtitle="Stock is validated and reserved when you place the order." />
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold text-slate-900">1. Delivery address</h2>
            <div className="space-y-3">
              {saved.map((a) => (
                <label key={a._id} className={`flex cursor-pointer gap-3 rounded-lg border p-4 ${selected === a._id ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="address" className="mt-1" checked={selected === a._id} onChange={() => setSelected(a._id)} />
                  <span className="text-sm">
                    <span className="font-semibold text-slate-900">{a.label}</span>{a.isDefault && <span className="ml-2 badge bg-green-100 text-green-700">Default</span>}<br />
                    {a.fullName} · {a.phone}<br />
                    <span className="text-slate-500">{a.line1}{a.line2 && `, ${a.line2}`}, {a.city}, {a.state} - {a.pincode}</span>
                  </span>
                </label>
              ))}
              <label className={`flex cursor-pointer items-center gap-3 rounded-lg border p-4 ${selected === 'new' ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
                <input type="radio" name="address" checked={selected === 'new'} onChange={() => setSelected('new')} />
                <span className="text-sm font-semibold text-slate-900">Use a new address</span>
              </label>
              {selected === 'new' && (
                <div className="rounded-lg border border-slate-200 p-4">
                  <AddressForm value={addr} onChange={setAddr} errors={errors} />
                  <label className="mt-4 flex items-center gap-2 text-sm text-slate-700"><input type="checkbox" checked={saveAddr} onChange={(e) => setSaveAddr(e.target.checked)} /> Save this address to my account</label>
                </div>
              )}
            </div>
          </section>

          <section className="card p-5">
            <h2 className="mb-4 font-semibold text-slate-900">2. Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {METHODS.map(([v, l, s]) => (
                <label key={v} className={`cursor-pointer rounded-lg border p-4 ${method === v ? 'border-brand-500 bg-brand-50/50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
                  <input type="radio" name="method" className="sr-only" checked={method === v} onChange={() => setMethod(v)} />
                  <span className="block text-sm font-semibold text-slate-900">{l}</span>
                  <span className="text-xs text-slate-500">{s}</span>
                </label>
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">You'll complete the clearly labelled test payment on the next step. No real card details are ever collected.</p>
          </section>
        </div>

        <aside className="card h-max space-y-4 p-5 lg:sticky lg:top-24">
          <h2 className="font-semibold text-slate-900">3. Review order</h2>
          <ul className="max-h-72 space-y-3 overflow-y-auto">
            {cart.items.map((i) => (
              <li key={i._id} className="flex gap-3 text-sm">
                <ProductImage src={i.product.images?.[0]} alt={i.product.name} className="h-12 w-12 shrink-0 rounded-md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{i.product.name}</p>
                  <p className="text-xs text-slate-500">{i.variant && `${i.variant} · `}Qty {i.quantity}</p>
                </div>
                <span className="font-semibold">{inr(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <PriceSummary totals={calcTotals(cart.subtotal)} />
          {err && <Alert>{err}</Alert>}
          <button className="btn-primary w-full py-3" onClick={placeOrder} disabled={busy}>{busy ? 'Placing order...' : 'Place order'}</button>
          <Link to="/cart" className="block text-center text-sm text-brand-700 hover:underline">Back to cart</Link>
        </aside>
      </div>
    </div>
  );
}
