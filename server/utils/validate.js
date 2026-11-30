class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phoneRe = /^[0-9+()\s-]{7,20}$/;
const dateRe = /^\d{4}-\d{2}-\d{2}$/;
const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;

const clean = (v, max = 500) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const isEmail = (v) => typeof v === 'string' && emailRe.test(v.trim());
const isPhone = (v) => typeof v === 'string' && phoneRe.test(v.trim());
const isDate = (v) => typeof v === 'string' && dateRe.test(v) && !Number.isNaN(Date.parse(v));
const isTime = (v) => typeof v === 'string' && timeRe.test(v);
const toInt = (v) => (Number.isInteger(Number(v)) && v !== '' && v !== null ? Number(v) : NaN);

function fail(fields, message = 'Please fix the highlighted fields.') {
  throw new HttpError(400, message, fields);
}

function passwordProblem(pw) {
  if (typeof pw !== 'string' || pw.length < 8) return 'Use at least 8 characters.';
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return 'Use at least one letter and one number.';
  if (pw.length > 72) return 'Use 72 characters or fewer.';
  return '';
}

module.exports = { HttpError, clean, isEmail, isPhone, isDate, isTime, toInt, fail, passwordProblem };
