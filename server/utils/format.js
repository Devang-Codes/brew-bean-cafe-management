const pad = (n, len = 5) => String(n).padStart(len, '0');
const orderCode = (id) => `BB${pad(id)}`;
const reservationCode = (id) => `RS${pad(id)}`;
const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const fromMinutes = (m) => `${pad(Math.floor(m / 60), 2)}:${pad(m % 60, 2)}`;
const todayString = (d = new Date()) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1, 2)}-${pad(d.getDate(), 2)}`;

module.exports = { orderCode, reservationCode, toMinutes, fromMinutes, todayString };
