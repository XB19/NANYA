import { Col, Form, Input, Row, Switch, Tag } from 'antd';
import CrudPage from '../../components/CrudPage';

interface Client { id: number; nom: string; telephone?: string; region?: string; adresse?: string; ifu?: string; actif: boolean }

export default function Clients() {
  return (
    <CrudPage<Client>
      title="Clients"
      endpoint="/clients"
      module="referentiel"
      entityLabel="client"
      defaults={() => ({ actif: true })}
      searchText={(c) => `${c.nom} ${c.telephone ?? ''} ${c.region ?? ''}`}
      form={() => (
        <Row gutter={16}>
          <Col span={16}><Form.Item name="nom" label="Nom / raison sociale" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col span={8}><Form.Item name="telephone" label="Téléphone"><Input /></Form.Item></Col>
          <Col span={8}><Form.Item name="region" label="Région"><Input /></Form.Item></Col>
          <Col span={8}><Form.Item name="ifu" label="IFU / NIF"><Input /></Form.Item></Col>
          <Col span={8}><Form.Item name="actif" label="Actif" valuePropName="checked"><Switch /></Form.Item></Col>
          <Col span={24}><Form.Item name="adresse" label="Adresse"><Input /></Form.Item></Col>
        </Row>
      )}
      csv={[
        { title: 'Nom', value: (c) => c.nom },
        { title: 'Téléphone', value: (c) => c.telephone },
        { title: 'Région', value: (c) => c.region },
        { title: 'Adresse', value: (c) => c.adresse },
      ]}
      columns={[
        { title: 'Nom', dataIndex: 'nom', render: (v) => <strong>{v}</strong> },
        { title: 'Téléphone', dataIndex: 'telephone' },
        { title: 'Région', dataIndex: 'region' },
        { title: 'Adresse', dataIndex: 'adresse' },
        { title: 'IFU', dataIndex: 'ifu' },
        { title: 'Statut', dataIndex: 'actif', render: (a) => (a ? <Tag color="green">Actif</Tag> : <Tag>Inactif</Tag>) },
      ]}
    />
  );
}
