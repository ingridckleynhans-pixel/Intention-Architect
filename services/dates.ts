// Local-time date helpers (YYYY-MM-DD strings in the user's own time zone).

export const localDate = (d: Date = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const parseLocal = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const addDays = (d: Date, n: number) => {
  const c = new Date(d);
  c.setDate(c.getDate() + n);
  return c;
};

// Weeks run Monday to Sunday.
export const weekStartOf = (d: Date = new Date()) => {
  const c = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (c.getDay() + 6) % 7; // Monday = 0
  return localDate(addDays(c, -offset));
};

export const weekDates = (weekStart: string) => Array.from({ length: 7 }, (_, i) => localDate(addDays(parseLocal(weekStart), i)));

export const weekLabel = (weekStart: string) => {
  const s = parseLocal(weekStart);
  const e = addDays(s, 6);
  const fmt = (d: Date) => d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return `${fmt(s)} – ${fmt(e)}`;
};

export const quarterOf = (d: Date = new Date()) => `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;

export const quarterLabel = (q: string) => {
  const [y, n] = q.split('-Q');
  const names = ['January to March', 'April to June', 'July to September', 'October to December'];
  return `Q${n} ${y} (${names[Number(n) - 1]})`;
};

export const weeksLeftInQuarter = (d: Date = new Date()) => {
  const endMonth = Math.floor(d.getMonth() / 3) * 3 + 3;
  const end = new Date(d.getFullYear(), endMonth, 1);
  return Math.max(0, Math.ceil((end.getTime() - d.getTime()) / (7 * 86400000)));
};
