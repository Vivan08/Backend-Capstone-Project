import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { isEmail, passwordError } from '../../services/validators';
import { Alert, Field } from '../../components/ui';
import AuthShell from './AuthShell';

export default function Register() {
  useDocumentTitle('Create account');
  const { user, register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { values, errors, onChange, validate } = useForm({ name: '', email: '', password: '', confirm: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    const ok = validate((v) => ({
      name: v.name.trim().length >= 2 ? '' : 'Enter your full name (2+ characters)',
      email: isEmail(v.email) ? '' : 'Enter a valid email address',
      password: passwordError(v.password),
      confirm: v.confirm === v.password ? '' : 'Passwords do not match',
    }));
    if (!ok) return;
    setBusy(true);
    try {
      await register(values.name.trim(), values.email.trim(), values.password);
      toast.success('Account created. Welcome to TunaCore Labs!');
      navigate('/', { replace: true });
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Shop parts, track orders and save your wishlist" footer={<>Already have an account? <Link to="/login" className="font-semibold text-brand-700 hover:underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {err && <Alert>{err}</Alert>}
        <Field label="Full name" name="name" autoComplete="name" value={values.name} onChange={onChange} error={errors.name} />
        <Field label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={onChange} error={errors.password} />
        <p className="-mt-2 text-xs text-slate-500">At least 8 characters with a letter and a number.</p>
        <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" value={values.confirm} onChange={onChange} error={errors.confirm} />
        <button className="btn-primary w-full py-2.5" disabled={busy}>{busy ? 'Creating account...' : 'Sign up'}</button>
      </form>
    </AuthShell>
  );
}
