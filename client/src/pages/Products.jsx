import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import useFetch from '../hooks/useFetch';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { catalogService } from '../services/catalogService';
import ProductCard from '../components/ProductCard';
import Icon from '../components/Icon';
import { EmptyState, ErrorState, Loader, Pagination } from '../components/ui';

const SORTS = [['newest', 'Newest'], ['price-asc', 'Price: low to high'], ['price-desc', 'Price: high to low'], ['rating', 'Top rated'], ['name', 'Name A-Z']];

// Listing, category pages (/category/:category) and search results (?q=) share this page.
// All filters live in the URL so results are shareable and survive refresh.
export default function Products() {
  const { category: categoryParam } = useParams();
  const navigate = useNavigate();
  const [sp, setSp] = useSearchParams();
  const q = sp.get('q') || '';
  const category = categoryParam || sp.get('category') || '';
  const brands = sp.get('brand') ? sp.get('brand').split(',') : [];
  const sort = sp.get('sort') || 'newest';
  const page = Number(sp.get('page')) || 1;
  const inStock = sp.get('inStock') === 'true';
  const featured = sp.get('featured') === 'true';
  const [price, setPrice] = useState({ min: sp.get('minPrice') || '', max: sp.get('maxPrice') || '' });
  const [priceErr, setPriceErr] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => { setPrice({ min: sp.get('minPrice') || '', max: sp.get('maxPrice') || '' }); }, [sp]);

  const cats = useFetch(() => catalogService.listCategories().then((d) => d.categories));
  const brandList = useFetch(() => catalogService.listBrands().then((d) => d.brands));
  const params = { q, category, brand: brands.join(','), sort, page, inStock: inStock ? 'true' : '', featured: featured ? 'true' : '', minPrice: sp.get('minPrice'), maxPrice: sp.get('maxPrice'), limit: 12 };
  const list = useFetch(() => catalogService.listProducts(params), [JSON.stringify(params)]);

  const currentCat = cats.data?.find((c) => c.slug === category);
  const title = q ? `Results for "${q}"` : currentCat ? currentCat.name : featured ? 'Featured products' : 'All products';
  useDocumentTitle(title);

  const update = (changes) => {
    const next = new URLSearchParams(sp);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in changes)) next.delete('page');
    setSp(next);
  };
  const toggleBrand = (b) => update({ brand: (brands.includes(b) ? brands.filter((x) => x !== b) : [...brands, b]).join(',') });
  const applyPrice = (e) => {
    e.preventDefault();
    const { min, max } = price;
    if ((min && (isNaN(min) || Number(min) < 0)) || (max && (isNaN(max) || Number(max) < 0))) return setPriceErr('Enter valid positive amounts');
    if (min && max && Number(min) > Number(max)) return setPriceErr('Min price cannot exceed max price');
    setPriceErr('');
    update({ minPrice: min, maxPrice: max });
  };
  const catHref = (slug) => {
    const rest = new URLSearchParams(sp); rest.delete('category'); rest.delete('page');
    const qs = rest.toString();
    return `${slug ? `/category/${slug}` : '/products'}${qs ? `?${qs}` : ''}`;
  };
  const clearAll = () => navigate(q ? `/products?${new URLSearchParams({ q })}` : '/products');

  return (
    <div className="container-page py-8">
      <nav className="mb-2 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-700">Home</Link> / <Link to="/products" className="hover:text-brand-700">Products</Link>{currentCat && <> / <span className="text-slate-700">{currentCat.name}</span></>}
      </nav>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="page-title">{title}</h1>
          {list.data && <p className="mt-1 text-sm text-slate-500">{list.data.total} product{list.data.total === 1 ? '' : 's'} found</p>}
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-outline lg:hidden" onClick={() => setShowFilters(!showFilters)}>Filters</button>
          <label htmlFor="sort" className="sr-only">Sort by</label>
          <select id="sort" className="input w-auto" value={sort} onChange={(e) => update({ sort: e.target.value })}>
            {SORTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
        <aside className={`${showFilters ? 'block' : 'hidden'} space-y-6 lg:block`}>
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Category</h2>
            <ul className="space-y-1 text-sm">
              <li><Link to={catHref('')} className={`block rounded px-2 py-1 ${!category ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}>All categories</Link></li>
              {cats.data?.map((c) => (
                <li key={c._id}><Link to={catHref(c.slug)} className={`flex justify-between rounded px-2 py-1 ${category === c.slug ? 'bg-brand-50 font-semibold text-brand-700' : 'text-slate-600 hover:bg-slate-100'}`}><span>{c.name}</span><span className="text-slate-400">{c.productCount}</span></Link></li>
              ))}
            </ul>
          </div>
          <form className="card p-4" onSubmit={applyPrice} noValidate>
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Price (₹)</h2>
            <div className="flex gap-2">
              <input className="input" placeholder="Min" inputMode="numeric" aria-label="Minimum price" value={price.min} onChange={(e) => setPrice({ ...price, min: e.target.value })} />
              <input className="input" placeholder="Max" inputMode="numeric" aria-label="Maximum price" value={price.max} onChange={(e) => setPrice({ ...price, max: e.target.value })} />
            </div>
            {priceErr && <p className="field-error">{priceErr}</p>}
            <button className="btn-outline btn-sm mt-3 w-full">Apply</button>
          </form>
          <div className="card p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-900">Brand</h2>
            <div className="max-h-56 space-y-2 overflow-y-auto text-sm">
              {brandList.data?.map((b) => (
                <label key={b} className="flex cursor-pointer items-center gap-2 text-slate-700">
                  <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600" checked={brands.includes(b)} onChange={() => toggleBrand(b)} /> {b}
                </label>
              ))}
            </div>
          </div>
          <div className="card space-y-2 p-4 text-sm">
            <label className="flex cursor-pointer items-center gap-2 text-slate-700"><input type="checkbox" className="h-4 w-4 rounded" checked={inStock} onChange={(e) => update({ inStock: e.target.checked ? 'true' : '' })} /> In stock only</label>
            <label className="flex cursor-pointer items-center gap-2 text-slate-700"><input type="checkbox" className="h-4 w-4 rounded" checked={featured} onChange={(e) => update({ featured: e.target.checked ? 'true' : '' })} /> Featured only</label>
          </div>
          <button className="btn-ghost w-full" onClick={clearAll}>Clear all filters</button>
        </aside>

        <section>
          {list.error ? <ErrorState message={list.error} onRetry={list.reload} />
            : list.loading && !list.data ? <Loader />
            : list.data.products.length === 0 ? (
              <EmptyState icon="search" title="No products match" text="Try removing a filter or searching for something else." action={<button className="btn-primary" onClick={clearAll}>Clear filters</button>} />
            ) : (
              <>
                <div className={`grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 ${list.loading ? 'opacity-60' : ''}`}>
                  {list.data.products.map((p) => <ProductCard key={p._id} product={p} />)}
                </div>
                <Pagination page={list.data.page} pages={list.data.pages} onChange={(p) => update({ page: String(p) })} />
              </>
            )}
          {q && <p className="mt-6 text-center text-sm text-slate-500"><Icon name="search" size={14} className="mr-1 inline" />Searching name, brand and description for "{q}". <Link to="/products" className="text-brand-700 hover:underline">Clear search</Link></p>}
        </section>
      </div>
    </div>
  );
}
