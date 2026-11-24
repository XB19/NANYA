import { useState } from 'react';
import { Button, Card, Col, Descriptions, Empty, Row, Table, Tag } from 'antd';
import { DownloadOutlined, PrinterOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import MonthFilter, { currentMonth } from '../../components/MonthFilter';
import StatCard from '../../components/StatCard';
import Money from '../../components/Money';
import { useApi } from '../../hooks/useApi';
import type { CamionPerformance, ChargeType, SituationTransport as Situation, TypeVoyage } from '../../api/types';
import { date, fcfa, moisLabel, pct, tonnes } from '../../utils/format';
import { CATEGORIE_DEPENSE, CHARGE, TYPE_VOYAGE } from '../../utils/labels';
import { exportCsv } from '../../utils/exportCsv';

export default function SituationTransport() {
  const [mois, setMois] = useState(currentMonth());
  const { data: s, loading } = useApi<Situation>('/transport/situation', { mois });

  const exporter = () => s && exportCsv(`indicateurs-camions-${mois}`, [
    { title: 'Camion', value: (r: CamionPerformance) => r.plaque },
    { title: 'Tours local', value: (r) => r.toursLocal },
    { title: 'Tours inter', value: (r) => r.toursInter },
    { title: 'Tonnage', value: (r) => r.tonnage },
    { title: 'Recettes', value: (r) => r.recettes },
    { title: 'Charges voyages', value: (r) => r.chargesVoyages },
    { title: 'Incidents', value: (r) => r.incidents },
    { title: 'Autres dépenses', value: (r) => r.autresDepenses },
    { title: 'Total dépenses', value: (r) => r.totalDepenses },
    { title: 'Résultat', value: (r) => r.resultat },
    { title: 'Marge %', value: (r) => r.margePct },
    { title: 'Recette / tour', value: (r) => r.recetteMoyenneParTour },
    { title: 'Coût / tour', value: (r) => r.coutMoyenParTour },
    { title: 'Carburant / recettes %', value: (r) => r.ratioCarburantPct },
  ], s.camions);

  return (
    <div className="print-area">
      <PageHeader
        title="Situation mensuelle du transport"
        subtitle={`Recettes, dépenses et indicateurs de performance par camion — ${moisLabel(mois)}`}
        extra={<>
          <MonthFilter value={mois} onChange={setMois} />
          <Button icon={<DownloadOutlined />} onClick={exporter}>Exporter</Button>
          <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>
        </>}
      />

      <Row gutter={[16, 16]}>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Recettes" value={fcfa(s?.recettes)} sub={`${s?.nombreVoyages ?? 0} voyages · ${tonnes(s?.tonnage)}`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Dépenses" color="#d64545" value={fcfa(s?.totalDepenses)}
          sub={`Route ${fcfa(s?.chargesVoyages)} · incidents ${fcfa(s?.incidents)} · autres ${fcfa(s?.autresDepenses)}`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Résultat" color="#2e9a7e" value={fcfa(s?.resultat)}
          valueClass={s && s.resultat < 0 ? 'neg' : ''} sub={`Marge ${pct(s?.margePct)}`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Nombre de tours" color="#2e9a7e"
          value={`${s?.toursLocal ?? 0} local · ${s?.toursInter ?? 0} inter`} /></Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} xl={8}>
          <Card title="Par activité" bordered={false} loading={loading}>
            <Table size="small" pagination={false} rowKey="type"
              dataSource={(Object.keys(TYPE_VOYAGE) as TypeVoyage[]).map((t) => ({
                type: t, recettes: s?.recettesParType?.[t] ?? 0, charges: s?.chargesParType?.[t] ?? 0,
              }))}
              columns={[
                { title: 'Activité', dataIndex: 'type', render: (t: TypeVoyage) => TYPE_VOYAGE[t] },
                { title: "Chiffre d'affaires", dataIndex: 'recettes', align: 'right', render: (v) => <Money value={v} /> },
                { title: 'Charges', dataIndex: 'charges', align: 'right', render: (v) => <Money value={v} /> },
              ]} />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="Charges de route par nature" bordered={false} loading={loading}>
            <Table size="small" pagination={false} rowKey="k"
              dataSource={Object.entries(s?.chargesParNature ?? {}).map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v)}
              columns={[
                { title: 'Nature', dataIndex: 'k', render: (k: ChargeType) => CHARGE[k] },
                { title: 'Montant', dataIndex: 'v', align: 'right', render: (v) => <Money value={v} /> },
              ]} />
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card title="Autres dépenses du mois" bordered={false} loading={loading}>
            <Table size="small" pagination={false} rowKey="k"
              locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Aucune" /> }}
              dataSource={Object.entries(s?.depensesParCategorie ?? {}).map(([k, v]) => ({ k, v }))}
              columns={[
                { title: 'Rubrique', dataIndex: 'k', render: (k) => CATEGORIE_DEPENSE[k] },
                { title: 'Montant', dataIndex: 'v', align: 'right', render: (v) => <Money value={v} /> },
              ]} />
          </Card>
        </Col>
      </Row>

      <Card title="Indicateurs de performance par camion" bordered={false} style={{ marginTop: 16 }} loading={loading}>
        <Table<CamionPerformance> size="small" pagination={false} rowKey="camionId" dataSource={s?.camions ?? []}
          scroll={{ x: 'max-content' }}
          columns={[
            { title: 'Camion', dataIndex: 'plaque', fixed: 'left', render: (v) => <strong>{v}</strong> },
            { title: 'Local', dataIndex: 'toursLocal', align: 'center' },
            { title: 'Inter', dataIndex: 'toursInter', align: 'center' },
            { title: 'Tonnage', dataIndex: 'tonnage', align: 'right', render: (v) => <span className="num">{tonnes(v)}</span> },
            { title: 'Recettes', dataIndex: 'recettes', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Charges route', dataIndex: 'chargesVoyages', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Incidents', dataIndex: 'incidents', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Autres dép.', dataIndex: 'autresDepenses', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Résultat', dataIndex: 'resultat', align: 'right', render: (v) => <Money value={v} signed strong />, sorter: (a, b) => a.resultat - b.resultat },
            { title: 'Marge', dataIndex: 'margePct', align: 'right', render: (v) => <Tag color={v >= 20 ? 'green' : v >= 0 ? 'gold' : 'red'}>{pct(v)}</Tag> },
            { title: 'Recette / tour', dataIndex: 'recetteMoyenneParTour', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Coût / tour', dataIndex: 'coutMoyenParTour', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Carburant / CA', dataIndex: 'ratioCarburantPct', align: 'right', render: (v) => <span className="num">{pct(v)}</span> },
            { title: 'Reçus manquants', dataIndex: 'voyagesRecusManquants', align: 'center', render: (v) => v ? <Tag color="orange">{v}</Tag> : '—' },
          ]} />
      </Card>

      <Card title="Voyages dont tous les reçus ne sont pas revenus" bordered={false} style={{ marginTop: 16 }} loading={loading}>
        {s && s.voyagesRecusManquants.length === 0 ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Tous les reçus sont revenus" />
        ) : (
          <Table size="small" pagination={false} rowKey="id" dataSource={s?.voyagesRecusManquants ?? []}
            columns={[
              { title: 'Référence', dataIndex: 'reference' },
              { title: 'Camion', dataIndex: ['camion', 'label'] },
              { title: 'Date', dataIndex: 'dateDepart', render: date },
              { title: 'Activité', dataIndex: 'type', render: (t: TypeVoyage) => TYPE_VOYAGE[t] },
              { title: 'Reçus manquants', dataIndex: 'recusManquants', render: (v) => v || 'Non précisé' },
            ]} />
        )}
      </Card>
      {s && (
        <Descriptions size="small" style={{ marginTop: 12 }} column={1}>
          <Descriptions.Item label="Période">{date(s.debut)} au {date(s.fin)}</Descriptions.Item>
        </Descriptions>
      )}
    </div>
  );
}
