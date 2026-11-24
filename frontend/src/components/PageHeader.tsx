import type { ReactNode } from 'react';
import { Space } from 'antd';

export default function PageHeader({ title, subtitle, extra }: { title: ReactNode; subtitle?: ReactNode; extra?: ReactNode }) {
  return (
    <div className="page-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {extra && <Space wrap className="no-print">{extra}</Space>}
    </div>
  );
}
