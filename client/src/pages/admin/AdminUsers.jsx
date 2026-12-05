import { useState } from 'react';
import useFetch from '../../hooks/useFetch';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { adminService } from '../../services/orderService';
import { formatDate } from '../../services/format';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useConfirm } from '../../context/ConfirmContext';
import Icon from '../../components/Icon';
import { EmptyState, ErrorState, Loader, PageHeader, Pagination, StatusBadge } from '../../components/ui';

export default function AdminUsers() {
  useDocumentTitle('Manage users');
  const { user: me } = useAuth();
  const toast = useToast();
  const confirm = useConfirm();
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState({ q: '', page: 1 });
  const { data, setData, error, loading, reload } = useFetch(() => adminService.users(filters), [filters]);

  const toggle = async (u) => {
    const deactivate = u.isActive;
    if (!(await confirm({ title: `${deactivate ? 'Deactivate' : 'Reactivate'} ${u.name}?`, message: deactivate ? 'They will be logged out and unable to sign in until reactivated.' : 'They will be able to sign in again.', confirmText: deactivate ? 'Deactivate' : 'Reactivate', danger: deactivate }))) return;
    try {
      const d = await adminService.toggleUser(u._id);
      setData({ ...data, users: data.users.map((x) => (x._id === u._id ? d.user : x)) });
      toast.success(`${u.name} ${d.user.isActive ? 'reactivated' : 'deactivated'}`);
    } catch (e) { toast.error(e.message); }
  };

  return (
    <>
      <PageHeader title="Users" subtitle={data ? `${data.total} registered user${data.total === 1 ? '' : 's'}` : ''} />
      <form className="relative mb-4" onSubmit={(e) => { e.preventDefault(); setFilters({ q: q.trim(), page: 1 }); }}>
        <Icon name="search" size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search by name or email and press Enter" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search users" />
      </form>
      {error ? <ErrorState message={error} onRetry={reload} />
        : loading && !data ? <Loader />
        : data.users.length === 0 ? <EmptyState icon="users" title="No users found" />
        : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th className="text-right">Action</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => (
                  <tr key={u._id}>
                    <td className="font-medium text-slate-900">{u.name}{u._id === me._id && <span className="ml-2 text-xs text-slate-400">(you)</span>}</td>
                    <td className="text-slate-600">{u.email}</td>
                    <td><StatusBadge status={u.role} /></td>
                    <td className="text-slate-600">{formatDate(u.createdAt)}</td>
                    <td><StatusBadge status={u.isActive ? 'Active' : 'Deactivated'} /></td>
                    <td className="text-right">{u._id !== me._id && <button className={u.isActive ? 'btn-outline btn-sm text-red-600' : 'btn-outline btn-sm'} onClick={() => toggle(u)}>{u.isActive ? 'Deactivate' : 'Reactivate'}</button>}</td>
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
