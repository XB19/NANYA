import { useMemo, useState, type ReactNode } from 'react';
import { App, Button, Card, Form, Input, Modal, Popconfirm, Space, Table, Tooltip, type FormInstance } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { DeleteOutlined, DownloadOutlined, EditOutlined, PlusOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { api, errorMessage } from '../api/client';
import { useAuth, type Module } from '../auth/AuthContext';
import { useApi } from '../hooks/useApi';
import { exportCsv, type CsvColumn } from '../utils/exportCsv';
import PageHeader from './PageHeader';
import MonthFilter, { currentMonth } from './MonthFilter';

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface CrudPageProps<T extends { id: number }> {
  title: string;
  subtitle?: ReactNode;
  endpoint: string;
  module: Module;
  entityLabel: string;
  columns: ColumnsType<T>;
  form: (form: FormInstance, editing: T | null) => ReactNode;
  periodic?: boolean;
  dateFields?: string[];
  toForm?: (row: T) => Record<string, any>;
  toRequest?: (values: Record<string, any>) => Record<string, any>;
  defaults?: () => Record<string, any>;
  modalWidth?: number;
  searchText?: (row: T) => string;
  csv?: CsvColumn<T>[];
  summary?: (rows: T[]) => ReactNode;
  tableSummary?: (rows: readonly T[]) => ReactNode;
  rowActions?: (row: T, reload: () => void) => ReactNode;
  canEdit?: (row: T) => boolean;
  canDelete?: (row: T) => boolean;
  extraToolbar?: ReactNode;
}

export default function CrudPage<T extends { id: number }>(p: CrudPageProps<T>) {
  const { message } = App.useApp();
  const { can } = useAuth();
  const writable = can(p.module);
  const [mois, setMois] = useState(currentMonth());
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<T | null>(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const { data, loading, reload } = useApi<T[]>(p.endpoint, p.periodic ? { mois } : undefined, []);
  const rows = useMemo(() => {
    const list = data ?? [];
    if (!q.trim() || !p.searchText) return list;
    const needle = q.trim().toLowerCase();
    return list.filter((r) => p.searchText!(r).toLowerCase().includes(needle));
  }, [data, q, p.searchText]);

  const openForm = (row: T | null) => {
    setEditing(row);
    form.resetFields();
    if (row) {
      const values: Record<string, any> = p.toForm ? p.toForm(row) : { ...row };
      (p.dateFields ?? []).forEach((f) => {
        if (values[f]) values[f] = dayjs(values[f]);
      });
      form.setFieldsValue(values);
    } else {
      form.setFieldsValue(p.defaults ? p.defaults() : {});
    }
    setOpen(true);
  };

  const submit = async () => {
    const raw = await form.validateFields();
    const values: Record<string, any> = { ...raw };
    (p.dateFields ?? []).forEach((f) => {
      values[f] = values[f] ? dayjs(values[f]).format('YYYY-MM-DD') : null;
    });
    const body = p.toRequest ? p.toRequest(values) : values;
    setSaving(true);
    try {
      if (editing) await api.put(`${p.endpoint}/${editing.id}`, body);
      else await api.post(p.endpoint, body);
      message.success(editing ? 'Modifications enregistrées' : `${capitalize(p.entityLabel)} enregistré(e)`);
      setOpen(false);
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: T) => {
    try {
      await api.delete(`${p.endpoint}/${row.id}`);
      message.success('Suppression effectuée');
      reload();
    } catch (e) {
      message.error(errorMessage(e));
    }
  };

  const actionsCol: ColumnsType<T> =
    writable || p.rowActions
      ? [{
          title: '',
          key: '__actions',
          width: 96,
          align: 'right',
          render: (_, row) => (
            <Space size={2}>
              {p.rowActions?.(row, reload)}
              {writable && (p.canEdit?.(row) ?? true) && (
                <Tooltip title="Modifier">
                  <Button type="text" icon={<EditOutlined />} onClick={() => openForm(row)} />
                </Tooltip>
              )}
              {writable && (p.canDelete?.(row) ?? true) && (
                <Popconfirm title="Supprimer cet élément ?" okText="Supprimer" okButtonProps={{ danger: true }}
                  cancelText="Annuler" onConfirm={() => remove(row)}>
                  <Tooltip title="Supprimer"><Button type="text" danger icon={<DeleteOutlined />} /></Tooltip>
                </Popconfirm>
              )}
            </Space>
          ),
        }]
      : [];

  return (
    <>
      <PageHeader
        title={p.title}
        subtitle={p.subtitle}
        extra={
          <>
            {p.periodic && <MonthFilter value={mois} onChange={setMois} />}
            {p.extraToolbar}
            <Tooltip title="Actualiser"><Button icon={<ReloadOutlined />} onClick={reload} /></Tooltip>
            {p.csv && (
              <Button icon={<DownloadOutlined />}
                onClick={() => exportCsv(`${p.title}${p.periodic ? '-' + mois : ''}`, p.csv!, rows)}>
                Exporter
              </Button>
            )}
            {writable && (
              <Button type="primary" icon={<PlusOutlined />} onClick={() => openForm(null)}>
                Nouveau
              </Button>
            )}
          </>
        }
      />
      {p.summary?.(rows)}
      <Card bordered={false} styles={{ body: { padding: 0 } }}>
        {p.searchText && (
          <div style={{ padding: 12, borderBottom: '1px solid #f0f0f0' }}>
            <Input allowClear prefix={<SearchOutlined />} placeholder="Rechercher..." value={q}
              onChange={(e) => setQ(e.target.value)} style={{ maxWidth: 320 }} />
          </div>
        )}
        <Table<T>
          rowKey="id"
          size="middle"
          loading={loading}
          dataSource={rows}
          columns={[...p.columns, ...actionsCol]}
          scroll={{ x: 'max-content' }}
          pagination={{ pageSize: 20, showSizeChanger: true, showTotal: (t) => `${t} élément(s)` }}
          summary={p.tableSummary && rows.length ? p.tableSummary : undefined}
        />
      </Card>
      <Modal
        title={editing ? `Modifier ${p.entityLabel}` : `Nouveau : ${p.entityLabel}`}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={submit}
        okText="Enregistrer"
        cancelText="Annuler"
        confirmLoading={saving}
        width={p.modalWidth ?? 640}
        destroyOnClose
        maskClosable={false}
      >
        <Form form={form} layout="vertical" style={{ marginTop: 12 }}>
          {p.form(form, editing)}
        </Form>
      </Modal>
    </>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
