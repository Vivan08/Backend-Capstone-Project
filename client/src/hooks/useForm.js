import { useState } from 'react';

// Small form-state helper: values, per-field errors and a change handler.
export default function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setValues((v) => ({ ...v, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
  };

  const validate = (fn) => {
    const e = fn(values);
    setErrors(e);
    return Object.values(e).every((x) => !x);
  };

  return { values, setValues, errors, setErrors, onChange, validate, reset: () => { setValues(initial); setErrors({}); } };
}
