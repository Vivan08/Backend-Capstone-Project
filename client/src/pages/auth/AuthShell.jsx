import { Link } from 'react-router-dom';
import logo from '../../assets/logo.svg';

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-gradient-to-b from-brand-50 to-slate-50 px-4 py-12">
      <div className="card w-full max-w-md p-8">
        <Link to="/" className="mx-auto mb-6 flex w-max items-center gap-2"><img src={logo} alt="" className="h-9 w-9" /><span className="text-lg font-bold">Tuna<span className="text-brand-600">Core</span> Labs</span></Link>
        <h1 className="text-center text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle && <p className="mt-1 text-center text-sm text-slate-500">{subtitle}</p>}
        <div className="mt-6">{children}</div>
        {footer && <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>}
      </div>
    </div>
  );
}
