import { Col, Form, Input, Row, Switch, Tag } from 'antd';
import CrudPage from '../../components/CrudPage';

interface Intermediaire { id: number; nom: string; telephone?: string; observations?: string; actif: boolean }

export default function Intermediaires() {
  return (
    <CrudPage<Intermediaire>
      title="Intermédiaires"
      subtitle="Apporteurs d'affaires pour les marchandises retour"
      endpoint="/intermediaires"
      module="referentiel"
      entityLabel="intermédiaire"
      defaults={() => ({ actif: true })}
      searchText={(c) => `${c.nom} ${c.telephone ?? ''}`}
      form={() => (
        <Row gutter={16}>
          <Col span={14}><Form.Item name="nom" label="Nom" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col span={10}><Form.Item name="telephone" label="Numéro de téléphone"><Input /></Form.Item></Col>
          <Col span={18}><Form.Item name="observations" label="Observations"><Input /></Form.Item></Col>
          <Col span={6}><Form.Item name="actif" label="Actif" valuePropName="checked"><Switch /></Form.Item></Col>
        </Row>
      )}
      columns={[
        { title: 'Nom', dataIndex: 'nom', render: (v) => <strong>{v}</strong> },
        { title: 'Téléphone', dataIndex: 'telephone' },
        { title: 'Observations', dataIndex: 'observations' },
        { title: 'Statut', dataIndex: 'actif', render: (a) => (a ? <Tag color="green">Actif</Tag> : <Tag>Inactif</Tag>) },
      ]}
    />
  );
}
