export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || '').trim());
export const isPhone = (v) => /^[0-9+()\s-]{7,20}$/.test((v || '').trim());
export const passwordProblem = (v) => {
  if (!v || v.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(v) || !/[0-9]/.test(v)) return 'Use at least one letter and one number.';
  return '';
};
// Removes empty entries so `Object.keys(errors).length` tells you whether the form is valid.
export const compact = (errors) => Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
