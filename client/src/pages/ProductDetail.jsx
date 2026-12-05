import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { catalogService } from '../services/catalogService';
import { inr, discountPct, formatDate } from '../services/format';
import { useAuth } from '../context/AuthContext';
import { useShop } from '../context/ShopContext';
import { useToast } from '../context/ToastContext';
import { useConfirm } from '../context/ConfirmContext';
import Icon from '../components/Icon';
import { EmptyState, ErrorState, Loader, ProductImage, Stars, StockBadge } from '../components/ui';

function Reviews({ product, onChanged }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const reviews = useFetch(() => catalogService.listReviews(product._id).then((d) => d.reviews), [product._id]);
  const mine = reviews.data?.find((r) => r.user?._id === user?._id);
  const [form, setForm] = useState({ rating: 0, comment: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (mine) setForm({ rating: mine.rating, comment: mine.comment }); }, [mine]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.rating < 1) return setErr('Choose a rating from 1 to 5 stars');
    if (form.comment.length > 1000) return setErr('Comment must be under 1000 characters');
    setErr(''); setBusy(true);
    try {
      await catalogService.saveReview(product._id, form);
      toast.success(mine ? 'Review updated' : 'Thanks for your review!');
      reviews.reload(); onChanged();
    } catch (er) { setErr(er.message); } finally { setBusy(false); }
  };
  const remove = async (r) => {
    if (!(await confirm({ title: 'Delete review?', message: 'This review will be permanently removed.', confirmText: 'Delete' }))) return;
    try {
      await catalogService.deleteReview(r._id);
      toast.success('Review deleted');
      if (r === mine) setForm({ rating: 0, comment: '' });
      reviews.reload(); onChanged();
    } catch (er) { toast.error(er.message); }
  };

  return (
    <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_380px]">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Ratings & reviews</h2>
        <div className="mt-2 flex items-center gap-2 text-sm text-slate-600"><Stars value={product.ratingAvg} size={18} /> {product.ratingAvg || 0} out of 5 · {product.numReviews} review{product.numReviews === 1 ? '' : 's'}</div>
        <div className="mt-6 space-y-4">
          {reviews.error ? <ErrorState message={reviews.error} onRetry={reviews.reload} />
            : reviews.loading ? <Loader />
            : reviews.data.length === 0 ? <EmptyState icon="star" title="No reviews yet" text="Be the first to share your experience." />
            : reviews.data.map((r) => (
              <article key={r._id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-slate-900">{r.user?.name || 'Customer'}{r === mine && <span className="ml-2 badge bg-brand-50 text-brand-700">You</span>}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500"><Stars value={r.rating} /> {formatDate(r.createdAt)}</div>
                  </div>
                  {(r === mine || isAdmin) && <button className="btn-ghost btn-sm text-red-600" onClick={() => remove(r)} aria-label="Delete review"><Icon name="trash" size={14} /></button>}
                </div>
                {r.comment && <p className="mt-2 text-sm text-slate-700">{r.comment}</p>}
              </article>
            ))}
        </div>
      </div>
      <div>
        {user && !isAdmin ? (
          <form onSubmit={submit} className="card space-y-4 p-5 lg:sticky lg:top-24" noValidate>
            <h3 className="font-semibold text-slate-900">{mine ? 'Edit your review' : 'Write a review'}</h3>
            {err && <p className="field-error">{err}</p>}
            <div className="flex gap-1" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => setForm({ ...form, rating: n })} className={n <= form.rating ? 'text-amber-400' : 'text-slate-300 hover:text-amber-300'} role="radio" aria-checked={form.rating === n} aria-label={`${n} star${n > 1 ? 's' : ''}`}>
                  <Icon name="star" size={28} filled />
                </button>
              ))}
            </div>
            <textarea className="input" rows="4" maxLength={1000} placeholder="What did you like or dislike?" value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} aria-label="Review comment" />
            <button className="btn-primary w-full" disabled={busy}>{busy ? 'Saving...' : mine ? 'Update review' : 'Submit review'}</button>
          </form>
        ) : !user && (
          <div className="card p-5 text-sm text-slate-600"><Link to="/login" state={{ from: `/products/${product.slug}` }} className="font-semibold text-brand-700 hover:underline">Log in</Link> to write a review.</div>
        )}
      </div>
    </section>
  );
}

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { addToCart, toggleWish, wishIds } = useShop();
  const { data: p, error, loading, reload } = useFetch(() => catalogService.getProduct(slug).then((d) => d.product), [slug]);
  const [img, setImg] = useState(0);
  const [opts, setOpts] = useState({});
  const [qty, setQty] = useState(1);
  const [optErr, setOptErr] = useState('');
  const [adding, setAdding] = useState(false);
  useDocumentTitle(p?.name);

  useEffect(() => { setImg(0); setQty(1); setOpts({}); setOptErr(''); }, [slug]);

  if (loading && !p) return <Loader />;
  if (error) return <div className="container-page py-10"><ErrorState message={error} onRetry={reload} /></div>;

  const maxQty = Math.min(10, p.stock);
  const off = discountPct(p.price, p.mrp);
  const wished = wishIds.includes(p._id);
  const images = p.images?.length ? p.images : [''];
  const guard = () => { if (!user) { navigate('/login', { state: { from: `/products/${p.slug}` } }); return false; } return true; };

  const onAdd = async () => {
    if (!guard()) return;
    const missing = (p.variants || []).filter((v) => !opts[v.name]);
    if (missing.length) return setOptErr(`Please choose: ${missing.map((v) => v.name).join(', ')}`);
    setOptErr(''); setAdding(true);
    const variant = (p.variants || []).map((v) => `${v.name}: ${opts[v.name]}`).join(', ');
    await addToCart(p._id, qty, variant);
    setAdding(false);
  };

  return (
    <div className="container-page py-8">
      <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-700">Home</Link> / <Link to="/products" className="hover:text-brand-700">Products</Link>
        {p.category && <> / <Link to={`/category/${p.category.slug}`} className="hover:text-brand-700">{p.category.name}</Link></>} / <span className="text-slate-700">{p.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="card aspect-square overflow-hidden">
            <ProductImage src={images[img]} alt={p.name} className="h-full w-full" />
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto" role="tablist" aria-label="Product images">
              {images.map((src, i) => (
                <button key={i} onClick={() => setImg(i)} className={`h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${i === img ? 'border-brand-600' : 'border-transparent opacity-70 hover:opacity-100'}`} aria-label={`Image ${i + 1}`} aria-selected={i === img} role="tab">
                  <ProductImage src={src} alt={`${p.name} ${i + 1}`} className="h-full w-full" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-700">{p.brand}</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">{p.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm text-slate-500"><Stars value={p.ratingAvg} /> {p.ratingAvg || 0} ({p.numReviews} reviews)</div>
          {p.status === 'draft' && <p className="mt-2 badge bg-slate-200 text-slate-700">Draft (only admins can see this)</p>}

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">{inr(p.price)}</span>
            {off > 0 && <><s className="text-lg text-slate-400">{inr(p.mrp)}</s><span className="badge bg-red-100 text-red-700">{off}% off</span></>}
          </div>
          <p className="text-xs text-slate-500">Inclusive of price; 18% GST added at checkout.</p>
          <div className="mt-3"><StockBadge stock={p.stock} /></div>

          {p.variants?.map((v) => (
            <fieldset key={v.name} className="mt-5">
              <legend className="label">{v.name}</legend>
              <div className="flex flex-wrap gap-2">
                {v.options.map((o) => (
                  <button key={o} type="button" onClick={() => { setOpts({ ...opts, [v.name]: o }); setOptErr(''); }}
                    className={`rounded-lg border px-3 py-1.5 text-sm ${opts[v.name] === o ? 'border-brand-600 bg-brand-50 font-semibold text-brand-700' : 'border-slate-300 text-slate-700 hover:border-slate-400'}`} aria-pressed={opts[v.name] === o}>
                    {o}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {optErr && <p className="field-error">{optErr}</p>}

          {!isAdmin && p.stock > 0 && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300">
                <button className="px-3 py-2 disabled:opacity-40" onClick={() => setQty(qty - 1)} disabled={qty <= 1} aria-label="Decrease quantity"><Icon name="minus" size={16} /></button>
                <span className="w-10 text-center font-semibold" aria-live="polite">{qty}</span>
                <button className="px-3 py-2 disabled:opacity-40" onClick={() => setQty(qty + 1)} disabled={qty >= maxQty} aria-label="Increase quantity"><Icon name="plus" size={16} /></button>
              </div>
              <button className="btn-primary flex-1 py-3" onClick={onAdd} disabled={adding}><Icon name="cart" size={18} /> {adding ? 'Adding...' : 'Add to cart'}</button>
              <button className={`btn-outline py-3 ${wished ? 'text-red-600' : ''}`} onClick={() => guard() && toggleWish(p._id)} aria-label="Toggle wishlist" aria-pressed={wished}><Icon name="heart" size={18} filled={wished} /></button>
            </div>
          )}
          {isAdmin && <Link to={`/admin/products/${p._id}/edit`} className="btn-outline mt-6"><Icon name="edit" size={16} /> Edit in admin</Link>}

          <div className="mt-8">
            <h2 className="font-semibold text-slate-900">Description</h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">{p.description}</p>
          </div>
          {p.specs?.length > 0 && (
            <div className="mt-6">
              <h2 className="font-semibold text-slate-900">Specifications</h2>
              <dl className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
                {p.specs.map((s) => (
                  <div key={s.key} className="grid grid-cols-2 gap-4 px-4 py-2"><dt className="text-slate-500">{s.key}</dt><dd className="font-medium text-slate-800">{s.value}</dd></div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <Reviews product={p} onChanged={reload} />
    </div>
  );
}
