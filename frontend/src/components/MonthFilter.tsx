import { DatePicker } from 'antd';
import dayjs from 'dayjs';

/** Sélecteur de mois (valeur AAAA-MM). */
export default function MonthFilter({ value, onChange }: { value: string; onChange: (m: string) => void }) {
  return (
    <DatePicker
      picker="month"
      allowClear={false}
      value={dayjs(`${value}-01`)}
      format="MMMM YYYY"
      onChange={(d) => d && onChange(d.format('YYYY-MM'))}
      style={{ width: 170 }}
    />
  );
}

export const currentMonth = () => dayjs().format('YYYY-MM');
