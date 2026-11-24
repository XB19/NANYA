import { useState } from 'react';
import { App, Alert, Button, Card, Col, DatePicker, Form, Input, Modal, Popconfirm, Row, Select, Space, Table, Tag } from 'antd';
import { DeleteOutlined, EditOutlined, LockOutlined, PlusOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import MonthFilter, { currentMonth } from '../../components/MonthFilter';
import Money from '../../components/Money';
import { MoneyInput } from '../../components/fields';
import { useApi, useOptions } from '../../hooks/useApi';
import { api, errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { date, fcfa, sum } from '../../utils/format';
import { JOURNAL, opts, sourceLabel } from '../../utils/labels';

interface Ligne { id?: number; compte: string; compteLibelle?: string; libelle?: string; debit: number; credit: number }
interface Ecriture {
  id: number;
  dateEcriture: string;
  journal: string;
  numeroPiece?: string;
  libelle: string;
  source: string;
  totalDebit: number;
  totalCredit: number;
  lignes: Ligne[];
  createdBy?: string;
}

export default function Ecritures() {
  const { message } = App.useApp();
  const { can } = useAuth();
  const writable = can('compta');
  const comptes = useOptions('comptes');
  const [mois, setMois] = useState(currentMonth());
  const [journal, setJournal] = useState<string | undefined>();
  const { data, loading, reload } = useApi<Ecriture[]>('/compta/ecritures', { mois, journal }, []);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Ecriture | null>(null);
  const [form] = Form.useForm();
  const lignes: Ligne[] = Form.useWatch('lignes', form) ?? [];
  const td = sum(lignes, (l) => l?.debit);
  const tc = sum(lignes, (l) => l?.credit);

  const ouvrir = (e: Ecriture | null) => {
    setEditing(e);
    form.resetFields();
    form.setFieldsValue(e
      ? { ...e, dateEcriture: dayjs(e.dateEcriture), lignes: e.lignes.map((l) => ({ ...l, debit: l.debit || null, credit: l.credit || null })) }
      : { dateEcriture: dayjs(), journal: 'OD', lignes: [{}, {}] });
    setOpen(true);
  };

  const enregistrer = async () => {
    const v = await form.validateFields();
    const body = { ...v, dateEcriture: v.dateEcriture.format('YYYY-MM-DD') };
    try {
      if (editing) await api.put(`/compta/ecritures/${editing.id}`, body);
      else await api.post('/compta/ecritures', body);
      message.success('Écriture enregistrée');
      setOpen(false);
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader title="Journal des écritures" subtitle="Écritures manuelles et écritures générées par les modules (verrouillées)"
        extra={<>
          <Select allowClear placeholder="Tous les journaux" style={{ width: 200 }} value={journal} onChange={setJournal} options={opts(JOURNAL)} />
          <MonthFilter value={mois} onChange={setMois} />
          {writable && <Button type="primary" icon={<PlusOutlined />} onClick={() => ouvrir(null)}>Nouvelle écriture</Button>}
        </>} />
      <Card bordered={false} styles={{ body: { padding: 0 } }}>
        <Table<Ecriture> rowKey="id" loading={loading} dataSource={data ?? []} pagination={{ pageSize: 25 }}
          expandable={{
            expandedRowRender: (e) => (
              <Table<Ligne> size="small" pagination={false} rowKey={(l) => `${l.id}`} dataSource={e.lignes}
                columns={[
                  { title: 'Compte', dataIndex: 'compte', width: 90, render: (c) => <Tag>{c}</Tag> },
                  { title: 'Intitulé du compte', dataIndex: 'compteLibelle' },
                  { title: 'Libellé', dataIndex: 'libelle' },
                  { title: 'Débit', dataIndex: 'debit', align: 'right', render: (v) => v ? <Money value={v} /> : '' },
                  { title: 'Crédit', dataIndex: 'credit', align: 'right', render: (v) => v ? <Money value={v} /> : '' },
                ]} />
            ),
          }}
          columns={[
            { title: 'Date', dataIndex: 'dateEcriture', render: date },
            { title: 'Journal', dataIndex: 'journal', render: (j) => <Tag color="blue">{JOURNAL[j]}</Tag> },
            { title: 'Pièce', dataIndex: 'numeroPiece' },
            { title: 'Libellé', dataIndex: 'libelle' },
            { title: 'Origine', dataIndex: 'source', render: (s) => s === 'MANUEL' ? 'Saisie manuelle' : <Tag icon={<LockOutlined />}>{sourceLabel(s)}</Tag> },
            { title: 'Montant', dataIndex: 'totalDebit', align: 'right', render: (v) => <Money value={v} strong /> },
            {
              title: '', key: 'a', align: 'right',
              render: (_, e) => writable && e.source === 'MANUEL' && (
                <Space size={2}>
                  <Button type="text" icon={<EditOutlined />} onClick={() => ouvrir(e)} />
                  <Popconfirm title="Supprimer cette écriture ?" okText="Supprimer" cancelText="Annuler" okButtonProps={{ danger: true }}
                    onConfirm={async () => {
                      try { await api.delete(`/compta/ecritures/${e.id}`); message.success('Écriture supprimée'); reload(); } catch (err) { message.error(errorMessage(err)); }
                    }}>
                    <Button type="text" danger icon={<DeleteOutlined />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]} />
      </Card>

      <Modal open={open} width={980} title={editing ? "Modifier l'écriture" : 'Nouvelle écriture'} onCancel={() => setOpen(false)}
        onOk={enregistrer} okText="Enregistrer" cancelText="Annuler" destroyOnClose okButtonProps={{ disabled: td !== tc || td === 0 }}>
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={16}>
            <Col span={6}><Form.Item name="dateEcriture" label="Date" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={6}><Form.Item name="journal" label="Journal" rules={[{ required: true }]}><Select options={opts(JOURNAL)} /></Form.Item></Col>
            <Col span={4}><Form.Item name="numeroPiece" label="N° pièce"><Input /></Form.Item></Col>
            <Col span={8}><Form.Item name="libelle" label="Libellé" rules={[{ required: true }]}><Input /></Form.Item></Col>
          </Row>
          <Form.List name="lignes">
            {(fields, { add, remove }) => (
              <>
                {fields.map((f) => (
                  <Space key={f.key} align="start" style={{ display: 'flex' }}>
                    <Form.Item name={[f.name, 'compte']} rules={[{ required: true, message: 'Compte' }]} style={{ width: 300 }}>
                      <Select showSearch optionFilterProp="label" options={comptes} placeholder="Compte" />
                    </Form.Item>
                    <Form.Item name={[f.name, 'libelle']} style={{ width: 220 }}><Input placeholder="Libellé (facultatif)" /></Form.Item>
                    <Form.Item name={[f.name, 'debit']} style={{ width: 160 }}><MoneyInput placeholder="Débit" addonAfter={null} /></Form.Item>
                    <Form.Item name={[f.name, 'credit']} style={{ width: 160 }}><MoneyInput placeholder="Crédit" addonAfter={null} /></Form.Item>
                    <Button type="text" danger icon={<DeleteOutlined />} onClick={() => remove(f.name)} disabled={fields.length <= 2} />
                  </Space>
                ))}
                <Button type="dashed" icon={<PlusOutlined />} onClick={() => add({})}>Ajouter une ligne</Button>
              </>
            )}
          </Form.List>
          <Alert style={{ marginTop: 16 }} type={td === tc && td > 0 ? 'success' : 'warning'} showIcon
            message={`Total débit : ${fcfa(td)} — Total crédit : ${fcfa(tc)}${td !== tc ? ` — écart ${fcfa(Math.abs(td - tc))}` : ' — écriture équilibrée'}`} />
        </Form>
      </Modal>
    </>
  );
}
