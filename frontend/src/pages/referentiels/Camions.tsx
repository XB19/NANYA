import { Col, Form, Input, InputNumber, Row, Switch, Tag } from 'antd';
import CrudPage from '../../components/CrudPage';
import { useOptions } from '../../hooks/useApi';
import { Select } from 'antd';

interface Camion {
  id: number;
  plaqueTete: string;
  plaqueRemorque?: string;
  marque?: string;
  modele?: string;
  capaciteTonnes?: number;
  chauffeurAttitre?: string;
  actif: boolean;
  observations?: string;
}

function CamionForm() {
  const chauffeurs = useOptions('chauffeurs');
  return (
    <Row gutter={16}>
      <Col span={12}><Form.Item name="plaqueTete" label="Plaque de la tête" rules={[{ required: true }]}><Input style={{ textTransform: 'uppercase' }} /></Form.Item></Col>
      <Col span={12}><Form.Item name="plaqueRemorque" label="Plaque de la remorque"><Input style={{ textTransform: 'uppercase' }} /></Form.Item></Col>
      <Col span={8}><Form.Item name="marque" label="Marque"><Input /></Form.Item></Col>
      <Col span={8}><Form.Item name="modele" label="Modèle"><Input /></Form.Item></Col>
      <Col span={8}><Form.Item name="capaciteTonnes" label="Capacité"><InputNumber min={0} addonAfter="t" style={{ width: '100%' }} /></Form.Item></Col>
      <Col span={16}>
        <Form.Item name="chauffeurAttitre" label="Chauffeur attitré">
          <Select allowClear showSearch options={chauffeurs.map((c) => ({ value: c.raw.nomComplet as string, label: c.label }))} />
        </Form.Item>
      </Col>
      <Col span={8}><Form.Item name="actif" label="En service" valuePropName="checked"><Switch /></Form.Item></Col>
      <Col span={24}><Form.Item name="observations" label="Observations"><Input.TextArea rows={2} /></Form.Item></Col>
    </Row>
  );
}

export default function Camions() {
  return (
    <CrudPage<Camion>
      title="Camions"
      subtitle="Parc de véhicules (tête et remorque)"
      endpoint="/camions"
      module="transport"
      entityLabel="camion"
      defaults={() => ({ actif: true })}
      searchText={(c) => `${c.plaqueTete} ${c.plaqueRemorque ?? ''} ${c.marque ?? ''} ${c.chauffeurAttitre ?? ''}`}
      form={() => <CamionForm />}
      csv={[
        { title: 'Plaque tête', value: (c) => c.plaqueTete },
        { title: 'Plaque remorque', value: (c) => c.plaqueRemorque },
        { title: 'Marque', value: (c) => c.marque },
        { title: 'Modèle', value: (c) => c.modele },
        { title: 'Capacité (t)', value: (c) => c.capaciteTonnes },
        { title: 'Chauffeur', value: (c) => c.chauffeurAttitre },
      ]}
      columns={[
        { title: 'Plaque tête', dataIndex: 'plaqueTete', render: (v) => <strong>{v}</strong> },
        { title: 'Plaque remorque', dataIndex: 'plaqueRemorque' },
        { title: 'Marque / modèle', key: 'm', render: (_, c) => [c.marque, c.modele].filter(Boolean).join(' ') || '—' },
        { title: 'Capacité', dataIndex: 'capaciteTonnes', render: (v) => (v ? `${v} t` : '—') },
        { title: 'Chauffeur attitré', dataIndex: 'chauffeurAttitre' },
        { title: 'Statut', dataIndex: 'actif', render: (a) => (a ? <Tag color="green">En service</Tag> : <Tag>Hors service</Tag>) },
      ]}
    />
  );
}
