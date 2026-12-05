import { useState } from 'react';
import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { catalogService } from '../../services/catalogService';
import { inr } from '../../services/format';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loader, PageHeader, Pagination, ProductImage, StatusBadge } from '../../components/ui';

export default function AdminProducts() {
  useDocumentTitle('Manage products');
  const toast = useToast();
  const confirm = useConfirm();
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState({ q: '', category: '', page: 1 });
  const cats = useFetch(() => catalogService.listCategories().then((d) => d.categories));
  const { data, error, loading, reload } = useFetch(() => catalogService.listProducts({ all: 'true', limit: 10, sort: 'newest', ...filters }), [filters]);

  const del = async (p) => {
    if (!(await confirm({ title: 'Delete product?', message: `"${p.name}" and its reviews will be permanently deleted.`, confirmText: 'Delete product' }))) return;
    try { await catalogService.deleteProduct(p._id); toast.success('Product deleted'); reload(); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <PageHeader title="Products" subtitle={data ? `${data.total} total (including drafts)` : ''} action={<Link to="/admin/products/new" className="btn-primary"><Icon name="plus" size={16} /> Add product</Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); setFilters({ ...filters, q, page: 1 }); }}>
          <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name, brand or description and press Enter" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
        </form>
        <select className="input w-auto" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })} aria-label="Filter by category">
          <option value="">All categories</option>
          {cats.data?.map((c) => <option key={c._id} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading && !data ? <Loader />
        : data.products.length === 0 ? <EmptyState icon="box" title="No products found" action={<Link to="/admin/products/new" className="btn-primary">Add product</Link>} />
        : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th className="text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.products.map((p) => (
                  <tr key={p._id}>
                    <td><div className="flex items-center gap-3"><ProductImage src={p.images?.[0]} alt={p.name} className="h-10 w-10 shrink-0 rounded-md" /><div><Link to={`/products/${p.slug}`} className="font-medium text-slate-900 hover:text-brand-700">{p.name}</Link><p className="text-xs text-slate-500">{p.brand}{p.featured && ' · Featured'}</p></div></div></td>
                    <td className="text-slate-600">{p.category?.name || '-'}</td>
                    <td>{inr(p.price)}</td>
                    <td className={p.stock === 0 ? 'font-semibold text-red-600' : p.stock <= 5 ? 'font-semibold text-amber-600' : ''}>{p.stock}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td><div className="flex justify-end gap-1">
                      <Link to={`/admin/products/${p._id}/edit`} className="btn-ghost btn-sm" aria-label={`Edit ${p.name}`}><Icon name="edit" size={15} /></Link>
                      <button className="btn-ghost btn-sm text-red-600" onClick={() => del(p)} aria-label={`Delete ${p.name}`}><Icon name="trash" size={15} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      {data && <Pagination page={data.page} pages={data.pages} onChange={(page) => setFilters({ ...filters, page })} />}
    </>
  );
}
