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
 * Mock 登录：根据用户名前缀模拟不同权限组合。
 * 实际接入后替换为真实登录 API。
 */
function mockLogin(username: string) {
  if (username === 'test') {
    // 仅测试环境: dsb + mdl + eva
    return { permissions: ['testdsb', 'testmdl', 'testeva'] };
  }
  if (username === 'prod') {
    // 仅正式环境: 全部模块
    return { permissions: ['dsb', 'mdl', 'eva', 'dst', 'sys'] };
  }
  // 默认 admin: 双环境全权限
  return {
    permissions: [
      'dsb',
      'mdl',
      'eva',
      'dst',
      'sys',
      'testdsb',
      'testmdl',
      'testeva',
      'testdst',
      'testsys',
    ],
  };
}

function Login() {
  const navigate = useNavigate();
  const [form] = Form.useForm<LoginForm>();
  const [messageApi, contextHolder] = message.useMessage();
  const login = useAppStore((s) => s.login);

  const handleFinish = (values: LoginForm) => {
    // TODO: 替换为真实登录 API
    if (values.username && values.password) {
      const { permissions } = mockLogin(values.username);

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
      });

      messageApi.success(`登录成功，权限数：${permissions.length}`);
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
