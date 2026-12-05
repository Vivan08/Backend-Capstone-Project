import { Link } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { catalogService } from '../services/catalogService';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { ErrorState, Loader } from '../components/ui';

const PERKS = [
  ['truck', 'Free shipping', 'On orders above ₹5,000'],
  ['shield', 'Genuine parts', 'Brand warranty on every item'],
  ['refresh', 'Easy cancellation', 'Cancel before shipping'],
  ['lock', 'Secure checkout', 'Simulated test payments'],
];

export default function Home() {
  useDocumentTitle();
  const featured = useFetch(() => catalogService.listProducts({ featured: 'true', limit: 8 }).then((d) => d.products));
  const cats = useFetch(() => catalogService.listCategories().then((d) => d.categories));

  return (
    <>
      <section className="bg-gradient-to-br from-slate-900 via-brand-900 to-brand-700 text-white">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
          <div>
            <span className="badge bg-white/10 text-brand-100">New season builds</span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight sm:text-5xl">Build the PC you actually want.</h1>
            <p className="mt-4 max-w-lg text-lg text-brand-100">Graphics cards, processors, keyboards and everything in between. Real stock, honest prices, tracked delivery.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/products" className="btn bg-white text-brand-800 hover:bg-brand-50">Shop all products <Icon name="arrowRight" size={16} /></Link>
              <Link to="/products?sort=rating" className="btn border border-white/30 text-white hover:bg-white/10">Top rated</Link>
            </div>
          </div>
          <div className="hidden grid-cols-2 gap-4 md:grid">
            {['chip', 'box', 'cart', 'truck'].map((i, k) => (
              <div key={i} className={`flex aspect-square items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 ${k % 2 ? 'translate-y-6' : ''}`}>
                <Icon name={i} size={56} className="text-brand-100" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page -mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {PERKS.map(([icon, t, s]) => (
          <div key={t} className="card flex items-center gap-3 p-4">
            <span className="rounded-lg bg-brand-50 p-2 text-brand-600"><Icon name={icon} size={20} /></span>
            <div><p className="text-sm font-semibold text-slate-900">{t}</p><p className="text-xs text-slate-500">{s}</p></div>
          </div>
        ))}
      </section>

      <section className="container-page mt-14">
        <h2 className="text-xl font-bold text-slate-900">Shop by category</h2>
        {cats.error ? <div className="mt-4"><ErrorState message={cats.error} onRetry={cats.reload} /></div>
          : cats.loading ? <Loader />
          : (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {cats.data.map((c) => (
                <Link key={c._id} to={`/category/${c.slug}`} className="card p-4 transition hover:border-brand-300 hover:shadow-md">
                  <p className="font-semibold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">{c.productCount} product{c.productCount === 1 ? '' : 's'}</p>
                </Link>
              ))}
            </div>
          )}
      </section>

      <section className="container-page mt-14">
        <div className="flex items-end justify-between">
          <h2 className="text-xl font-bold text-slate-900">Featured products</h2>
          <Link to="/products?featured=true" className="text-sm font-semibold text-brand-700 hover:underline">View all</Link>
        </div>
        {featured.error ? <div className="mt-4"><ErrorState message={featured.error} onRetry={featured.reload} /></div>
          : featured.loading ? <Loader />
          : (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.data.map((p) => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
      </section>
    </>
  );
}
