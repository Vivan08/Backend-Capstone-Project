import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { isEmail } from '../../services/validators';
import { Alert, Field } from '../../components/ui';
import AuthShell from './AuthShell';

export default function Login() {
  useDocumentTitle('Log in');
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { values, errors, onChange, validate } = useForm({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!validate((v) => ({ email: isEmail(v.email) ? '' : 'Enter a valid email address', password: v.password ? '' : 'Password is required' }))) return;
    setBusy(true);
    try {
      const u = await login(values.email.trim(), values.password);
      toast.success(`Welcome back, ${u.name.split(' ')[0]}!`);
      navigate(location.state?.from || (u.role === 'admin' ? '/admin' : '/'), { replace: true });
    } catch (er) { setErr(er.message); setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to your account" footer={<>New to TunaCore? <Link to="/register" className="font-semibold text-brand-700 hover:underline">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {err && <Alert>{err}</Alert>}
        <Field label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={onChange} error={errors.email} />
        <Field label="Password" name="password" type="password" autoComplete="current-password" value={values.password} onChange={onChange} error={errors.password} />
        <div className="text-right"><Link to="/forgot-password" className="text-sm text-brand-700 hover:underline">Forgot password?</Link></div>
        <button className="btn-primary w-full py-2.5" disabled={busy}>{busy ? 'Logging in...' : 'Log in'}</button>
      </form>
      <div className="mt-6 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
        <p className="font-semibold text-slate-700">Demo accounts</p>
        <p>Admin: admin@tunacore.test / Admin@123</p>
        <p>Customer: customer@tunacore.test / Customer@123</p>
      </div>
    </AuthShell>
  );
}
