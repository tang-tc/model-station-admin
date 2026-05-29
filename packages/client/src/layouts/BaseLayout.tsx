import { useState, useMemo } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Layout, Menu, theme, Button, Dropdown, Avatar, Tag } from 'antd';
import {
  DashboardOutlined,
  CodeSandboxOutlined,
  ExperimentOutlined,
  DatabaseOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  UserOutlined,
  SwapOutlined,
} from '@ant-design/icons';
import type { MenuProps } from 'antd';
import useAppStore from '@/stores/useAppStore';
import { ENV_CONFIG } from '@/lib/env';
import { usePermission } from '@/hooks/usePermission';

const { Header, Sider, Content } = Layout;

interface MenuItem {
  key: string;
  icon: React.ReactNode;
  label: string;
  permission: string;
}

const allMenuItems: MenuItem[] = [
  { key: '/', icon: <DashboardOutlined />, label: '仪表盘', permission: 'dashboard' },
  { key: '/models', icon: <CodeSandboxOutlined />, label: '模型管理', permission: 'model:read' },
  { key: '/evaluation', icon: <ExperimentOutlined />, label: '模型评测', permission: 'evaluation:read' },
  { key: '/datasets', icon: <DatabaseOutlined />, label: '数据集管理', permission: 'dataset:read' },
  { key: '/system', icon: <SettingOutlined />, label: '系统管理', permission: 'system:read' },
];

function BaseLayout() {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { token: themeToken } = theme.useToken();

  const collapsed = useAppStore((s) => s.collapsed);
  const setCollapsed = useAppStore((s) => s.setCollapsed);
  const user = useAppStore((s) => s.user);
  const logout = useAppStore((s) => s.logout);

  const { hasPermission, currentEnv, availableEnvs, canSwitchEnv, switchEnv } =
    usePermission();

  // 按权限过滤菜单
  const visibleMenuItems: MenuProps['items'] = useMemo(
    () =>
      allMenuItems
        .filter((item) => hasPermission(item.permission))
        .map(({ permission: _p, ...rest }) => rest),
    [hasPermission],
  );

  const selectedKeys = useMemo(
    () => [pathname === '/' ? '/' : `/${pathname.split('/')[1]}`],
    [pathname],
  );

  const envColor = currentEnv === 'prod' ? 'blue' : 'orange';
  const envLabel = ENV_CONFIG[currentEnv].label;

  const envMenuItems: MenuProps['items'] = availableEnvs.map((env) => ({
    key: env,
    label: ENV_CONFIG[env].label,
    icon: env === currentEnv ? <span style={{ color: '#1677ff' }}>●</span> : undefined,
  }));

  const userMenuItems: MenuProps['items'] = [
    { key: 'logout', icon: <LogoutOutlined />, label: '退出登录', danger: true },
  ];

  const handleUserMenuClick: MenuProps['onClick'] = ({ key }) => {
    if (key === 'logout') {
      logout();
      navigate('/login');
    }
  };

  const handleEnvMenuClick: MenuProps['onClick'] = ({ key }) => {
    switchEnv(key as 'test' | 'prod');
  };

  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        style={{ background: themeToken.colorBgContainer }}
      >
        <div
          style={{
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
            fontWeight: 700,
            fontSize: collapsed ? 14 : 18,
            color: themeToken.colorPrimary,
            whiteSpace: 'nowrap',
          }}
        >
          {collapsed ? 'MS' : '模型站后台'}
        </div>
        <Menu
          mode="inline"
          selectedKeys={selectedKeys}
          items={visibleMenuItems}
          onClick={({ key }) => navigate(key)}
          style={{ borderInlineEnd: 'none' }}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: themeToken.colorBgContainer,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 24px',
            borderBottom: `1px solid ${themeToken.colorBorderSecondary}`,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
            />

            {canSwitchEnv && (
              <Dropdown
                menu={{ items: envMenuItems, onClick: handleEnvMenuClick }}
                trigger={['click']}
              >
                <Tag color={envColor} style={{ cursor: 'pointer', margin: 0, padding: '2px 8px' }}>
                  <SwapOutlined style={{ marginRight: 4 }} />
                  {envLabel}
                </Tag>
              </Dropdown>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {!canSwitchEnv && (
              <Tag color={envColor} style={{ margin: 0 }}>
                {envLabel}
              </Tag>
            )}

            <Dropdown
              menu={{ items: userMenuItems, onClick: handleUserMenuClick }}
              open={dropdownOpen}
              onOpenChange={setDropdownOpen}
              placement="bottomRight"
            >
              <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar size={32} icon={<UserOutlined />} />
                <span>{user?.name ?? '管理员'}</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content
          style={{
            margin: 24,
            padding: 24,
            background: themeToken.colorBgContainer,
            borderRadius: themeToken.borderRadiusLG,
            overflow: 'auto',
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}

export default BaseLayout;
