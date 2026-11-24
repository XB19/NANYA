import type { ReactNode } from 'react';
import { Card, Skeleton } from 'antd';

interface Props {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon?: ReactNode;
  color?: string;
  loading?: boolean;
  valueClass?: string;
}

export default function StatCard({ label, value, sub, icon, color = '#3b6cc7', loading, valueClass }: Props) {
  return (
    <Card className="stat-card" bordered={false} style={{ height: '100%' }}>
      <div className="stat-label">
        {icon && (
          <span className="stat-icon" style={{ background: `${color}1a`, color }}>
            {icon}
          </span>
        )}
        {label}
      </div>
      {loading ? (
        <Skeleton.Input active size="small" style={{ marginTop: 10 }} />
      ) : (
        <>
          <div className={`stat-value ${valueClass ?? ''}`}>{value}</div>
          {sub && <div className="stat-sub">{sub}</div>}
        </>
      )}
    </Card>
  );
}
