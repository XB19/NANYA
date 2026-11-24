import { fcfa } from '../utils/format';

/** Montant formaté ; coloré si `signed` (vert positif / rouge négatif). */
export default function Money({ value, signed, strong }: { value?: number | null; signed?: boolean; strong?: boolean }) {
  const cls = signed && value != null ? (value < 0 ? 'neg' : value > 0 ? 'pos' : '') : '';
  const content = fcfa(value);
  return <span className={`num ${cls}`}>{strong ? <strong>{content}</strong> : content}</span>;
}
