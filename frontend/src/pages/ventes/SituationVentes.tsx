import { useState } from 'react';
import { Button, Card, Col, Row, Table } from 'antd';
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import MonthFilter, { currentMonth } from '../../components/MonthFilter';
import StatCard from '../../components/StatCard';
import Money from '../../components/Money';
import { useApi } from '../../hooks/useApi';
import type { SituationVente } from '../../api/types';
import { date, fcfa, moisLabel, sum, tonnes } from '../../utils/format';
import { exportCsv } from '../../utils/exportCsv';

export default function SituationVentes() {
  const [mois, setMois] = useState(currentMonth());
  const { data: s, loading } = useApi<SituationVente>('/ventes/situation', { mois });

  return (
    <div className="print-area">
      <PageHeader
        title="Informations fin du mois"
        subtitle={`Situation des ventes et état du transport — ${moisLabel(mois)}`}
        extra={<>
          <MonthFilter value={mois} onChange={setMois} />
          <Button icon={<DownloadOutlined />} onClick={() => s && exportCsv(`etat-transport-${mois}`, [
            { title: "Date d'enlèvement", value: (r: SituationVente['etatTransport'][number]) => date(r.dateEnlevement) },
            { title: 'Date de chargement', value: (r) => date(r.dateChargement) },
            { title: 'Bon', value: (r) => r.numeroEnlevement },
            { title: 'Numéro de plaque', value: (r) => r.plaque },
            { title: 'Destination', value: (r) => r.destination },
            { title: 'Quantité', value: (r) => r.quantite },
            { title: 'Prix / t', value: (r) => r.prixTransportTonne },
            { title: 'Montant transport', value: (r) => r.montantTransport },
          ], s.etatTransport)}>Exporter</Button>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>
        </>}
      />

      <Row gutter={[16, 16]}>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Chiffre d'affaires des ventes" value={fcfa(s?.chiffreAffaires)} sub={tonnes(s?.tonnage)} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Prix unitaire moyen" color="#008f8c" value={`${fcfa(s?.prixUnitaireMoyen)} / t`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Montant total versé" color="#d97706" value={fcfa(s?.montantTotalVerse)}
          sub={`Commandes : ${fcfa(s?.montantCommandes)} · ${tonnes(s?.quantiteCommandee)}`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Marge brute estimée" color="#1f9d55" value={fcfa(s?.margeBrute)}
          valueClass={s && s.margeBrute < 0 ? 'neg' : ''} sub={`Après achat et transport (${fcfa(s?.totalTransport)})`} /></Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={9}>
          <Card title="Situation vente du mois : tonnage par région" bordered={false} loading={loading}>
            <Table size="small" pagination={false} rowKey="region" dataSource={s?.tonnageParRegion ?? []}
              columns={[
                { title: 'Région', dataIndex: 'region' },
                { title: 'Tonnage', dataIndex: 'tonnage', align: 'right', render: (v) => <span className="num">{tonnes(v)}</span> },
                { title: 'P. unitaire', dataIndex: 'prixUnitaireMoyen', align: 'right', render: (v) => <Money value={v} /> },
                { title: 'CA', dataIndex: 'chiffreAffaires', align: 'right', render: (v) => <Money value={v} /> },
              ]}
              summary={(rows) => (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="right"><span className="num">{tonnes(sum([...rows], (r) => r.tonnage))}</span></Table.Summary.Cell>
                  <Table.Summary.Cell index={2} />
                  <Table.Summary.Cell index={3} align="right"><Money value={sum([...rows], (r) => r.chiffreAffaires)} /></Table.Summary.Cell>
                </Table.Summary.Row>
              )} />
          </Card>
        </Col>
        <Col xs={24} xl={15}>
          <Card title="État du transport" bordered={false} loading={loading}>
            <Table size="small" rowKey="numeroEnlevement" dataSource={s?.etatTransport ?? []} pagination={{ pageSize: 15 }}
              scroll={{ x: 'max-content' }}
              columns={[
                { title: "Date d'enlèvement", dataIndex: 'dateEnlevement', render: date },
                { title: 'Date de chargement', dataIndex: 'dateChargement', render: date },
                { title: 'Numéro de plaque', dataIndex: 'plaque' },
                { title: 'Destination', dataIndex: 'destination' },
                { title: 'Quantité', dataIndex: 'quantite', align: 'right', render: (v) => <span className="num">{tonnes(v)}</span> },
                { title: 'Prix / t', dataIndex: 'prixTransportTonne', align: 'right', render: (v) => <Money value={v} /> },
                { title: 'Montant transport', dataIndex: 'montantTransport', align: 'right', render: (v) => <Money value={v} strong /> },
              ]}
              summary={() => (
                <Table.Summary.Row>
                  <Table.Summary.Cell index={0} colSpan={4}>Total transport</Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="right"><span className="num">{tonnes(s?.tonnage)}</span></Table.Summary.Cell>
                  <Table.Summary.Cell index={5} />
                  <Table.Summary.Cell index={6} align="right"><Money value={s?.totalTransport} /></Table.Summary.Cell>
                </Table.Summary.Row>
              )} />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
