import { useState } from 'react';
import { App, Button, Card, Col, DatePicker, Dropdown, Form, Input, InputNumber, Modal, Radio, Row, Space, Table, Tag, Tooltip } from 'antd';
import { CheckCircleOutlined, DownloadOutlined, EditOutlined, FileTextOutlined, MoreOutlined, PrinterOutlined, SyncOutlined, WalletOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import PageHeader from '../../components/PageHeader';
import MonthFilter, { currentMonth } from '../../components/MonthFilter';
import StatCard from '../../components/StatCard';
import Money from '../../components/Money';
import { MoneyInput } from '../../components/fields';
import { useApi } from '../../hooks/useApi';
import { api, errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import type { Bulletin } from '../../api/types';
import { fcfa, moisLabel, sum } from '../../utils/format';
import { COMPTE_TRESO, STATUT_BULLETIN, opts } from '../../utils/labels';
import { exportCsv } from '../../utils/exportCsv';
import BulletinView from './BulletinView';

export default function Paie() {
  const { message, modal } = App.useApp();
  const { can } = useAuth();
  const rh = can('rh');
  const treso = can('tresorerie');
  const [mois, setMois] = useState(currentMonth());
  const { data, loading, reload } = useApi<Bulletin[]>('/paie', { mois }, []);
  const rows = data ?? [];
  const [edit, setEdit] = useState<Bulletin | null>(null);
  const [payer, setPayer] = useState<Bulletin | null>(null);
  const [voir, setVoir] = useState<Bulletin | null>(null);
  const [form] = Form.useForm();
  const [payForm] = Form.useForm();

  const call = async (fn: () => Promise<unknown>, ok: string) => {
    try {
      await fn();
      message.success(ok);
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    }
  };

  const generer = () => call(() => api.post('/paie/generer', null, { params: { mois } }), 'Bulletins générés / recalculés');
  const validerTout = () => modal.confirm({
    title: `Valider tous les bulletins de ${moisLabel(mois)} ?`,
    content: 'Les écritures de paie seront passées en comptabilité. Les bulletins validés ne sont plus modifiables.',
    okText: 'Valider', cancelText: 'Annuler',
    onOk: () => call(() => api.post('/paie/valider-mois', null, { params: { mois } }), 'Paie du mois validée'),
  });

  const saveEdit = async () => {
    const v = await form.validateFields();
    await call(() => api.put(`/paie/${edit!.id}`, v), 'Bulletin mis à jour');
    setEdit(null);
  };

  const savePay = async () => {
    const v = await payForm.validateFields();
    await call(() => api.post(`/paie/${payer!.id}/payer`, { datePaiement: v.datePaiement.format('YYYY-MM-DD'), via: v.via }), 'Paiement enregistré');
    setPayer(null);
  };

  const brouillons = rows.filter((b) => b.statut === 'BROUILLON').length;

  return (
    <>
      <PageHeader title="Paie" subtitle={`Bulletins de salaire — ${moisLabel(mois)}`}
        extra={<>
          <MonthFilter value={mois} onChange={setMois} />
          <Button icon={<DownloadOutlined />} onClick={() => exportCsv(`livre-de-paie-${mois}`, [
            { title: 'Matricule', value: (b: Bulletin) => b.matricule },
            { title: 'Employé', value: (b) => b.employeNom },
            { title: 'Base', value: (b) => b.salaireBase },
            { title: 'Primes', value: (b) => b.primes },
            { title: 'Heures sup.', value: (b) => b.heuresSupplementaires },
            { title: 'Indemnités', value: (b) => b.indemnites },
            { title: 'Brut', value: (b) => b.salaireBrut },
            { title: 'CNSS salarié', value: (b) => b.cnssSalarie },
            { title: 'Impôt', value: (b) => b.impotSurSalaire },
            { title: 'Avances', value: (b) => b.avances },
            { title: 'Autres retenues', value: (b) => b.autresRetenues },
            { title: 'Net à payer', value: (b) => b.netAPayer },
            { title: 'CNSS patronale', value: (b) => b.cnssPatronale },
            { title: 'Statut', value: (b) => STATUT_BULLETIN[b.statut].label },
          ], rows)}>Livre de paie</Button>
          {rh && <Button icon={<SyncOutlined />} onClick={generer}>Générer / recalculer</Button>}
          {rh && <Button type="primary" icon={<CheckCircleOutlined />} disabled={!brouillons} onClick={validerTout}>Valider le mois</Button>}
        </>} />

      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Bulletins" value={rows.length} sub={`${brouillons} brouillon(s) · ${rows.filter((b) => b.statut === 'PAYE').length} payé(s)`} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Masse salariale brute" value={fcfa(sum(rows, (b) => b.salaireBrut))} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Net à payer" color="#2e9a7e" value={fcfa(sum(rows, (b) => b.netAPayer))} /></Col>
        <Col xs={12} xl={6}><StatCard loading={loading} label="Charges CNSS (sal. + pat.)" color="#d97706" value={fcfa(sum(rows, (b) => b.cnssSalarie + b.cnssPatronale))} /></Col>
      </Row>

      <Card bordered={false} styles={{ body: { padding: 0 } }}>
        <Table<Bulletin> rowKey="id" loading={loading} dataSource={rows} pagination={false} scroll={{ x: 'max-content' }}
          locale={{ emptyText: rh ? 'Aucun bulletin : cliquez sur « Générer / recalculer »' : 'Aucun bulletin pour ce mois' }}
          columns={[
            { title: 'Employé', dataIndex: 'employeNom', fixed: 'left', render: (v, b) => <span><strong>{v}</strong><br /><small style={{ color: '#94a3b8' }}>{b.matricule} · {b.poste}</small></span> },
            { title: 'Base', dataIndex: 'salaireBase', align: 'right', render: (v, b) => <Tooltip title={b.joursAbsence ? `${b.joursAbsence} jour(s) d'absence déduit(s)` : undefined}><span><Money value={v} />{b.joursAbsence ? ' *' : ''}</span></Tooltip> },
            { title: 'Primes & ind.', key: 'p', align: 'right', render: (_, b) => <Money value={b.primes + b.heuresSupplementaires + b.indemnites} /> },
            { title: 'Brut', dataIndex: 'salaireBrut', align: 'right', render: (v) => <Money value={v} strong /> },
            { title: 'CNSS', dataIndex: 'cnssSalarie', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Impôt', dataIndex: 'impotSurSalaire', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Avances', dataIndex: 'avances', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Autres ret.', dataIndex: 'autresRetenues', align: 'right', render: (v) => <Money value={v} /> },
            { title: 'Net à payer', dataIndex: 'netAPayer', align: 'right', render: (v) => <Money value={v} strong signed /> },
            { title: 'Statut', dataIndex: 'statut', render: (s, b) => <Tooltip title={b.payeVia ? `Payé par ${COMPTE_TRESO[b.payeVia]}` : undefined}><Tag color={STATUT_BULLETIN[s].color}>{STATUT_BULLETIN[s].label}</Tag></Tooltip> },
            {
              title: '', key: 'a', fixed: 'right', align: 'right',
              render: (_, b) => (
                <Space size={2}>
                  <Tooltip title="Voir / imprimer"><Button type="text" icon={<FileTextOutlined />} onClick={() => setVoir(b)} /></Tooltip>
                  {rh && b.statut === 'BROUILLON' && <Tooltip title="Éléments variables"><Button type="text" icon={<EditOutlined />} onClick={() => { setEdit(b); form.setFieldsValue(b); }} /></Tooltip>}
                  {treso && b.statut === 'VALIDE' && <Tooltip title="Payer"><Button type="text" style={{ color: '#2e9a7e' }} icon={<WalletOutlined />} onClick={() => { setPayer(b); payForm.setFieldsValue({ datePaiement: dayjs(), via: 'BANQUE' }); }} /></Tooltip>}
                  {rh && (
                    <Dropdown menu={{
                      items: [
                        { key: 'v', label: 'Valider', disabled: b.statut !== 'BROUILLON', onClick: () => call(() => api.post(`/paie/${b.id}/valider`), 'Bulletin validé') },
                        { key: 'a', label: b.statut === 'PAYE' ? 'Annuler le paiement' : 'Repasser en brouillon', disabled: b.statut === 'BROUILLON',
                          onClick: () => call(() => api.post(`/paie/${b.id}/annuler`), 'Opération annulée') },
                        { key: 'd', label: 'Supprimer', danger: true, disabled: b.statut !== 'BROUILLON', onClick: () => call(() => api.delete(`/paie/${b.id}`), 'Bulletin supprimé') },
                      ],
                    }}>
                      <Button type="text" icon={<MoreOutlined />} />
                    </Dropdown>
                  )}
                </Space>
              ),
            },
          ]}
          summary={(r) => r.length === 0 ? null : (
            <Table.Summary.Row>
              <Table.Summary.Cell index={0}>Total</Table.Summary.Cell>
              <Table.Summary.Cell index={1} align="right"><Money value={sum([...r], (b) => b.salaireBase)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={2} align="right"><Money value={sum([...r], (b) => b.primes + b.heuresSupplementaires + b.indemnites)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={3} align="right"><Money value={sum([...r], (b) => b.salaireBrut)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={4} align="right"><Money value={sum([...r], (b) => b.cnssSalarie)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={5} align="right"><Money value={sum([...r], (b) => b.impotSurSalaire)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={6} align="right"><Money value={sum([...r], (b) => b.avances)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={7} align="right"><Money value={sum([...r], (b) => b.autresRetenues)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={8} align="right"><Money value={sum([...r], (b) => b.netAPayer)} /></Table.Summary.Cell>
              <Table.Summary.Cell index={9} colSpan={2} />
            </Table.Summary.Row>
          )} />
      </Card>

      <Modal open={!!edit} title={`Éléments variables — ${edit?.employeNom}`} onCancel={() => setEdit(null)} onOk={saveEdit} okText="Recalculer" cancelText="Annuler" destroyOnClose>
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          <Row gutter={16}>
            <Col span={12}><Form.Item name="primes" label="Primes"><MoneyInput /></Form.Item></Col>
            <Col span={12}><Form.Item name="heuresSupplementaires" label="Heures supplémentaires"><MoneyInput /></Form.Item></Col>
            <Col span={12}><Form.Item name="indemnites" label="Indemnités"><MoneyInput /></Form.Item></Col>
            <Col span={12}><Form.Item name="joursAbsenceForce" label="Jours d'absence non payés" tooltip="Vide : déduits automatiquement des congés sans solde et absences approuvés"><InputNumber min={0} max={30} placeholder={`Auto (${edit?.joursAbsence ?? 0})`} style={{ width: '100%' }} /></Form.Item></Col>
            <Col span={12}><Form.Item name="impotSurSalaire" label="Impôt sur salaire (IRPP)"><MoneyInput /></Form.Item></Col>
            <Col span={12}><Form.Item name="autresRetenues" label="Autres retenues"><MoneyInput /></Form.Item></Col>
            <Col span={24}><Form.Item name="observations" label="Observations"><Input /></Form.Item></Col>
          </Row>
        </Form>
      </Modal>

      <Modal open={!!payer} title={`Paiement — ${payer?.employeNom}`} onCancel={() => setPayer(null)} onOk={savePay} okText="Enregistrer le paiement" cancelText="Annuler" destroyOnClose>
        <p>Net à payer : <strong className="num">{fcfa(payer?.netAPayer)}</strong></p>
        <Form form={payForm} layout="vertical">
          <Form.Item name="datePaiement" label="Date de paiement" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item>
          <Form.Item name="via" label="Payé par" rules={[{ required: true }]}><Radio.Group options={opts(COMPTE_TRESO)} optionType="button" /></Form.Item>
        </Form>
      </Modal>

      <Modal open={!!voir} width={820} onCancel={() => setVoir(null)} destroyOnClose
        footer={[<Button key="c" onClick={() => setVoir(null)}>Fermer</Button>, <Button key="p" type="primary" icon={<PrinterOutlined />} onClick={() => window.print()}>Imprimer</Button>]}>
        {voir && <BulletinView b={voir} />}
      </Modal>
    </>
  );
}
