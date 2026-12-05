import { Link, useNavigate } from 'react-router-dom';
import { useShop } from '../context/ShopContext';
import { useConfirm } from '../context/ConfirmContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { calcTotals, inr } from '../services/format';
import PriceSummary from '../components/PriceSummary';
import Icon from '../components/Icon';
import { EmptyState, Loader, PageHeader, ProductImage } from '../components/ui';

export default function Cart() {
  useDocumentTitle('Cart');
  const { cart, cartLoading, updateQty, removeItem, clearCart } = useShop();
  const confirm = useConfirm();
  const navigate = useNavigate();
  const hasStockIssue = cart.items.some((i) => i.outOfStock);

  const onRemove = async (i) => {
    if (await confirm({ title: 'Remove item?', message: `Remove "${i.product.name}" from your cart?`, confirmText: 'Remove' })) removeItem(i._id);
  };
  const onClear = async () => {
    if (await confirm({ title: 'Clear cart?', message: 'All items will be removed from your cart.', confirmText: 'Clear cart' })) clearCart();
  };

  if (cartLoading && cart.items.length === 0) return <Loader />;

  return (
    <div className="container-page py-8">
      <PageHeader title="Shopping cart" subtitle={`${cart.count} item${cart.count === 1 ? '' : 's'}`} action={cart.items.length > 0 && <button className="btn-ghost text-red-600" onClick={onClear}><Icon name="trash" size={16} /> Clear cart</button>} />
      {cart.items.length === 0 ? (
        <EmptyState icon="cart" title="Your cart is empty" text="Browse the catalogue and add a few parts to get started." action={<Link to="/products" className="btn-primary">Start shopping</Link>} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <ul className="card divide-y divide-slate-100">
            {cart.items.map((i) => {
              const max = Math.min(10, i.product.stock);
              return (
                <li key={i._id} className="flex gap-4 p-4">
                  <Link to={`/products/${i.product.slug}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                    <ProductImage src={i.product.images?.[0]} alt={i.product.name} className="h-full w-full" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <Link to={`/products/${i.product.slug}`} className="font-semibold text-slate-900 hover:text-brand-700">{i.product.name}</Link>
                        {i.variant && <p className="text-xs text-slate-500">{i.variant}</p>}
                        <p className="text-sm text-slate-600">{inr(i.product.price)} each</p>
                      </div>
                      <p className="font-bold text-slate-900">{inr(i.lineTotal)}</p>
                    </div>
                    {i.outOfStock && <p className="mt-1 text-xs font-medium text-red-600">Only {i.product.stock} left in stock. Reduce the quantity to continue.</p>}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-lg border border-slate-300">
                        <button className="px-2.5 py-1.5 disabled:opacity-40" disabled={i.quantity <= 1} onClick={() => updateQty(i._id, i.quantity - 1)} aria-label="Decrease quantity"><Icon name="minus" size={14} /></button>
                        <span className="w-8 text-center text-sm font-semibold">{i.quantity}</span>
                        <button className="px-2.5 py-1.5 disabled:opacity-40" disabled={i.quantity >= max} onClick={() => updateQty(i._id, i.quantity + 1)} aria-label="Increase quantity"><Icon name="plus" size={14} /></button>
                      </div>
                      <button className="btn-ghost btn-sm text-red-600" onClick={() => onRemove(i)}><Icon name="trash" size={14} /> Remove</button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <aside className="card h-max space-y-4 p-5 lg:sticky lg:top-24">
            <h2 className="font-semibold text-slate-900">Order summary</h2>
            <PriceSummary totals={calcTotals(cart.subtotal)} />
            <button className="btn-primary w-full py-3" disabled={hasStockIssue} onClick={() => navigate('/checkout')}>Proceed to checkout</button>
            <Link to="/products" className="block text-center text-sm text-brand-700 hover:underline">Continue shopping</Link>
          </aside>
        </div>
      )}
    </div>
  );
}
