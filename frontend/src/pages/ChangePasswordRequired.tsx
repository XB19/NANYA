import { useState } from 'react';
import { Alert, Button, Card, Form, Input, Typography } from 'antd';
import { LockOutlined } from '@ant-design/icons';
import { useAuth } from '../auth/AuthContext';
import { api, errorMessage } from '../api/client';

/** Affiché tant que le compte utilise un mot de passe initial ou réinitialisé par l'administrateur. */
export default function ChangePasswordRequired() {
  const { user, refresh, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (v: { ancien: string; nouveau: string }) => {
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/password', { ancien: v.ancien, nouveau: v.nouveau });
      await refresh();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-bg">
      <Card className="login-card" bordered={false}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <img src="/logo.png" alt="Nanya" style={{ width: 110, height: 'auto' }} />
          <Typography.Title level={4} style={{ margin: '8px 0 2px', color: '#1b2a44' }}>Choisissez votre mot de passe</Typography.Title>
          <Typography.Text type="secondary">
            {user?.nomComplet}, votre mot de passe actuel est provisoire : remplacez-le avant de continuer.
          </Typography.Text>
        </div>
        {error && <Alert type="error" showIcon message={error} style={{ marginBottom: 16 }} />}
        <Form layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="ancien" label="Mot de passe actuel" rules={[{ required: true, message: 'Obligatoire' }]}>
            <Input.Password prefix={<LockOutlined />} autoFocus />
          </Form.Item>
          <Form.Item name="nouveau" label="Nouveau mot de passe"
            rules={[{ required: true, message: 'Obligatoire' }, { min: 8, message: '8 caractères minimum' }]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Form.Item name="confirmation" label="Confirmation" dependencies={['nouveau']}
            rules={[{ required: true, message: 'Obligatoire' }, ({ getFieldValue }) => ({
              validator: (_, v) => (!v || v === getFieldValue('nouveau') ? Promise.resolve() : Promise.reject(new Error('Les mots de passe diffèrent'))),
            })]}>
            <Input.Password prefix={<LockOutlined />} />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={loading}>Enregistrer et continuer</Button>
          <Button type="link" block onClick={logout} style={{ marginTop: 8 }}>Se déconnecter</Button>
        </Form>
      </Card>
    </div>
  );
}
