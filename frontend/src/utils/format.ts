import dayjs, { type Dayjs } from 'dayjs';

const nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 });

/** Montant en francs CFA : 1 250 000 F */
export const fcfa = (v?: number | null) => (v == null ? '—' : `${nf0.format(v)} F`);

export const num = (v?: number | null, digits = 2) =>
  v == null ? '—' : digits === 0 ? nf0.format(v) : nf2.format(v);

export const tonnes = (v?: number | null) => (v == null ? '—' : `${nf2.format(v)} t`);

export const pct = (v?: number | null) => (v == null ? '—' : `${nf2.format(v)} %`);

export const date = (v?: string | null) => (v ? dayjs(v).format('DD/MM/YYYY') : '—');

export const dateTime = (v?: string | null) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—');

export const moisLabel = (m: string) => {
  const s = dayjs(`${m}-01`).format('MMMM YYYY');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export const moisCourt = (m: string) => dayjs(`${m}-01`).format('MMM YY');

export const toApiDate = (d?: Dayjs | null) => (d ? d.format('YYYY-MM-DD') : null);

export const toMois = (d: Dayjs) => d.format('YYYY-MM');

export const sum = <T,>(rows: T[], f: (r: T) => number | undefined | null) =>
  rows.reduce((acc, r) => acc + (Number(f(r)) || 0), 0);
