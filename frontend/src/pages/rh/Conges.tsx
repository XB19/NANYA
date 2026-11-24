import { App, Button, Col, DatePicker, Form, Input, Popconfirm, Row, Select, Space, Tag, Tooltip } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import CrudPage from '../../components/CrudPage';
import { useOptions } from '../../hooks/useApi';
import { api, errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import { date } from '../../utils/format';
import { STATUT_CONGE, TYPE_CONGE, opts } from '../../utils/labels';

interface Conge {
  id: number;
  employeId: number;
  employeNom: string;
  employeMatricule: string;
  type: string;
  dateDebut: string;
  dateFin: string;
  nombreJours: number;
  motif?: string;
  statut: 'EN_ATTENTE' | 'APPROUVE' | 'REFUSE';
  decisionPar?: string;
  commentaireDecision?: string;
}

function CongeForm() {
  const employes = useOptions('employes');
  return (
    <Row gutter={16}>
      <Col span={24}><Form.Item name="employeId" label="Employé" rules={[{ required: true }]}><Select showSearch optionFilterProp="label" options={employes} /></Form.Item></Col>
      <Col span={8}><Form.Item name="type" label="Type" rules={[{ required: true }]}><Select options={opts(TYPE_CONGE)} /></Form.Item></Col>
      <Col span={8}><Form.Item name="dateDebut" label="Du" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
      <Col span={8}><Form.Item name="dateFin" label="Au" rules={[{ required: true }]}><DatePicker format="DD/MM/YYYY" style={{ width: '100%' }} /></Form.Item></Col>
      <Col span={24}><Form.Item name="motif" label="Motif"><Input.TextArea rows={2} /></Form.Item></Col>
    </Row>
  );
}

export default function Conges() {
  const { message } = App.useApp();
  const { can } = useAuth();

  const decider = async (c: Conge, statut: 'APPROUVE' | 'REFUSE', reload: () => void) => {
    try {
      await api.post(`/conges/${c.id}/decision`, { statut });
      message.success(statut === 'APPROUVE' ? 'Congé approuvé' : 'Congé refusé');
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    }
  };

  return (
    <CrudPage<Conge>
      title="Congés et absences"
      subtitle="Les congés sans solde et absences approuvés sont déduits automatiquement de la paie"
      endpoint="/conges"
      module="rh"
      entityLabel="congé"
      dateFields={['dateDebut', 'dateFin']}
      defaults={() => ({ type: 'ANNUEL', dateDebut: dayjs(), dateFin: dayjs().add(1, 'week') })}
      searchText={(c) => `${c.employeNom} ${c.employeMatricule} ${TYPE_CONGE[c.type]}`}
      canEdit={(c) => c.statut === 'EN_ATTENTE'}
      canDelete={(c) => c.statut !== 'APPROUVE'}
      form={() => <CongeForm />}
      rowActions={(c, reload) => can('validation') && c.statut === 'EN_ATTENTE' && (
        <Space size={2}>
          <Tooltip title="Approuver"><Button type="text" style={{ color: '#1f9d55' }} icon={<CheckOutlined />} onClick={() => decider(c, 'APPROUVE', reload)} /></Tooltip>
          <Popconfirm title="Refuser cette demande ?" okText="Refuser" cancelText="Annuler" onConfirm={() => decider(c, 'REFUSE', reload)}>
            <Tooltip title="Refuser"><Button type="text" danger icon={<CloseOutlined />} /></Tooltip>
          </Popconfirm>
        </Space>
      )}
      columns={[
        { title: 'Employé', dataIndex: 'employeNom', render: (v, c) => <span><strong>{v}</strong> <small style={{ color: '#94a3b8' }}>{c.employeMatricule}</small></span> },
        { title: 'Type', dataIndex: 'type', render: (t) => TYPE_CONGE[t] },
        { title: 'Du', dataIndex: 'dateDebut', render: date },
        { title: 'Au', dataIndex: 'dateFin', render: date },
        { title: 'Jours', dataIndex: 'nombreJours', align: 'center' },
        { title: 'Motif', dataIndex: 'motif', ellipsis: true },
        {
          title: 'Statut', dataIndex: 'statut',
          filters: Object.entries(STATUT_CONGE).map(([value, s]) => ({ value, text: s.label })), onFilter: (v, r) => r.statut === v,
          render: (s, c) => <Tooltip title={c.decisionPar ? `Décision : ${c.decisionPar}` : undefined}><Tag color={STATUT_CONGE[s].color}>{STATUT_CONGE[s].label}</Tag></Tooltip>,
        },
      ]}
    />
  );
}
