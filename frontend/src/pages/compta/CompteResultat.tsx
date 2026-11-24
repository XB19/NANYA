import { useState } from 'react';
import { Button, Card, Col, Row, Table, Tag } from 'antd';
import { PrinterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import PeriodFilter, { currentMonthPeriod } from '../../components/PeriodFilter';
import StatCard from '../../components/StatCard';
import Money from '../../components/Money';
import { useApi } from '../../hooks/useApi';
import { fcfa } from '../../utils/format';

interface L { compte: string; libelle: string; soldeFinalDebit?: number; soldeFinalCredit?: number }
interface R { produits: number; charges: number; resultat: number; detailProduits: L[]; detailCharges: L[] }

export default function CompteResultat() {
  const [periode, setPeriode] = useState(currentMonthPeriod());
  const { data: r, loading } = useApi<R>('/compta/resultat', periode);

  const table = (rows: L[], key: 'soldeFinalDebit' | 'soldeFinalCredit', total?: number) => (
    <Table<L> size="small" rowKey="compte" pagination={false} dataSource={rows}
      columns={[
        { title: 'Compte', dataIndex: 'compte', width: 90, render: (c) => <Tag>{c}</Tag> },
        { title: 'Intitulé', dataIndex: 'libelle' },
        { title: 'Montant', dataIndex: key, align: 'right', render: (v) => <Money value={v} /> },
      ]}
      summary={() => (
        <Table.Summary.Row>
          <Table.Summary.Cell index={0} colSpan={2}>Total</Table.Summary.Cell>
          <Table.Summary.Cell index={2} align="right"><Money value={total} /></Table.Summary.Cell>
        </Table.Summary.Row>
      )} />
  );

  return (
    <div className="print-area">
      <PageHeader title="Compte de résultat" subtitle="Produits (classe 7) moins charges (classe 6) sur la période"
        extra={<>
          <PeriodFilter value={periode} onChange={setPeriode} />
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>
        </>} />
      <Row gutter={[16, 16]}>
        <Col xs={24} md={8}><StatCard loading={loading} label="Produits" value={fcfa(r?.produits)} /></Col>
        <Col xs={24} md={8}><StatCard loading={loading} label="Charges" color="#d64545" value={fcfa(r?.charges)} /></Col>
        <Col xs={24} md={8}><StatCard loading={loading} label={r && r.resultat < 0 ? 'Perte' : 'Bénéfice'} color="#2e9a7e"
          value={fcfa(r?.resultat)} valueClass={r && r.resultat < 0 ? 'neg' : 'pos'} /></Col>
      </Row>
      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={12}><Card title="Charges" bordered={false} loading={loading}>{table(r?.detailCharges ?? [], 'soldeFinalDebit', r?.charges)}</Card></Col>
        <Col xs={24} xl={12}><Card title="Produits" bordered={false} loading={loading}>{table(r?.detailProduits ?? [], 'soldeFinalCredit', r?.produits)}</Card></Col>
      </Row>
    </div>
  );
}
