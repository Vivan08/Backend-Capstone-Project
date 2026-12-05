// Client-side validation mirrors the backend rules so users get instant feedback.
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());
export const isPhone = (v) => /^[0-9+\-\s]{10,15}$/.test(String(v).trim());
export const isPincode = (v) => /^[0-9]{6}$/.test(String(v).trim());

export const passwordError = (p) => {
  if (!p) return 'Password is required';
  if (p.length < 8) return 'Password must be at least 8 characters';
  if (!/[A-Za-z]/.test(p) || !/\d/.test(p)) return 'Password needs at least one letter and one number';
  return '';
};

export const EMPTY_ADDRESS = { label: 'Home', fullName: '', phone: '', line1: '', line2: '', city: '', state: '', pincode: '' };

export function validateAddress(a) {
  const e = {};
  if (!a.fullName.trim()) e.fullName = 'Full name is required';
  if (!isPhone(a.phone)) e.phone = 'Enter a valid 10-15 digit phone number';
  if (!a.line1.trim()) e.line1 = 'Address line 1 is required';
  if (!a.city.trim()) e.city = 'City is required';
  if (!a.state.trim()) e.state = 'State is required';
  if (!isPincode(a.pincode)) e.pincode = 'Pincode must be 6 digits';
  return e;
}
