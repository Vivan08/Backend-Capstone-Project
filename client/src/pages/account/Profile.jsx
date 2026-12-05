import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import { isPhone, passwordError } from '../../services/validators';
import { Field, PageHeader, StatusBadge } from '../../components/ui';

// Profile & security settings (shared by customers and admins).
export default function Profile() {
  useDocumentTitle('Profile & security');
  const { user, setUser } = useAuth();
  const toast = useToast();
  const profile = useForm({ name: user.name, phone: user.phone || '' });
  const pw = useForm({ currentPassword: '', newPassword: '', confirm: '' });
  const [busy, setBusy] = useState('');

  const saveProfile = async (e) => {
    e.preventDefault();
    if (!profile.validate((v) => ({ name: v.name.trim().length >= 2 ? '' : 'Name must be at least 2 characters', phone: !v.phone || isPhone(v.phone) ? '' : 'Enter a valid 10-15 digit phone number' }))) return;
    setBusy('profile');
    try {
      const d = await authService.updateProfile({ name: profile.values.name.trim(), phone: profile.values.phone.trim() });
      setUser(d.user); toast.success('Profile updated');
    } catch (er) { toast.error(er.message); } finally { setBusy(''); }
  };
  const changePassword = async (e) => {
    e.preventDefault();
    if (!pw.validate((v) => ({ currentPassword: v.currentPassword ? '' : 'Enter your current password', newPassword: passwordError(v.newPassword), confirm: v.confirm === v.newPassword ? '' : 'Passwords do not match' }))) return;
    setBusy('pw');
    try {
      await authService.changePassword({ currentPassword: pw.values.currentPassword, newPassword: pw.values.newPassword });
      toast.success('Password changed'); pw.reset();
    } catch (er) { toast.error(er.message); } finally { setBusy(''); }
  };

  return (
    <>
      <PageHeader title="Profile & security" subtitle="Manage your personal details and password." />
      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4 p-5" noValidate>
          <div className="flex items-center justify-between"><h2 className="font-semibold text-slate-900">Personal details</h2><StatusBadge status={user.role} /></div>
          <Field label="Full name" name="name" value={profile.values.name} onChange={profile.onChange} error={profile.errors.name} />
          <Field label="Email (cannot be changed)" name="email" value={user.email} disabled />
          <Field label="Phone" name="phone" inputMode="tel" value={profile.values.phone} onChange={profile.onChange} error={profile.errors.phone} />
          <button className="btn-primary" disabled={busy === 'profile'}>{busy === 'profile' ? 'Saving...' : 'Save changes'}</button>
        </form>
        <form onSubmit={changePassword} className="card space-y-4 p-5" noValidate>
          <h2 className="font-semibold text-slate-900">Change password</h2>
          <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={pw.values.currentPassword} onChange={pw.onChange} error={pw.errors.currentPassword} />
          <Field label="New password" name="newPassword" type="password" autoComplete="new-password" value={pw.values.newPassword} onChange={pw.onChange} error={pw.errors.newPassword} />
          <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" value={pw.values.confirm} onChange={pw.onChange} error={pw.errors.confirm} />
          <button className="btn-primary" disabled={busy === 'pw'}>{busy === 'pw' ? 'Updating...' : 'Update password'}</button>
        </form>
      </div>
    </>
  );
}
