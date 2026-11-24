import type { TooltipProps } from 'recharts';
import { fcfa, tonnes } from '../utils/format';

/** Infobulle commune aux graphiques : libellé + valeurs formatées, pastille de couleur de la série. */
export default function ChartTooltip({ active, payload, label, unit, labelFormatter }: TooltipProps<number, string> & {
  unit?: 'fcfa' | 't';
  labelFormatter?: (l: string) => string;
}) {
  if (!active || !payload?.length) return null;
  const fmt = unit === 't' ? tonnes : fcfa;
  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: '8px 12px', boxShadow: '0 6px 20px rgba(15,23,42,.12)' }}>
      <div style={{ fontWeight: 600, marginBottom: 4, color: '#0f172a' }}>
        {labelFormatter ? labelFormatter(String(label)) : label}
      </div>
      {payload.map((p) => (
        <div key={p.dataKey as string} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155' }}>
          <span style={{ width: 10, height: 10, borderRadius: 3, background: p.color }} />
          <span>{p.name}</span>
          <span className="num" style={{ marginLeft: 'auto', fontWeight: 600 }}>{fmt(p.value as number)}</span>
        </div>
      ))}
    </div>
  );
}
