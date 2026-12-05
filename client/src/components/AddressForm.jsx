import { Field } from './ui';

// Controlled address fields; validation lives in services/validators.js (validateAddress).
export default function AddressForm({ value, onChange, errors = {}, showLabel = true }) {
  const set = (e) => onChange({ ...value, [e.target.name]: e.target.value });
  const f = (name, label, props = {}) => (
    <Field name={name} label={label} value={value[name]} onChange={set} error={errors[name]} {...props} />
  );
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {showLabel && f('label', 'Label (e.g. Home, Office)', { maxLength: 30 })}
      {f('fullName', 'Full name', { autoComplete: 'name' })}
      {f('phone', 'Phone', { inputMode: 'tel', autoComplete: 'tel' })}
      {f('pincode', 'Pincode', { inputMode: 'numeric', maxLength: 6 })}
      {f('line1', 'Address line 1', { className: 'sm:col-span-2', autoComplete: 'address-line1' })}
      {f('line2', 'Address line 2 (optional)', { className: 'sm:col-span-2', autoComplete: 'address-line2' })}
      {f('city', 'City')}
      {f('state', 'State')}
    </div>
  );
}
