import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { inr, discountPct } from '../services/format';
import { ProductImage, Stars, StockBadge } from './ui';
import Icon from './Icon';

export default function ProductCard({ product: p }) {
  const { user, isAdmin } = useAuth();
  const { addToCart, toggleWish, wishIds } = useShop();
  const navigate = useNavigate();
  const wished = wishIds.includes(p._id);
  const hasVariants = p.variants?.length > 0;
  const off = discountPct(p.price, p.mrp);
  const href = `/products/${p.slug}`;

  const needLogin = () => navigate('/login', { state: { from: href } });
  const onAdd = () => {
    if (!user) return needLogin();
    if (hasVariants) return navigate(href);
    addToCart(p._id, 1);
  };

  return (
    <article className="card group relative flex flex-col overflow-hidden transition hover:shadow-md">
      {!isAdmin && (
        <button
          onClick={() => (user ? toggleWish(p._id) : needLogin())}
          className={`absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow ${wished ? 'text-red-500' : 'text-slate-500 hover:text-red-500'}`}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished}
        >
          <Icon name="heart" size={16} filled={wished} />
        </button>
      )}
      <Link to={href} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        <ProductImage src={p.images?.[0]} alt={p.name} className="h-full w-full transition group-hover:scale-105" />
        {off > 0 && <span className="absolute left-3 top-3 rounded-md bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{off}%</span>}
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-500">{p.brand}</span>
        <Link to={href} className="line-clamp-2 font-semibold text-slate-900 hover:text-brand-700">{p.name}</Link>
        <div className="flex items-center gap-1.5 text-xs text-slate-500"><Stars value={p.ratingAvg} /> ({p.numReviews})</div>
        <div className="mt-auto flex items-baseline gap-2 pt-2">
          <span className="text-lg font-bold text-slate-900">{inr(p.price)}</span>
          {off > 0 && <s className="text-xs text-slate-400">{inr(p.mrp)}</s>}
        </div>
        <StockBadge stock={p.stock} />
        {!isAdmin && (
          <button className="btn-primary mt-2 w-full" disabled={p.stock === 0} onClick={onAdd}>
            <Icon name="cart" size={16} /> {p.stock === 0 ? 'Out of stock' : hasVariants ? 'Choose options' : 'Add to cart'}
          </button>
        )}
      </div>
    </article>
  );
}
