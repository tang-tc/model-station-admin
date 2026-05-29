import { Button, Space, Table, Tag, type TableProps, Alert, Progress } from 'antd';
import {
  PlusOutlined,
  ExportOutlined,
  PlayCircleOutlined,
  ExperimentOutlined,
  DiffOutlined,
} from '@ant-design/icons';
import { Permission } from '@/components/Permission';
import type { ModelInfo } from '@/types';

// ==================== 测试环境：实验版 ====================
// 相比正式版多出：参数量列、训练进度列、批量对比、A/B 测试入口

const columns: TableProps<ModelInfo>['columns'] = [
  { title: '模型名称', dataIndex: 'name', key: 'name' },
  { title: '版本', dataIndex: 'version', key: 'version' },
  // 测试版独有列
  { title: '参数量', dataIndex: 'params', key: 'params' },
  {
    title: '训练进度',
    dataIndex: 'progress',
    key: 'progress',
    render: (v: number) => <Progress percent={v} size="small" style={{ minWidth: 80 }} />,
  },
  { title: '框架', dataIndex: 'framework', key: 'framework' },
  {
    title: '状态',
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const map: Record<string, string> = {
        ready: 'green', training: 'blue', deployed: 'purple',
        draft: 'default', archived: 'red',
      };
      return <Tag color={map[status]}>{status}</Tag>;
    },
  },
  { title: '创建人', dataIndex: 'creator', key: 'creator' },
  { title: '更新时间', dataIndex: 'updatedAt', key: 'updatedAt' },
  {
    title: '操作',
    key: 'action',
    render: () => (
      <Space>
        <Permission code="model:write">
          <a>编辑</a>
        </Permission>
        <Permission code="model:write">
          <a><PlayCircleOutlined /> 评测</a>
        </Permission>
        {/* 测试版独有操作 */}
        <a style={{ color: '#fa8c16' }}>
          <DiffOutlined /> 对比
        </a>
        <Permission code="model:delete">
          <a style={{ color: 'red' }}>删除</a>
        </Permission>
      </Space>
    ),
  },
];

const mockData: ModelInfo[] = [
  { id: '1', name: 'GPT-4o-Mini [实验]', version: 'v2.4.0-beta', framework: 'PyTorch', status: 'training', createdAt: '2026-05-25', updatedAt: '2026-05-29', creator: '张三' },
  { id: '2', name: 'CLIP-ViT-L', version: 'v1.1.0-rc', framework: 'TensorFlow', status: 'ready', createdAt: '2026-05-20', updatedAt: '2026-05-28', creator: '李四' },
  { id: '3', name: 'LLaMA-Factory', version: 'v0.1.0', framework: 'PyTorch', status: 'draft', createdAt: '2026-05-28', updatedAt: '2026-05-29', creator: '王五' },
];

export function ModelsTest() {
  return (
    <div>
      <Alert
        type="warning"
        showIcon
        message="当前为测试环境 • 以下功能为实验性特性，验证通过后将同步至正式环境"
        style={{ marginBottom: 16 }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>
          模型管理 <Tag color="orange">测试版</Tag>
        </h2>
        <Space>
          {/* 测试版独有：批量对比、A/B 测试 */}
          <Button icon={<DiffOutlined />}>批量对比</Button>
          <Permission code="model:write">
            <Button icon={<ExperimentOutlined />}>A/B 测试</Button>
          </Permission>
          <Permission code="model:export">
            <Button icon={<ExportOutlined />}>导出</Button>
          </Permission>
          <Permission code="model:write">
            <Button type="primary" icon={<PlusOutlined />}>
              新建模型
            </Button>
          </Permission>
        </Space>
      </div>

      <Table<ModelInfo>
        columns={columns}
        dataSource={mockData}
        rowKey="id"
        pagination={{ pageSize: 10, showTotal: (t) => `共 ${t} 条` }}
      />
    </div>
  );
}
