const DAY = 86400000;
export function istDay(value) {
  return new Date(new Date(value).getTime() + 330 * 60000).toISOString().slice(0, 10);
}
export function monthRange(input, now = new Date()) {
  const fallback = istDay(now).slice(0, 7);
  const month = /^(20\d{2}|2100)-(0[1-9]|1[0-2])$/.test(input || '') ? String(input) : fallback;
  const start = new Date(month + '-01T00:00:00Z');
  const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
  const previous = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() - 1, 1)).toISOString().slice(0, 7);
  const next = end.toISOString().slice(0, 7);
  const offset = (start.getUTCDay() + 6) % 7;
  const days = Array.from({ length: Math.round((end - start) / DAY) }, (_, i) => new Date(start.getTime() + i * DAY).toISOString().slice(0, 10));
  return { month, previous, next, offset, days, from: new Date(month + '-01T00:00:00+05:30'), to: new Date(next + '-01T00:00:00+05:30') };
}
