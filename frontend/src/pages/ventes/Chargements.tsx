import { Col, DatePicker, Form, Input, Row, Select } from 'antd';
import dayjs from 'dayjs';
import CrudPage from '../../components/CrudPage';
import Money from '../../components/Money';
import { MoneyInput } from '../../components/fields';
import { useApi, useOptions } from '../../hooks/useApi';
import type { Ref } from '../../api/types';
import { date, tonnes } from '../../utils/format';
import type { CommandeRow } from './Commandes';

export interface ChargementRow {
  id: number;
  dateChargement: string;
  numero: string;
  commande: Ref;
  camion?: Ref;
  plaqueTete: string;
  plaqueRemorque?: string;
  lieuChargement?: string;
  destination?: string;
  chauffeurNom?: string;
  prixTransportTonne: number;
  quantiteEnlevee: number;
}

function ChargementForm() {
  const form = Form.useFormInstance();
  const camions = useOptions('camions');
  const { data: commandes } = useApi<CommandeRow[]>('/ventes/commandes', { tout: true }, []);
  const camionId = Form.useWatch('camionId');

  const onCamion = (id?: number) => {
    const c = camions.find((o) => o.value === id);
    if (c) {
      form.setFieldsValue({ plaqueTete: c.raw.plaqueTete, plaqueRemorque: c.raw.plaqueRemorque, chauffeurNom: form.getFieldValue('chauffeurNom') || c.raw.chauffeurAttitre });
    }
  };

  return (
    <Row gutter={16}>
      <Col span={8}>
        <Form.Item name="dateChargement" label="Date du bon de chargement" rules={[{ required: true }]}>
          <DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="numero" label="Numéro du bon de chargement" rules={[{ required: true }]}><Input /></Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="commandeId" label="Bon de commande" rules={[{ required: true }]}>
          <Select showSearch optionFilterProp="label"
            options={(commandes ?? []).filter((c) => c.resteAEnlever > 0 || c.id === form.getFieldValue('commandeId'))
              .map((c) => ({ value: c.id, label: `${c.numero} — reste ${tonnes(c.resteAEnlever)}` }))} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="camionId" label="Camion de la flotte" tooltip="Laisser vide pour un camion externe">
          <Select allowClear showSearch optionFilterProp="label" options={camions} onChange={onCamion} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="plaqueTete" label="Plaque tête" rules={[{ required: !camionId, message: 'Plaque obligatoire' }]}>
          <Input disabled={!!camionId} />
        </Form.Item>
      </Col>
      <Col span={8}>
        <Form.Item name="plaqueRemorque" label="Plaque remorque"><Input /></Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="lieuChargement" label="Lieu du chargement"><Input /></Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="destination" label="Destination"><Input /></Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="chauffeurNom" label="Nom du chauffeur"><Input /></Form.Item>
      </Col>
      <Col span={12}>
        <Form.Item name="prixTransportTonne" label="Prix de transport par tonne"><MoneyInput /></Form.Item>
      </Col>
    </Row>
  );
}

export default function Chargements() {
  return (
    <CrudPage<ChargementRow>
      title="Bons de chargement"
      endpoint="/ventes/chargements"
      module="vente"
      entityLabel="bon de chargement"
      periodic
      dateFields={['dateChargement']}
      defaults={() => ({ dateChargement: dayjs(), lieuChargement: 'CIMTOGO Lomé' })}
      toForm={(c) => ({ ...c, commandeId: c.commande.id, camionId: c.camion?.id })}
      searchText={(c) => `${c.numero} ${c.commande.label} ${c.plaqueTete} ${c.destination ?? ''} ${c.chauffeurNom ?? ''}`}
      form={() => <ChargementForm />}
      csv={[
        { title: 'Date', value: (r) => date(r.dateChargement) },
        { title: 'Numéro', value: (r) => r.numero },
        { title: 'Commande', value: (r) => r.commande.label },
        { title: 'Plaque tête', value: (r) => r.plaqueTete },
        { title: 'Plaque remorque', value: (r) => r.plaqueRemorque },
        { title: 'Lieu', value: (r) => r.lieuChargement },
        { title: 'Destination', value: (r) => r.destination },
        { title: 'Chauffeur', value: (r) => r.chauffeurNom },
        { title: 'Prix transport / t', value: (r) => r.prixTransportTonne },
      ]}
      columns={[
        { title: 'Date', dataIndex: 'dateChargement', render: date },
        { title: 'Numéro', dataIndex: 'numero', render: (v) => <strong>{v}</strong> },
        { title: 'Commande', dataIndex: ['commande', 'label'] },
        { title: 'Plaques (tête / remorque)', key: 'pl', render: (_, r) => `${r.plaqueTete}${r.plaqueRemorque ? ' / ' + r.plaqueRemorque : ''}` },
        { title: 'Lieu', dataIndex: 'lieuChargement' },
        { title: 'Destination', dataIndex: 'destination' },
        { title: 'Chauffeur', dataIndex: 'chauffeurNom' },
        { title: 'Transport / t', dataIndex: 'prixTransportTonne', align: 'right', render: (v) => <Money value={v} /> },
        { title: 'Enlevé', dataIndex: 'quantiteEnlevee', align: 'right', render: (v) => <span className="num">{tonnes(v)}</span> },
      ]}
    />
  );
}
