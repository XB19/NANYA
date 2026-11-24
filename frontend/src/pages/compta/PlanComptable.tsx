import { Col, Form, Input, Row, Switch, Tag } from 'antd';
import CrudPage from '../../components/CrudPage';
import type { Compte } from '../../api/types';

const CLASSES: Record<number, string> = {
  1: 'Ressources durables', 2: 'Actif immobilisé', 3: 'Stocks', 4: 'Tiers', 5: 'Trésorerie', 6: 'Charges', 7: 'Produits', 8: 'Autres',
};

export default function PlanComptable() {
  return (
    <CrudPage<Compte>
      title="Plan comptable"
      subtitle="Plan SYSCOHADA simplifié, adaptable à votre activité"
      endpoint="/compta/comptes"
      module="compta"
      entityLabel="compte"
      defaults={() => ({ actif: true })}
      searchText={(c) => `${c.numero} ${c.libelle}`}
      form={() => (
        <Row gutter={16}>
          <Col span={8}>
            <Form.Item name="numero" label="Numéro" rules={[{ required: true }, { pattern: /^[1-9][0-9]{1,9}$/, message: 'Chiffres uniquement' }]}>
              <Input />
            </Form.Item>
          </Col>
          <Col span={16}><Form.Item name="libelle" label="Intitulé" rules={[{ required: true }]}><Input /></Form.Item></Col>
          <Col span={8}><Form.Item name="actif" label="Actif" valuePropName="checked"><Switch /></Form.Item></Col>
        </Row>
      )}
      csv={[{ title: 'Numéro', value: (c) => c.numero }, { title: 'Intitulé', value: (c) => c.libelle }]}
      columns={[
        { title: 'Numéro', dataIndex: 'numero', width: 120, render: (v) => <strong>{v}</strong> },
        { title: 'Intitulé', dataIndex: 'libelle' },
        {
          title: 'Classe', dataIndex: 'classe', render: (c) => <Tag>{c} — {CLASSES[c]}</Tag>,
          filters: Object.entries(CLASSES).map(([value, text]) => ({ value: Number(value), text })), onFilter: (v, r) => r.classe === v,
        },
        { title: 'Statut', dataIndex: 'actif', render: (a) => a ? <Tag color="green">Actif</Tag> : <Tag>Inactif</Tag> },
      ]}
    />
  );
}
