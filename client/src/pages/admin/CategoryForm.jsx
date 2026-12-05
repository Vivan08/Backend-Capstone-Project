import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useForm from '../../hooks/useForm';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { catalogService } from '../../services/catalogService';
import { useToast } from '../../context/ToastContext';
import { Alert, ErrorState, Field, Loader, PageHeader } from '../../components/ui';

export default function CategoryForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  useDocumentTitle(editing ? 'Edit category' : 'Add category');
  const navigate = useNavigate();
  const toast = useToast();
  const form = useForm({ name: '', description: '' });
  const [loading, setLoading] = useState(editing);
  const [loadErr, setLoadErr] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    catalogService.listCategories()
      .then(({ categories }) => {
        const c = categories.find((x) => x._id === id);
        if (!c) throw new Error('Category not found');
        form.setValues({ name: c.name, description: c.description || '' });
      })
      .catch((e) => setLoadErr(e.message))
      .finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const ok = form.validate((v) => ({
      name: v.name.trim().length < 2 ? 'Name must be at least 2 characters' : v.name.length > 60 ? 'Name must be 60 characters or fewer' : '',
      description: v.description.length > 300 ? 'Description must be 300 characters or fewer' : '',
    }));
    if (!ok) return;
    setBusy(true);
    const body = { name: form.values.name.trim(), description: form.values.description.trim() };
    try {
      if (editing) await catalogService.updateCategory(id, body); else await catalogService.createCategory(body);
      toast.success(editing ? 'Category updated' : 'Category created');
      navigate('/admin/categories');
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  if (loading) return <Loader />;
  if (loadErr) return <ErrorState message={loadErr} />;

  return (
    <>
      <Link to="/admin/categories" className="mb-4 inline-block text-sm text-brand-700 hover:underline">← Back to categories</Link>
      <PageHeader title={editing ? 'Edit category' : 'Add category'} />
      <form onSubmit={submit} className="card max-w-xl space-y-4 p-6" noValidate>
        {err && <Alert>{err}</Alert>}
        <Field label="Name" name="name" maxLength={60} value={form.values.name} onChange={form.onChange} error={form.errors.name} />
        <Field label="Description (optional)" name="description" as="textarea" rows={3} maxLength={300} value={form.values.description} onChange={form.onChange} error={form.errors.description} />
        <div className="flex gap-3"><button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create category'}</button><Link to="/admin/categories" className="btn-outline">Cancel</Link></div>
      </form>
    </>
  );
}
