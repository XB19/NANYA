import { useMemo, useState } from 'react';
import { Button, Card, Table, Tag } from 'antd';
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import PeriodFilter, { currentMonthPeriod } from '../../components/PeriodFilter';
import Money from '../../components/Money';
import { useApi } from '../../hooks/useApi';
import { sum } from '../../utils/format';
import { exportCsv } from '../../utils/exportCsv';

interface Ligne {
  compte: string; libelle: string; classe: number;
  soldeInitialDebit: number; soldeInitialCredit: number; mouvementDebit: number; mouvementCredit: number;
  soldeFinalDebit: number; soldeFinalCredit: number;
}

const CLASSES: Record<number, string> = {
  1: 'Ressources durables', 2: 'Actif immobilisé', 3: 'Stocks', 4: 'Tiers', 5: 'Trésorerie', 6: 'Charges', 7: 'Produits', 8: 'Autres charges et produits',
};

export default function Balance() {
  const [periode, setPeriode] = useState(currentMonthPeriod());
  const { data, loading } = useApi<Ligne[]>('/compta/balance', periode, []);
  const rows = useMemo(() => data ?? [], [data]);
  const cell = (v: number) => (v ? <Money value={v} /> : '');

  return (
    <div className="print-area">
      <PageHeader title="Balance générale" subtitle="Soldes d'ouverture, mouvements de la période et soldes de clôture"
        extra={<>
          <PeriodFilter value={periode} onChange={setPeriode} />
          <Button icon={<DownloadOutlined />} onClick={() => exportCsv('balance', [
            { title: 'Compte', value: (r: Ligne) => r.compte },
            { title: 'Intitulé', value: (r) => r.libelle },
            { title: 'SI Débit', value: (r) => r.soldeInitialDebit },
            { title: 'SI Crédit', value: (r) => r.soldeInitialCredit },
            { title: 'Mvt Débit', value: (r) => r.mouvementDebit },
            { title: 'Mvt Crédit', value: (r) => r.mouvementCredit },
            { title: 'SF Débit', value: (r) => r.soldeFinalDebit },
            { title: 'SF Crédit', value: (r) => r.soldeFinalCredit },
          ], rows)}>Exporter</Button>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>
        </>} />
      <Card bordered={false} styles={{ body: { padding: 0 } }}>
        <Table<Ligne> size="small" rowKey="compte" loading={loading} dataSource={rows} pagination={false} scroll={{ x: 'max-content' }}
          columns={[
            { title: 'Compte', dataIndex: 'compte', render: (c) => <Tag>{c}</Tag> },
            { title: 'Intitulé', dataIndex: 'libelle' },
            { title: 'Classe', dataIndex: 'classe', render: (c) => <span style={{ color: '#64748b' }}>{CLASSES[c] ?? c}</span>,
              filters: Object.entries(CLASSES).map(([value, text]) => ({ value: Number(value), text })), onFilter: (v, r) => r.classe === v },
            { title: 'Solde initial', children: [
              { title: 'Débit', dataIndex: 'soldeInitialDebit', align: 'right', render: cell },
              { title: 'Crédit', dataIndex: 'soldeInitialCredit', align: 'right', render: cell },
            ] },
            { title: 'Mouvements', children: [
              { title: 'Débit', dataIndex: 'mouvementDebit', align: 'right', render: cell },
              { title: 'Crédit', dataIndex: 'mouvementCredit', align: 'right', render: cell },
            ] },
            { title: 'Solde final', children: [
              { title: 'Débit', dataIndex: 'soldeFinalDebit', align: 'right', render: cell },
              { title: 'Crédit', dataIndex: 'soldeFinalCredit', align: 'right', render: cell },
            ] },
          ]}
          summary={(r) => (
            <Table.Summary fixed>
              <Table.Summary.Row>
                <Table.Summary.Cell index={0} colSpan={3}>Totaux</Table.Summary.Cell>
                {(['soldeInitialDebit', 'soldeInitialCredit', 'mouvementDebit', 'mouvementCredit', 'soldeFinalDebit', 'soldeFinalCredit'] as const).map((k, i) => (
                  <Table.Summary.Cell key={k} index={3 + i} align="right"><Money value={sum([...r], (x) => x[k])} /></Table.Summary.Cell>
                ))}
              </Table.Summary.Row>
            </Table.Summary>
          )} />
      </Card>
    </div>
  );
}
