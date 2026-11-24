export interface CsvColumn<T> {
  title: string;
  value: (row: T) => string | number | null | undefined;
}

/** Export CSV compatible Excel (séparateur « ; », BOM UTF-8). */
export function exportCsv<T>(filename: string, columns: CsvColumn<T>[], rows: T[]) {
  const esc = (v: unknown) => {
    if (v == null) return '';
    const s = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
    return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map((c) => esc(c.title)).join(';')];
  rows.forEach((r) => lines.push(columns.map((c) => esc(c.value(r))).join(';')));
  const blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
