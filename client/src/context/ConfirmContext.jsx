import { createContext, useCallback, useContext, useRef, useState } from 'react';

const ConfirmCtx = createContext(null);
// const ok = await confirm({ title, message, confirmText, danger })
export const useConfirm = () => useContext(ConfirmCtx);

export function ConfirmProvider({ children }) {
  const [opts, setOpts] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback((o) => new Promise((resolve) => {
    resolver.current = resolve;
    setOpts(o);
  }), []);

  const close = (result) => {
    resolver.current?.(result);
    setOpts(null);
  };

  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {opts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="card w-full max-w-md p-6">
            <h2 id="confirm-title" className="text-lg font-semibold text-slate-900">{opts.title || 'Are you sure?'}</h2>
            {opts.message && <p className="mt-2 text-sm text-slate-600">{opts.message}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button className="btn-outline" onClick={() => close(false)} autoFocus>Cancel</button>
              <button className={opts.danger === false ? 'btn-primary' : 'btn-danger'} onClick={() => close(true)}>{opts.confirmText || 'Confirm'}</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmCtx.Provider>
  );
}
