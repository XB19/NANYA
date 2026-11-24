import { DatePicker, Segmented, Space } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';

export type Period = { debut: string; fin: string };

/** Choix d'une période : mois, exercice (année) ou intervalle libre. */
export default function PeriodFilter({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const d = dayjs(value.debut);
  const f = dayjs(value.fin);
  const isYear = d.date() === 1 && d.month() === 0 && f.month() === 11 && f.date() === 31 && d.year() === f.year();
  const isMonth = !isYear && d.date() === 1 && f.isSame(d.endOf('month'), 'day');
  const mode = isYear ? 'annee' : isMonth ? 'mois' : 'libre';

  const setMonth = (m: Dayjs) => onChange({ debut: m.startOf('month').format('YYYY-MM-DD'), fin: m.endOf('month').format('YYYY-MM-DD') });
  const setYear = (y: Dayjs) => onChange({ debut: y.startOf('year').format('YYYY-MM-DD'), fin: y.endOf('year').format('YYYY-MM-DD') });

  return (
    <Space wrap>
      <Segmented value={mode} options={[{ value: 'mois', label: 'Mois' }, { value: 'annee', label: 'Exercice' }, { value: 'libre', label: 'Période' }]}
        onChange={(m) => {
          if (m === 'mois') setMonth(dayjs());
          else if (m === 'annee') setYear(dayjs());
          else onChange({ debut: dayjs().startOf('month').format('YYYY-MM-DD'), fin: dayjs().format('YYYY-MM-DD') });
        }} />
      {mode === 'mois' && <DatePicker picker="month" allowClear={false} value={d} format="MMMM YYYY" onChange={(v) => v && setMonth(v)} />}
      {mode === 'annee' && <DatePicker picker="year" allowClear={false} value={d} onChange={(v) => v && setYear(v)} />}
      {mode === 'libre' && (
        <DatePicker.RangePicker allowClear={false} value={[d, f]} format="DD/MM/YYYY"
          onChange={(r) => r?.[0] && r[1] && onChange({ debut: r[0].format('YYYY-MM-DD'), fin: r[1].format('YYYY-MM-DD') })} />
      )}
    </Space>
  );
}

export const currentMonthPeriod = (): Period => ({
  debut: dayjs().startOf('month').format('YYYY-MM-DD'),
  fin: dayjs().endOf('month').format('YYYY-MM-DD'),
});
