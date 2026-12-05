import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import { passwordError } from '../../services/validators';
import { Alert, Field } from '../../components/ui';
import AuthShell from './AuthShell';

export default function ResetPassword() {
  useDocumentTitle('Reset password');
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { values, errors, onChange, validate } = useForm({ password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!validate((v) => ({ password: passwordError(v.password), confirm: v.confirm === v.password ? '' : 'Passwords do not match' }))) return;
    setBusy(true);
    try {
      await authService.resetPassword(token, values.password);
      toast.success('Password reset. Please log in with your new password.');
      navigate('/login', { replace: true });
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  return (
    <AuthShell title="Set a new password" footer={<Link to="/login" className="text-brand-700 hover:underline">Back to log in</Link>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {err && <Alert>{err} {/expired|invalid/i.test(err) && <Link to="/forgot-password" className="font-semibold underline">Request a new link</Link>}</Alert>}
        <Field label="New password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={onChange} error={errors.password} />
        <Field label="Confirm new password" name="confirm" type="password" autoComplete="new-password" value={values.confirm} onChange={onChange} error={errors.confirm} />
        <button className="btn-primary w-full py-2.5" disabled={busy}>{busy ? 'Saving...' : 'Reset password'}</button>
      </form>
    </AuthShell>
  );
}
