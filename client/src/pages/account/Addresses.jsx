import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import { EMPTY_ADDRESS, validateAddress } from '../../services/validators';
import AddressForm from '../../components/AddressForm';
import Icon from '../../components/Icon';
import { EmptyState, PageHeader } from '../../components/ui';

export default function Addresses() {
  useDocumentTitle('Saved addresses');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null); // null | 'new' | address _id
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const addresses = user.addresses || [];

  const open = (a) => {
    setEditing(a ? a._id : 'new');
    setForm(a ? { label: a.label, fullName: a.fullName, phone: a.phone, line1: a.line1, line2: a.line2 || '', city: a.city, state: a.state, pincode: a.pincode } : { ...EMPTY_ADDRESS, fullName: user.name, phone: user.phone || '' });
    setErrors({});
  };
  const apply = (d, msg) => { setUser({ ...user, addresses: d.addresses }); toast.success(msg); };

  const save = async (e) => {
    e.preventDefault();
    const er = validateAddress(form); setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try {
      if (editing === 'new') apply(await authService.addAddress(form), 'Address added');
      else apply(await authService.updateAddress(editing, form), 'Address updated');
      setEditing(null);
    } catch (er2) { toast.error(er2.message); } finally { setBusy(false); }
  };
  const remove = async (a) => {
    if (!(await confirm({ title: 'Delete address?', message: `"${a.label}" will be removed from your account.`, confirmText: 'Delete' }))) return;
    try { apply(await authService.deleteAddress(a._id), 'Address deleted'); } catch (er) { toast.error(er.message); }
  };
  const makeDefault = async (a) => {
    try { apply(await authService.updateAddress(a._id, { isDefault: true }), 'Default address updated'); } catch (er) { toast.error(er.message); }
  };

  return (
    <>
      <PageHeader title="Saved addresses" subtitle="Used for faster checkout." action={!editing && <button className="btn-primary" onClick={() => open(null)}><Icon name="plus" size={16} /> Add address</button>} />
      {editing && (
        <form onSubmit={save} className="card mb-6 p-5" noValidate>
          <h2 className="mb-4 font-semibold text-slate-900">{editing === 'new' ? 'New address' : 'Edit address'}</h2>
          <AddressForm value={form} onChange={setForm} errors={errors} />
          <div className="mt-5 flex gap-3"><button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save address'}</button><button type="button" className="btn-outline" onClick={() => setEditing(null)}>Cancel</button></div>
        </form>
      )}
      {addresses.length === 0 && !editing ? (
        <EmptyState icon="pin" title="No saved addresses" text="Add an address to speed up checkout." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <div key={a._id} className={`card p-5 text-sm ${a.isDefault ? 'border-brand-300 ring-1 ring-brand-200' : ''}`}>
              <div className="flex items-center justify-between"><p className="font-semibold text-slate-900">{a.label}</p>{a.isDefault && <span className="badge bg-green-100 text-green-700">Default</span>}</div>
              <p className="mt-2 text-slate-700">{a.fullName} · {a.phone}</p>
              <p className="text-slate-500">{a.line1}{a.line2 && `, ${a.line2}`}<br />{a.city}, {a.state} - {a.pincode}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button className="btn-outline btn-sm" onClick={() => open(a)}><Icon name="edit" size={14} /> Edit</button>
                {!a.isDefault && <button className="btn-outline btn-sm" onClick={() => makeDefault(a)}>Set as default</button>}
                <button className="btn-ghost btn-sm text-red-600" onClick={() => remove(a)}><Icon name="trash" size={14} /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
