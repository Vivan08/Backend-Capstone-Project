import { Link } from 'react-router-dom';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { catalogService } from '../../services/catalogService';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loader, PageHeader } from '../../components/ui';

export default function AdminCategories() {
  useDocumentTitle('Manage categories');
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, loading, reload } = useFetch(() => catalogService.listCategories().then((d) => d.categories));

  const del = async (c) => {
    if (!(await confirm({ title: 'Delete category?', message: `"${c.name}" will be deleted. Categories that still contain products cannot be deleted.`, confirmText: 'Delete' }))) return;
    try { await catalogService.deleteCategory(c._id); toast.success('Category deleted'); reload(); } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <PageHeader title="Categories" subtitle="Organise the catalogue." action={<Link to="/admin/categories/new" className="btn-primary"><Icon name="plus" size={16} /> Add category</Link>} />
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading ? <Loader />
        : data.length === 0 ? <EmptyState icon="tag" title="No categories yet" action={<Link to="/admin/categories/new" className="btn-primary">Add category</Link>} />
        : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Name</th><th>Slug</th><th>Active products</th><th className="text-right">Actions</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((c) => (
                  <tr key={c._id}>
                    <td><p className="font-medium text-slate-900">{c.name}</p>{c.description && <p className="text-xs text-slate-500">{c.description}</p>}</td>
                    <td className="font-mono text-xs text-slate-500">{c.slug}</td>
                    <td><Link to={`/category/${c.slug}`} className="text-brand-700 hover:underline">{c.productCount}</Link></td>
                    <td><div className="flex justify-end gap-1">
                      <Link to={`/admin/categories/${c._id}/edit`} className="btn-ghost btn-sm" aria-label={`Edit ${c.name}`}><Icon name="edit" size={15} /></Link>
                      <button className="btn-ghost btn-sm text-red-600" onClick={() => del(c)} aria-label={`Delete ${c.name}`}><Icon name="trash" size={15} /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
    </>
  );
}
