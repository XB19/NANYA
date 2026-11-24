import { useEffect } from 'react';
import { App, Button, Card, Col, Form, Input, Row } from 'antd';
import { SaveOutlined } from '@ant-design/icons';
import PageHeader from '../../components/PageHeader';
import { MoneyInput } from '../../components/fields';
import { useApi } from '../../hooks/useApi';
import { api, errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';

/** Les clés contiennent des points : on les encode pour antd Form. */
const enc = (k: string) => k.replace(/\./g, '__');
const dec = (k: string) => k.replace(/__/g, '.');

export default function Parametres() {
  const { message } = App.useApp();
  const { can } = useAuth();
  const admin = can('admin');
  const { data, reload } = useApi<Record<string, string>>('/parametres');
  const [form] = Form.useForm();

  useEffect(() => {
    if (data) {
      const v: Record<string, string | number> = {};
      Object.entries(data).forEach(([k, val]) => { v[enc(k)] = k.startsWith('tresorerie.') ? Number(val) || 0 : val; });
      form.setFieldsValue(v);
    }
  }, [data, form]);

  const save = async () => {
    const v = await form.validateFields();
    const body: Record<string, string> = {};
    Object.entries(v).forEach(([k, val]) => { body[dec(k)] = val == null ? '' : String(val); });
    try {
      await api.put('/parametres', body);
      message.success('Paramètres enregistrés');
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    }
  };

  const f = (k: string) => enc(k);

  return (
    <>
      <PageHeader title="Paramètres" subtitle="Informations de l'entreprise, taux de paie et soldes d'ouverture"
        extra={admin && <Button type="primary" icon={<SaveOutlined />} onClick={save}>Enregistrer</Button>} />
      <Form form={form} layout="vertical" disabled={!admin}>
        <Row gutter={16}>
          <Col xs={24} xl={12}>
            <Card title="Entreprise" bordered={false}>
              <Row gutter={16}>
                <Col span={24}><Form.Item name={f('entreprise.nom')} label="Raison sociale"><Input /></Form.Item></Col>
                <Col span={24}><Form.Item name={f('entreprise.adresse')} label="Adresse"><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('entreprise.telephone')} label="Téléphone"><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('entreprise.email')} label="E-mail"><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('entreprise.ifu')} label="IFU / NIF"><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('entreprise.rccm')} label="RCCM"><Input /></Form.Item></Col>
              </Row>
            </Card>
          </Col>
          <Col xs={24} xl={12}>
            <Card title="Paie" bordered={false}>
              <Row gutter={16}>
                <Col span={12}><Form.Item name={f('paie.taux_cnss_salarie')} label="Taux CNSS salarié (%)"><Input /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('paie.taux_cnss_patronal')} label="Taux CNSS patronal (%)"><Input /></Form.Item></Col>
              </Row>
            </Card>
            <Card title="Soldes d'ouverture de trésorerie" bordered={false} style={{ marginTop: 16 }}>
              <Row gutter={16}>
                <Col span={12}><Form.Item name={f('tresorerie.solde_initial_caisse')} label="Caisse"><MoneyInput min={undefined} /></Form.Item></Col>
                <Col span={12}><Form.Item name={f('tresorerie.solde_initial_banque')} label="Banque"><MoneyInput min={undefined} /></Form.Item></Col>
              </Row>
            </Card>
          </Col>
        </Row>
      </Form>
    </>
  );
}
