import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import useForm from '../../hooks/useForm';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { catalogService } from '../../services/catalogService';
import { useToast } from '../../context/ToastContext';
import { Alert, ErrorState, Field, Loader, PageHeader } from '../../components/ui';

const BLANK = { name: '', brand: '', category: '', price: '', mrp: '', stock: '0', status: 'active', featured: false, description: '', images: '', specs: '', variants: '' };
const lines = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean);
// "Key: value" per line <-> [{ key, value }]
const parseSpecs = (t) => lines(t).map((l) => { const [k, ...v] = l.split(':'); return { key: k.trim(), value: v.join(':').trim() }; }).filter((s) => s.key && s.value);
// "Name: opt1, opt2" per line <-> [{ name, options }]
const parseVariants = (t) => lines(t).map((l) => { const [n, ...o] = l.split(':'); return { name: n.trim(), options: o.join(':').split(',').map((x) => x.trim()).filter(Boolean) }; }).filter((v) => v.name && v.options.length);

function validate(v) {
  const e = {};
  if (v.name.trim().length < 3) e.name = 'Name must be at least 3 characters';
  if (!v.brand.trim()) e.brand = 'Brand is required';
  if (!v.category) e.category = 'Choose a category';
  if (!(Number(v.price) > 0)) e.price = 'Price must be greater than 0';
  if (v.mrp && (isNaN(v.mrp) || Number(v.mrp) < Number(v.price))) e.mrp = 'MRP must be a number not lower than the price';
  if (!/^\d+$/.test(String(v.stock))) e.stock = 'Stock must be a whole number (0 or more)';
  if (v.description.trim().length < 10) e.description = 'Description must be at least 10 characters';
  if (lines(v.images).some((u) => !/^https?:\/\//i.test(u))) e.images = 'Each image must be a full http(s) URL, one per line';
  if (lines(v.specs).some((l) => !l.includes(':'))) e.specs = 'Use "Key: value" on each line';
  if (lines(v.variants).some((l) => !l.includes(':'))) e.variants = 'Use "Name: option, option" on each line';
  return e;
}

export default function ProductForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  useDocumentTitle(editing ? 'Edit product' : 'Add product');
  const navigate = useNavigate();
  const toast = useToast();
  const form = useForm(BLANK);
  const { values: f, errors, onChange } = form;
  const cats = useFetch(() => catalogService.listCategories().then((d) => d.categories));
  const [loading, setLoading] = useState(editing);
  const [loadErr, setLoadErr] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!editing) return;
    catalogService.getProduct(id).then(({ product: p }) => form.setValues({
      name: p.name, brand: p.brand, category: p.category?._id || '', price: String(p.price), mrp: p.mrp ? String(p.mrp) : '', stock: String(p.stock),
      status: p.status, featured: p.featured, description: p.description, images: (p.images || []).join('\n'),
      specs: (p.specs || []).map((s) => `${s.key}: ${s.value}`).join('\n'),
      variants: (p.variants || []).map((v) => `${v.name}: ${v.options.join(', ')}`).join('\n'),
    })).catch((e) => setLoadErr(e.message)).finally(() => setLoading(false));
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!form.validate(validate)) return setErr('Please fix the highlighted fields.');
    const body = {
      name: f.name.trim(), brand: f.brand.trim(), category: f.category, price: Number(f.price), mrp: f.mrp ? Number(f.mrp) : undefined,
      stock: Number(f.stock), status: f.status, featured: f.featured, description: f.description.trim(),
      images: lines(f.images), specs: parseSpecs(f.specs), variants: parseVariants(f.variants),
    };
    setBusy(true);
    try {
      if (editing) await catalogService.updateProduct(id, body); else await catalogService.createProduct(body);
      toast.success(editing ? 'Product updated' : 'Product created');
      navigate('/admin/products');
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  if (loading) return <Loader />;
  if (loadErr) return <ErrorState message={loadErr} />;

  return (
    <>
      <Link to="/admin/products" className="mb-4 inline-block text-sm text-brand-700 hover:underline">← Back to products</Link>
      <PageHeader title={editing ? 'Edit product' : 'Add product'} />
      <form onSubmit={submit} className="card space-y-5 p-6" noValidate>
        {err && <Alert>{err}</Alert>}
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Product name" name="name" value={f.name} onChange={onChange} error={errors.name} />
          <Field label="Brand" name="brand" value={f.brand} onChange={onChange} error={errors.brand} />
          <Field label="Category" name="category" as="select" value={f.category} onChange={onChange} error={errors.category}>
            <select id="f-category" name="category" className={`input ${errors.category ? 'input-error' : ''}`} value={f.category} onChange={onChange}>
              <option value="">Select a category...</option>
              {cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Stock quantity" name="stock" inputMode="numeric" value={f.stock} onChange={onChange} error={errors.stock} />
          <Field label="Price (₹)" name="price" inputMode="numeric" value={f.price} onChange={onChange} error={errors.price} />
          <Field label="MRP (₹, optional)" name="mrp" inputMode="numeric" value={f.mrp} onChange={onChange} error={errors.mrp} />
          <Field label="Visibility" name="status">
            <select id="f-status" name="status" className="input" value={f.status} onChange={onChange}><option value="active">Active (visible in store)</option><option value="draft">Draft (hidden)</option></select>
          </Field>
          <label className="flex items-center gap-2 self-end pb-2 text-sm text-slate-700"><input type="checkbox" name="featured" checked={f.featured} onChange={onChange} className="h-4 w-4" /> Feature on home page</label>
        </div>
        <Field label="Description" name="description" as="textarea" rows={4} value={f.description} onChange={onChange} error={errors.description} />
        <Field label="Image URLs (one per line)" name="images" as="textarea" rows={3} placeholder="https://..." value={f.images} onChange={onChange} error={errors.images} />
        <div className="grid gap-4 md:grid-cols-2">
          <Field label='Specifications (one per line, "Key: value")' name="specs" as="textarea" rows={4} placeholder={'VRAM: 12 GB\nBoost clock: 2475 MHz'} value={f.specs} onChange={onChange} error={errors.specs} />
          <Field label='Variants (one per line, "Name: option, option")' name="variants" as="textarea" rows={4} placeholder="Color: Black, White" value={f.variants} onChange={onChange} error={errors.variants} />
        </div>
        <div className="flex gap-3">
          <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : editing ? 'Save changes' : 'Create product'}</button>
          <Link to="/admin/products" className="btn-outline">Cancel</Link>
        </div>
      </form>
    </>
  );
}
