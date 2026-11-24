import { useState } from 'react';
import { Button, Card, Descriptions, Select, Table, Tag } from 'antd';
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import PeriodFilter, { currentMonthPeriod } from '../../components/PeriodFilter';
import Money from '../../components/Money';
import { useApi, useOptions } from '../../hooks/useApi';
import { date } from '../../utils/format';
import { JOURNAL } from '../../utils/labels';
import { exportCsv } from '../../utils/exportCsv';

interface Ligne { date: string; journal: string; piece?: string; libelle: string; compte: string; debit: number; credit: number; solde: number }
interface GL { compte: string; compteLibelle: string; soldeInitial: number; lignes: Ligne[]; totalDebit: number; totalCredit: number; soldeFinal: number }

export default function GrandLivre() {
  const comptes = useOptions('comptes');
  const [compte, setCompte] = useState('571');
  const [periode, setPeriode] = useState(currentMonthPeriod());
  const { data: gl, loading } = useApi<GL>('/compta/grand-livre', { compte, ...periode });

  return (
    <div className="print-area">
      <PageHeader title="Grand livre" subtitle="Détail des mouvements d'un compte avec solde progressif"
        extra={<>
          <Select showSearch optionFilterProp="label" style={{ width: 320 }} value={compte} onChange={setCompte} options={comptes} />
          <PeriodFilter value={periode} onChange={setPeriode} />
          <Button icon={<DownloadOutlined />} onClick={() => gl && exportCsv(`grand-livre-${compte}`, [
            { title: 'Date', value: (r: Ligne) => date(r.date) },
            { title: 'Journal', value: (r) => JOURNAL[r.journal] },
            { title: 'Pièce', value: (r) => r.piece },
            { title: 'Libellé', value: (r) => r.libelle },
            { title: 'Débit', value: (r) => r.debit },
            { title: 'Crédit', value: (r) => r.credit },
            { title: 'Solde', value: (r) => r.solde },
          ], gl.lignes)}>Exporter</Button>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>
        </>} />
      <Card bordered={false} loading={loading}>
        {gl && (
          <Descriptions size="small" column={4} style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Compte"><strong>{gl.compte} — {gl.compteLibelle}</strong></Descriptions.Item>
            <Descriptions.Item label="Solde initial"><Money value={gl.soldeInitial} /></Descriptions.Item>
            <Descriptions.Item label="Mouvements">D <Money value={gl.totalDebit} /> / C <Money value={gl.totalCredit} /></Descriptions.Item>
            <Descriptions.Item label="Solde final"><Money value={gl.soldeFinal} strong signed /></Descriptions.Item>
          </Descriptions>
        )}
        <Table<Ligne> size="small" rowKey={(_, i) => `${i}`} dataSource={gl?.lignes ?? []} pagination={{ pageSize: 50 }}
          columns={[
            { title: 'Date', dataIndex: 'date', render: date },
            { title: 'Journal', dataIndex: 'journal', render: (j) => <Tag>{JOURNAL[j]}</Tag> },
            { title: 'Pièce', dataIndex: 'piece' },
            { title: 'Libellé', dataIndex: 'libelle' },
            { title: 'Débit', dataIndex: 'debit', align: 'right', render: (v) => v ? <Money value={v} /> : '' },
            { title: 'Crédit', dataIndex: 'credit', align: 'right', render: (v) => v ? <Money value={v} /> : '' },
            { title: 'Solde', dataIndex: 'solde', align: 'right', render: (v) => <Money value={v} strong /> },
          ]} />
      </Card>
    </div>
  );
}
