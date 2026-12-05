import { useState } from 'react';
import { Link } from 'react-router-dom';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import { authService } from '../../services/authService';
import { isEmail } from '../../services/validators';
import { Alert, Field } from '../../components/ui';
import AuthShell from './AuthShell';

export default function ForgotPassword() {
  useDocumentTitle('Forgot password');
  const [email, setEmail] = useState('');
  const [fieldErr, setFieldErr] = useState('');
  const [err, setErr] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setResult(null);
    if (!isEmail(email)) return setFieldErr('Enter a valid email address');
    setFieldErr(''); setBusy(true);
    try { setResult(await authService.forgotPassword(email.trim())); } catch (er) { setErr(er.message); } finally { setBusy(false); }
  };

  return (
    <AuthShell title="Forgot your password?" subtitle="Enter your email and we'll generate a reset link" footer={<Link to="/login" className="text-brand-700 hover:underline">Back to log in</Link>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        {err && <Alert>{err}</Alert>}
        <Field label="Email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={fieldErr} />
        <button className="btn-primary w-full py-2.5" disabled={busy}>{busy ? 'Sending...' : 'Send reset link'}</button>
      </form>
      {result && (
        <div className="mt-4"><Alert type="info">
          {result.message}.
          {result.devResetLink && <><br /><span className="text-xs">Email is simulated in this demo.</span> <Link className="font-semibold underline" to={new URL(result.devResetLink).pathname}>Open reset link</Link></>}
        </Alert></div>
      )}
    </AuthShell>
  );
}
