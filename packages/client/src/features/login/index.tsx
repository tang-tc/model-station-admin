import { Button, Card, Form, Input, message, Typography } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useAppStore from '@/stores/useAppStore';

const { Title, Text } = Typography;

interface LoginForm {
  username: string;
  password: string;
}

/**
 * Mock 登录：根据用户名模拟不同权限组合。
 *
 * 权限码语义化标准：
 *   dashboard  model:read model:write model:delete model:export
 *   evaluation:read evaluation:write
 *   dataset:read dataset:write dataset:upload
 *   system:read system:write
 *
 * 环境不嵌入权限码，通过 availableEnvs 独立控制。
 * 实际接入后替换为真实登录 API。
 */
function mockLogin(username: string) {
  if (username === 'prod') {
    return {
      permissions: ['model:read', 'model:write', 'evaluation:read', 'dataset:read', 'dataset:write'],
      availableEnvs: ['prod'] as const,
    };
  }
  if (username === 'test') {
    return {
      permissions: ['model:read', 'model:write', 'evaluation:read'],
      availableEnvs: ['test'] as const,
    };
  }
  // admin: 双环境，全权限
  return {
    permissions: [
      'dashboard',
      'model:read', 'model:write', 'model:delete', 'model:export',
      'evaluation:read', 'evaluation:write',
      'dataset:read', 'dataset:write', 'dataset:upload',
      'system:read', 'system:write',
    ],
    availableEnvs: ['prod', 'test'] as const,
  };
}

function Login() {
  const navigate = useNavigate();
  const [form] = Form.useForm<LoginForm>();
  const [messageApi, contextHolder] = message.useMessage();
  const login = useAppStore((s) => s.login);

  const handleFinish = (values: LoginForm) => {
    if (values.username && values.password) {
      const { permissions, availableEnvs } = mockLogin(values.username);

      login({
        token: 'mock-token',
        user: {
          id: '1',
          name: values.username,
          email: `${values.username}@example.com`,
          role: 'admin',
          createdAt: '2025-01-01',
        },
        permissions,
        availableEnvs: [...availableEnvs],
      });

      messageApi.success(`登录成功，环境：${availableEnvs.join('/')}`);
      navigate('/');
    }
  };

  return (
    <div
      style={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      }}
    >
      {contextHolder}
      <Card style={{ width: 400, boxShadow: '0 8px 32px rgba(0,0,0,0.15)' }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <Title level={3}>模型站后台管理系统</Title>
          <Text type="secondary">请输入账号密码登录</Text>
        </div>
        <Form form={form} onFinish={handleFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名（admin / test / prod）" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码（任意）" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              登录
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}

export default Login;
